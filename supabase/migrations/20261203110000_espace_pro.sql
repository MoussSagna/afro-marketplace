-- S4 : l'espace prestataire. Le prestataire connecté crée son profil (onboarding), le modifie,
-- gère ses formules, ses photos (Supabase Storage) et son agenda, l'envoie en validation
-- (règle n° 2) et le met en pause.
--
-- Qui fait quoi :
-- - les modifications simples (profil, formules, photos, dates bloquées) passent par les
--   tables, protégées par les règles d'accès (RLS) : chacun ne touche qu'à SON profil ;
-- - les changements de statut et la création du profil (deux tables) sont des fonctions SQL ;
-- - des triggers tiennent à jour ce que le prestataire ne saisit pas : prix « à partir de »,
--   photo de couverture, ordre des photos, adresse (slug) d'un brouillon.
--
-- Convention d'erreur (lue par api/supabase/errors.ts) : une erreur « métier » est levée avec
-- le message pour l'utilisateur et, en indice (hint), « <statut HTTP>:<code> », les mêmes
-- codes que le faux serveur. Exemple : hint = '409:gallery_full'.

-- ---------------------------------------------------------------- Outils
-- Le profil prestataire de l'utilisateur connecté (null s'il n'en a pas).
create or replace function public.my_provider_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.provider_profiles where user_id = (select auth.uid());
$$;

