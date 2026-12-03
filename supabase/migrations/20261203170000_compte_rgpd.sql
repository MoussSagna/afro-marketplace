-- S10 : le compte. Photo de profil dans Supabase Storage et suppression du compte (RGPD).
-- Supprimer, c'est ANONYMISER : les avis, messages et réservations des autres restent cohérents,
-- mais plus rien ne permet de retrouver la personne (comme le faux serveur).
-- Erreurs métier : hint = '<statut>:<code>'.

-- ---------------------------------------------------------------- Photos de profil
-- Un dossier public « avatars », un sous-dossier par compte (son id).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars', 'avatars', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

create policy "Déposer sa photo de profil" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Supprimer sa photo de profil" on storage.objects
for delete to authenticated
using (
  bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Lister son dossier (pour tout effacer à la suppression du compte).
create policy "Lister ses photos de profil" on storage.objects
for select to authenticated
using (
  bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Lister les photos de son profil prestataire" on storage.objects
for select to authenticated
using (
  bucket_id = 'provider-media'
  and (storage.foldername(name))[1] = public.my_provider_id()::text
);

-- ---------------------------------------------------------------- Supprimer son compte (RGPD)
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user public.profiles;
  v_provider public.provider_profiles;
  v_anonymous_email text;
begin
  select * into v_user from public.profiles where id = (select auth.uid()) for update;
  if v_user.id is null or v_user.status = 'deleted' then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  if 'admin' = any (v_user.roles) then
    raise exception 'Un compte admin ne se supprime pas depuis l’application.'
      using hint = '422:admin_account';
  end if;
  select * into v_provider from public.provider_profiles where user_id = v_user.id;

  -- Refusé s'il reste une réservation à venir (d'un côté ou de l'autre).
  if exists (
    select 1 from public.bookings b
    where b.status = 'confirmed' and b.event_date >= current_date
      and (b.client_id = v_user.id or b.provider_id = v_provider.id)
  ) then
    raise exception 'Tu as encore des réservations à venir : annule-les avant de supprimer ton compte.'
      using hint = '409:upcoming_bookings';
  end if;

  v_anonymous_email := 'supprime-' || v_user.id || '@wenzee.invalid';

  -- Les demandes encore ouvertes sont annulées.
  update public.quote_requests set status = 'cancelled', updated_at = clock_timestamp()
  where status in ('pending', 'quoted')
    and (client_id = v_user.id or provider_id = v_provider.id);

  -- Le profil prestataire disparaît du site (statut forcé, hors cycle normal), photos comprises.
  if v_provider.id is not null then
    delete from public.media where provider_id = v_provider.id;
    update public.provider_profiles set status = 'suspended', bio = '', siret = null
    where id = v_provider.id;
  end if;

  -- Le compte : plus de nom, d'email, de téléphone ni de photo.
  update public.profiles set
    first_name = 'Utilisateur', last_name = 'supprimé', email = v_anonymous_email,
    phone = null, avatar_url = null, status = 'deleted'
  where id = v_user.id;

  -- La connexion : email anonymisé, identités et sessions effacées, compte bloqué pour de bon.
  update auth.users set
    email = v_anonymous_email, phone = null, raw_user_meta_data = '{}'::jsonb,
    -- Une date très lointaine (« infinity » n'est pas lisible par Supabase Auth).
    banned_until = now() + interval '100 years'
  where id = v_user.id;
  delete from auth.identities where user_id = v_user.id;
  delete from auth.sessions where user_id = v_user.id;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