-- Comme utils/slugify.ts : sans accents, minuscules, tirets.
create or replace function public.slugify(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(both '-' from regexp_replace(
    replace(replace(lower(extensions.unaccent('extensions.unaccent', coalesce(p_text, ''))), '''', ''), '’', ''),
    '[^a-z0-9]+', '-', 'g'
  ));
$$;

-- Comme uniqueSlug : ajoute « -2 », « -3 »… tant que l'adresse est prise par un AUTRE profil.
create or replace function public.unique_provider_slug(p_text text, p_except uuid default null)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_base text := coalesce(nullif(public.slugify(p_text), ''), 'prestataire');
  v_slug text := v_base;
  v_n int := 2;
begin
  while exists (
    select 1 from public.provider_profiles
    where slug = v_slug and (p_except is null or id <> p_except)
  ) loop
    v_slug := v_base || '-' || v_n;
    v_n := v_n + 1;
  end loop;
  return v_slug;
end;
$$;

-- ---------------------------------------------------------------- Onboarding (P6 → S1)
-- Crée un profil brouillon et donne le rôle prestataire (règle n° 1). Renvoie le profil
-- existant s'il y en a déjà un.
create or replace function public.start_provider_onboarding()
returns public.provider_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user public.profiles;
  v_profile public.provider_profiles;
begin
  select * into v_user from public.profiles where id = (select auth.uid());
  if v_user.id is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;

  select * into v_profile from public.provider_profiles where user_id = v_user.id;
  if v_profile.id is not null then
    return v_profile;
  end if;

  insert into public.provider_profiles (user_id, display_name, slug, onboarding_step)
  values (
    v_user.id,
    v_user.first_name || ' ' || v_user.last_name,
    public.unique_provider_slug(v_user.first_name || ' ' || v_user.last_name),
    1
  )
  returning * into v_profile;

  update public.profiles
  set roles = array_append(roles, 'provider')
  where id = v_user.id and not ('provider' = any (roles));

  return v_profile;
end;
$$;

-- ---------------------------------------------------------------- Modifier son profil
-- Le prestataire modifie lui-même ces colonnes ; le statut, le badge, la note, le prix
-- « à partir de »… restent hors de sa portée.
grant update (
  display_name, bio, cover_url, legal_type, siret, category_ids, cultural_origin_ids,
  languages, city, postal_code, travel_radius_km, max_bookings_per_day,
  cancellation_policy, onboarding_step
) on public.provider_profiles to authenticated;

create policy "Modifier son propre profil prestataire" on public.provider_profiles
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- L'adresse publique suit le nom tant que le profil n'a jamais été publié (brouillon).
create or replace function public.provider_slug_follows_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.display_name is distinct from old.display_name and old.status = 'draft' then
    new.slug := public.unique_provider_slug(new.display_name, new.id);
  end if;
  return new;
end;
$$;

create trigger provider_profiles_slug_follows_name
before update of display_name on public.provider_profiles
for each row execute function public.provider_slug_follows_name();

-- ---------------------------------------------------------------- Envoi en validation (règle n° 2)
create or replace function public.submit_my_provider_profile()
returns public.provider_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.provider_profiles;
  v_images int;
  v_active int;
  v_missing text[] := '{}';
begin
  select * into v_profile from public.provider_profiles where user_id = (select auth.uid());
  if v_profile.id is null then
    raise exception 'Pas encore de profil prestataire.' using hint = '404:no_provider_profile';
  end if;
  -- Seuls un brouillon ou un profil à corriger peuvent partir en validation.
  if v_profile.status not in ('draft', 'changes_requested') then
    raise exception 'Ce profil ne peut pas être envoyé en validation maintenant.'
      using hint = '409:invalid_status';
  end if;

  -- Mêmes vérifications et mêmes messages que getMissingProfileRequirements.
  select count(*) into v_images from public.media where provider_id = v_profile.id and type = 'image';
  select count(*) into v_active from public.offerings where provider_id = v_profile.id and is_active;
  if cardinality(v_profile.category_ids) < 1 then
    v_missing := v_missing || 'Choisis au moins une catégorie'::text;
  end if;
  if v_images < 3 then
    v_missing := v_missing || format(
      'Ajoute encore %s photo%s (3 minimum)', 3 - v_images, case when 3 - v_images > 1 then 's' else '' end
    );
  end if;
  if v_active < 1 then
    v_missing := v_missing || 'Ajoute au moins une formule active'::text;
  end if;
  if trim(v_profile.city) = '' then
    v_missing := v_missing || 'Indique ta ville'::text;
  end if;
  if cardinality(v_missing) > 0 then
    raise exception '%', array_to_string(v_missing, ' · ') using hint = '422:incomplete_profile';
  end if;

  update public.provider_profiles
  set status = 'pending_review', rejection_reason = null
  where id = v_profile.id
  returning * into v_profile;
  return v_profile;
end;
$$;

-- ---------------------------------------------------------------- Pause / réactivation
create or replace function public.set_my_provider_paused(p_paused boolean)
returns public.provider_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.provider_profiles;
begin
  select * into v_profile from public.provider_profiles where user_id = (select auth.uid());
  if v_profile.id is null then
    raise exception 'Pas encore de profil prestataire.' using hint = '404:no_provider_profile';
  end if;
  if p_paused is null then
    raise exception 'Indique s’il faut mettre en pause ou réactiver.' using hint = '400:invalid_input';
  end if;
  if p_paused and v_profile.status <> 'published' then
    raise exception 'Seul un profil publié peut être mis en pause.' using hint = '409:invalid_status';
  end if;
  if not p_paused and v_profile.status <> 'paused' then
    raise exception 'Seul un profil en pause peut être réactivé.' using hint = '409:invalid_status';
  end if;

  update public.provider_profiles
  set status = case when p_paused then 'paused' else 'published' end::public.provider_status
  where id = v_profile.id
  returning * into v_profile;
  return v_profile;
end;
$$;

-- ---------------------------------------------------------------- Formules
create policy "Lire ses propres formules" on public.offerings
for select to authenticated
using (provider_id = public.my_provider_id());

create policy "Ajouter ses formules" on public.offerings
for insert to authenticated
with check (provider_id = public.my_provider_id());

create policy "Modifier ses formules" on public.offerings
for update to authenticated
using (provider_id = public.my_provider_id())
with check (provider_id = public.my_provider_id());

create policy "Supprimer ses formules" on public.offerings
for delete to authenticated
using (provider_id = public.my_provider_id());

grant insert (
  provider_id, category_id, title, description, pricing_type, price, duration_minutes,
  min_guests, max_guests, is_active
) on public.offerings to authenticated;
grant update (
  category_id, title, description, pricing_type, price, duration_minutes, min_guests,
  max_guests, is_active
) on public.offerings to authenticated;
grant delete on public.offerings to authenticated;

-- Le prix « à partir de » suit les formules actives (comme computePriceFrom).
create or replace function public.refresh_provider_price_from()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider_id uuid := coalesce(new.provider_id, old.provider_id);
begin
  update public.provider_profiles
  set price_from = (
    select min(case
      when o.pricing_type = 'on_quote' then null
      when o.pricing_type = 'per_person' then o.price * coalesce(o.min_guests, 1)
      else o.price
    end)
    from public.offerings o
    where o.provider_id = v_provider_id and o.is_active
  )
  where id = v_provider_id;
  return null;
end;
$$;

create trigger offerings_refresh_price_from
after insert or update or delete on public.offerings
for each row execute function public.refresh_provider_price_from();

-- ---------------------------------------------------------------- Photos (galerie)
create policy "Lire ses propres photos" on public.media
for select to authenticated
using (provider_id = public.my_provider_id());

create policy "Ajouter ses photos" on public.media
for insert to authenticated
with check (provider_id = public.my_provider_id());

create policy "Supprimer ses photos" on public.media
for delete to authenticated
using (provider_id = public.my_provider_id());

grant insert (provider_id, type, url, caption) on public.media to authenticated;
grant delete on public.media to authenticated;

-- Avant l'ajout : 20 photos maximum, et la nouvelle se range à la fin.
create or replace function public.media_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
  v_last int;
begin
  -- Un ajout à la fois par prestataire (deux ajouts simultanés ne prennent pas la même place).
  perform 1 from public.provider_profiles where id = new.provider_id for update;
  select count(*), max(position) into v_count, v_last
  from public.media where provider_id = new.provider_id;
  if v_count >= 20 then
    raise exception '20 photos maximum dans la galerie.' using hint = '409:gallery_full';
  end if;
  new.position := coalesce(v_last + 1, 0);
  return new;
end;
$$;

create trigger media_before_insert
before insert on public.media
for each row execute function public.media_before_insert();

-- La première photo sert de couverture ; si on supprime la couverture, la suivante la remplace.
create or replace function public.media_refresh_cover()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.type = 'image' then
      update public.provider_profiles set cover_url = new.url
      where id = new.provider_id and cover_url is null;
    end if;
    return null;
  end if;

  update public.provider_profiles p
  set cover_url = (
    select m.url from public.media m
    where m.provider_id = old.provider_id and m.type = 'image'
    order by m.position
    limit 1
  )
  where p.id = old.provider_id and p.cover_url = old.url;
  return null;
end;
$$;

create trigger media_refresh_cover
after insert or delete on public.media
for each row execute function public.media_refresh_cover();

-- Les fichiers : un dossier public « provider-media », un sous-dossier par prestataire.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'provider-media', 'provider-media', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

create policy "Déposer une photo dans son dossier" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'provider-media'
  and (storage.foldername(name))[1] = public.my_provider_id()::text
);

create policy "Supprimer une photo de son dossier" on storage.objects
for delete to authenticated
using (
  bucket_id = 'provider-media'
  and (storage.foldername(name))[1] = public.my_provider_id()::text
);

-- ---------------------------------------------------------------- Agenda (dates bloquées)
create policy "Lire ses propres dates bloquées" on public.unavailabilities
for select to authenticated
using (provider_id = public.my_provider_id());

-- Le prestataire ne bloque qu'à la main ; les dates des réservations viennent de S6.
create policy "Bloquer une date" on public.unavailabilities
for insert to authenticated
with check (provider_id = public.my_provider_id() and reason = 'manual' and booking_id is null);

create policy "Débloquer une date bloquée à la main" on public.unavailabilities
for delete to authenticated
using (provider_id = public.my_provider_id() and reason = 'manual');

grant insert (provider_id, date, reason) on public.unavailabilities to authenticated;
grant delete on public.unavailabilities to authenticated;

create or replace function public.unavailabilities_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.reason = 'manual' then
    if new.date < current_date then
      raise exception 'Cette date est déjà passée.' using hint = '422:date_in_past';
    end if;
    if exists (
      select 1 from public.unavailabilities
      where provider_id = new.provider_id and date = new.date and reason = 'manual'
    ) then
      raise exception 'Cette date est déjà bloquée.' using hint = '409:already_blocked';
    end if;
  end if;
  return new;
end;
$$;

create trigger unavailabilities_before_insert
before insert on public.unavailabilities
for each row execute function public.unavailabilities_before_insert();

-- ---------------------------------------------------------------- Droits d'exécution
revoke execute on function
  public.start_provider_onboarding(),
  public.submit_my_provider_profile(),
  public.set_my_provider_paused(boolean)
from public, anon;
grant execute on function
  public.start_provider_onboarding(),
  public.submit_my_provider_profile(),
  public.set_my_provider_paused(boolean)
to authenticated;
