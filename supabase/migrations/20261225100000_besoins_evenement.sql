-- « Publier un besoin » (24/12/2026, PR 1 : données et API).
--
-- - Un client publie ce qui manque à son événement (event_needs) ; les prestataires concernés se
--   proposent avec un message et un prix indicatif (event_proposals). Ce n'est pas un devis.
-- - Le client lit et écrit ses besoins par la table (RLS + trigger). Un prestataire n'a AUCUN accès
--   aux tables events et event_needs : il passe par des fonctions qui ne renvoient que ce qu'il a le droit de
--   voir (opportunity_json). Ni nom complet, ni code postal, ni nombre exact d'invités, ni budget caché.
-- - Un besoin ne concerne un prestataire que s'il est publié, dans la bonne catégorie et assez près
--   (mêmes règles que rules/eventNeed.ts). Pour les autres, le besoin « n'existe pas » (404).
-- - Coordonnées masquées dans le besoin et dans la proposition (mask_contact_details).
-- Erreurs métier : hint = '<statut>:<code>'.

create type public.event_need_status as enum ('open', 'closed');
create type public.event_proposal_status as enum ('sent', 'declined', 'withdrawn');

-- ---------------------------------------------------------------- Tables
create table public.event_needs (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category_id uuid not null references public.categories (id),
  -- Les longueurs exactes sont vérifiées à la saisie (trigger) : le masquage peut rallonger le texte.
  title text not null check (char_length(title) between 1 and 300),
  description text not null check (char_length(description) between 1 and 4000),
  budget_min int check (budget_min >= 0),
  budget_max int check (budget_max >= 0),
  show_budget boolean not null default true,
  closes_on date not null,
  -- Le centre de la ville de l'événement (API Géo), pour la zone de déplacement.
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  status public.event_need_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (budget_max is null or budget_min is null or budget_max >= budget_min),
  check ((lat is null) = (lng is null))
);
create index event_needs_event_idx on public.event_needs (event_id, created_at);
create index event_needs_open_idx on public.event_needs (category_id, closes_on) where status = 'open';

create table public.event_proposals (
  id uuid primary key default gen_random_uuid(),
  need_id uuid not null references public.event_needs (id) on delete cascade,
  provider_id uuid not null references public.provider_profiles (id),
  message text not null check (char_length(message) between 1 and 4000),
  price_from int check (price_from >= 0),
  status public.event_proposal_status not null default 'sent',
  -- Le dernier envoi : une proposition retirée peut être renvoyée.
  sent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Une seule proposition par besoin et par prestataire.
  unique (need_id, provider_id)
);
create index event_proposals_provider_idx on public.event_proposals (provider_id, sent_at);

create trigger event_needs_set_updated_at
before update on public.event_needs
for each row execute function public.set_updated_at();
create trigger event_proposals_set_updated_at
before update on public.event_proposals
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- Règles côté client
-- Publier, modifier ou fermer un besoin de MON événement (404 sinon, on ne révèle rien).
create or replace function public.check_event_need()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event_date date;
begin
  if not public.is_my_event(new.event_id) then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
  if tg_op = 'UPDATE' and old.status = 'closed' then
    raise exception 'Ce besoin est fermé : tu ne peux plus le modifier.' using hint = '409:need_closed';
  end if;

  if (tg_op = 'INSERT' or new.title is distinct from old.title)
    and char_length(btrim(new.title)) not between 5 and 80 then
    raise exception 'Donne un titre à ton besoin (5 caractères minimum)' using hint = '400:invalid_input';
  end if;
  if (tg_op = 'INSERT' or new.description is distinct from old.description)
    and char_length(btrim(new.description)) not between 20 and 1000 then
    raise exception 'Décris ton besoin (20 caractères minimum)' using hint = '400:invalid_input';
  end if;

  if tg_op = 'INSERT' or new.category_id <> old.category_id then
    -- Une sous-catégorie (« DJ »), pas une famille.
    if not exists (
      select 1 from public.categories where id = new.category_id and parent_id is not null
    ) then
      raise exception 'Catégorie inconnue.' using hint = '400:invalid_input';
    end if;
    if tg_op = 'UPDATE' and exists (select 1 from public.event_proposals where need_id = new.id) then
      raise exception 'Des prestataires se sont déjà proposés : publie plutôt un nouveau besoin.'
        using hint = '409:need_has_proposals';
    end if;
  end if;

  -- isValidNeedDeadline. Une date déjà passée peut rester telle quelle quand on corrige autre chose.
  if tg_op = 'INSERT' or new.closes_on <> old.closes_on then
    select date into v_event_date from public.events where id = new.event_id;
    if new.closes_on < current_date or new.closes_on > v_event_date then
      raise exception 'Choisis une date entre aujourd’hui et le jour de l’événement'
        using hint = '422:invalid_deadline';
    end if;
  end if;
  if tg_op = 'INSERT' and (
    select count(*) from public.event_needs where event_id = new.event_id and status = 'open'
  ) >= 10 then
    raise exception '10 besoins ouverts maximum par événement.' using hint = '422:too_many_needs';
  end if;

  new.title := (select masked_text from public.mask_contact_details(btrim(new.title)));
  new.description := (select masked_text from public.mask_contact_details(btrim(new.description)));
  return new;
end;
$$;

-- Pas « lat, lng » : le trigger ci-dessous les efface aussi sur un besoin fermé.
create trigger event_needs_check
before insert or update of
  event_id, category_id, title, description, budget_min, budget_max, show_budget, closes_on, status
on public.event_needs
for each row execute function public.check_event_need();

create trigger event_needs_client_only
before insert or update on public.event_needs
for each row execute function public.require_client_event_owner();

-- L'événement change de ville : les coordonnées de ses besoins ne valent plus rien.
create or replace function public.clear_event_needs_location()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.event_needs set lat = null, lng = null
  where event_id = new.id and lat is not null;
  return new;
end;
$$;

create trigger events_clear_needs_location
after update of city, postal_code on public.events
for each row when (
  new.city is distinct from old.city or new.postal_code is distinct from old.postal_code
)
execute function public.clear_event_needs_location();

-- ---------------------------------------------------------------- Règles côté prestataire
-- isNeedOpen, et le client doit avoir un compte actif.
create or replace function public.is_event_need_open(p_need public.event_needs)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_need.status = 'open' and p_need.closes_on >= current_date and exists (
    select 1 from public.events e
    where e.id = p_need.event_id and e.deleted_at is null and e.date >= current_date
  );
$$;

-- Le besoin existe-t-il encore pour un prestataire ? (événement supprimé ou client inactif : non)
create or replace function public.is_event_need_alive(p_need public.event_needs)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.events e join public.profiles c on c.id = e.client_id
    where e.id = p_need.event_id and e.deleted_at is null and c.status = 'active'
  );
$$;

-- canSeeNeed : profil publié, bonne catégorie, et assez près (coversEvent) :
-- même ville, OU dans le rayon ; sans coordonnées d'un côté, le même département.
create or replace function public.can_see_event_need(
  p_provider public.provider_profiles,
  p_need public.event_needs
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_provider.status = 'published'
    and p_need.category_id = any (p_provider.category_ids)
    and exists (
      select 1 from public.events e
      where e.id = p_need.event_id and (
        (p_provider.city <> '' and public.normalize_text(p_provider.city) = public.normalize_text(e.city))
        or case
          when p_provider.lat is not null and p_provider.lng is not null and p_need.lat is not null
            then public.distance_km(p_provider.lat, p_provider.lng, p_need.lat, p_need.lng)
              <= p_provider.travel_radius_km
          else p_provider.postal_code <> ''
            and left(p_provider.postal_code, case when p_provider.postal_code like '97%' then 3 else 2 end)
              = left(e.postal_code, case when e.postal_code like '97%' then 3 else 2 end)
        end
      )
    );
$$;

-- guestRangeOf : une fourchette, jamais le nombre exact.
create or replace function public.guest_range_of(p_count int)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_count <= 50 then 'up_to_50'
    when p_count <= 100 then '50_100'
    when p_count <= 200 then '100_200'
    when p_count <= 400 then '200_400'
    else 'over_400'
  end;
$$;

-- Les propositions à lire : envoyées, d'un prestataire toujours en ligne.
create or replace function public.event_need_proposal_count(p_need_id uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int
  from public.event_proposals x join public.provider_profiles p on p.id = x.provider_id
  where x.need_id = p_need_id and x.status = 'sent' and p.status = 'published';
$$;

-- Tout ce que le prestataire voit d'un besoin, et rien d'autre.
create or replace function public.opportunity_json(
  p_need public.event_needs,
  p_provider public.provider_profiles
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p_need.id,
    'category_id', p_need.category_id,
    'title', p_need.title,
    'description', p_need.description,
    'budget_min', case when p_need.show_budget then p_need.budget_min end,
    'budget_max', case when p_need.show_budget then p_need.budget_max end,
    'closes_on', p_need.closes_on,
    'event_type', e.type,
    'event_date', e.date,
    'city', e.city,
    'distance_km', round(public.distance_km(p_provider.lat, p_provider.lng, p_need.lat, p_need.lng)),
    'guest_range', public.guest_range_of(e.guest_count),
    'client_name', c.first_name || ' ' || left(c.last_name, 1) || '.',
    'proposal_count', public.event_need_proposal_count(p_need.id),
    'is_open', public.is_event_need_open(p_need),
    'my_proposal', (
      select to_jsonb(x) from public.event_proposals x
      where x.need_id = p_need.id and x.provider_id = p_provider.id and x.status <> 'withdrawn'
    ),
    'created_at', p_need.created_at
  )
  from public.events e join public.profiles c on c.id = e.client_id
  where e.id = p_need.event_id;
$$;

-- Le profil du prestataire connecté (vide s'il n'en a pas encore) ; refus pour un compte client.
create or replace function public.require_my_provider()
returns public.provider_profiles
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles;
begin
  if (select auth.uid()) is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  if public.account_type_of((select auth.uid())) is distinct from 'provider' then
    raise exception 'Réservé aux comptes prestataire : crée un compte prestataire pour proposer tes services.'
      using hint = '403:provider_account_only';
  end if;
  select * into v_provider from public.provider_profiles where user_id = (select auth.uid());
  return v_provider;
end;
$$;

-- ---------------------------------------------------------------- Lecture côté prestataire
create or replace function public.list_opportunities()
returns setof jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles := public.require_my_provider();
begin
  return query
  select public.opportunity_json(n, v_provider)
  from public.event_needs n join public.events e on e.id = n.event_id
  -- Les deux premières conditions suivent l'index des besoins ouverts.
  where n.status = 'open' and n.category_id = any (v_provider.category_ids)
    and public.is_event_need_open(n)
    and public.is_event_need_alive(n)
    and public.can_see_event_need(v_provider, n)
    and public.is_provider_available(v_provider.id, e.date)
  order by n.created_at desc, n.id;
end;
$$;

create or replace function public.list_my_proposals()
returns setof jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles := public.require_my_provider();
begin
  return query
  select public.opportunity_json(n, v_provider)
  from public.event_proposals x join public.event_needs n on n.id = x.need_id
  where x.provider_id = v_provider.id and x.status <> 'withdrawn' and public.is_event_need_alive(n)
  order by x.sent_at desc, x.id;
end;
$$;

create or replace function public.get_opportunity(p_need_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles := public.require_my_provider();
  v_need public.event_needs;
begin
  select * into v_need from public.event_needs where id = p_need_id;
  if v_need.id is null or v_provider.id is null or not public.is_event_need_alive(v_need)
    or not (
      exists (
        select 1 from public.event_proposals
        where need_id = v_need.id and provider_id = v_provider.id and status <> 'withdrawn'
      )
      or (public.is_event_need_open(v_need) and public.can_see_event_need(v_provider, v_need))
    )
  then
    raise exception 'Besoin introuvable.' using hint = '404:need_not_found';
  end if;
  return public.opportunity_json(v_need, v_provider);
end;
$$;

-- ---------------------------------------------------------------- Écriture des propositions
-- canSendProposal, dans le même ordre.
create or replace function public.send_event_proposal(
  p_need_id uuid,
  p_message text,
  p_price_from int default null
)
returns public.event_proposals
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles := public.require_my_provider();
  v_need public.event_needs;
  v_previous public.event_proposals;
  v_message text := btrim(p_message);
  v_proposal public.event_proposals;
begin
  if v_message is null or char_length(v_message) not between 40 and 1000 or p_price_from < 0 then
    raise exception 'Présente-toi en quelques mots (40 caractères minimum)'
      using hint = '400:invalid_input';
  end if;
  if v_provider.status is distinct from 'published' then
    raise exception 'Ton profil doit être en ligne pour te proposer.'
      using hint = '403:provider_not_published';
  end if;
  -- Deux verrous : les limites par jour (profil) et par besoin restent justes si deux envois se croisent.
  perform 1 from public.provider_profiles where id = v_provider.id for update;
  select * into v_need from public.event_needs where id = p_need_id for update;
  if v_need.id is null or not public.is_event_need_alive(v_need)
    or not public.can_see_event_need(v_provider, v_need) then
    raise exception 'Besoin introuvable.' using hint = '404:need_not_found';
  end if;

  select * into v_previous from public.event_proposals
  where need_id = v_need.id and provider_id = v_provider.id;
  if v_previous.status in ('sent', 'declined') then
    raise exception 'Tu as déjà répondu à ce besoin.' using hint = '409:already_proposed';
  end if;
  if not public.is_event_need_open(v_need) then
    raise exception 'Ce besoin ne reçoit plus de propositions.' using hint = '409:need_closed';
  end if;
  if not public.is_provider_available(
    v_provider.id, (select date from public.events where id = v_need.event_id)
  ) then
    raise exception 'Tu n’es pas disponible à cette date.' using hint = '409:provider_unavailable';
  end if;
  if public.event_need_proposal_count(v_need.id) >= 25 then
    raise exception 'Ce besoin a déjà reçu assez de propositions.' using hint = '409:need_full';
  end if;
  if (
    select count(*) from public.event_proposals
    where provider_id = v_provider.id and sent_at >= current_date
  ) >= 10 then
    raise exception '10 propositions maximum par jour. Reviens demain.'
      using hint = '429:too_many_proposals';
  end if;

  insert into public.event_proposals (need_id, provider_id, message, price_from)
  values (
    v_need.id, v_provider.id,
    (select masked_text from public.mask_contact_details(v_message)), p_price_from
  )
  on conflict (need_id, provider_id) do update
    set message = excluded.message, price_from = excluded.price_from, status = 'sent', sent_at = now()
  returning * into v_proposal;
  return v_proposal;
end;
$$;

create or replace function public.withdraw_event_proposal(p_need_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles := public.require_my_provider();
begin
  update public.event_proposals set status = 'withdrawn'
  where need_id = p_need_id and provider_id = v_provider.id and status = 'sent';
  if not found then
    raise exception 'Proposition introuvable.' using hint = '404:proposal_not_found';
  end if;
end;
$$;

-- Le client décline : la proposition quitte sa liste et ne peut pas être renvoyée.
create or replace function public.decline_event_proposal(
  p_event_id uuid,
  p_need_id uuid,
  p_proposal_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_my_event(p_event_id) then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
  if not exists (
    select 1 from public.event_needs where id = p_need_id and event_id = p_event_id
  ) then
    raise exception 'Besoin introuvable.' using hint = '404:need_not_found';
  end if;
  update public.event_proposals set status = 'declined'
  where id = p_proposal_id and need_id = p_need_id and status = 'sent';
  if not found then
    raise exception 'Proposition introuvable.' using hint = '404:proposal_not_found';
  end if;
end;
$$;

-- ---------------------------------------------------------------- Droits
alter table public.event_needs enable row level security;
alter table public.event_proposals enable row level security;
revoke all on public.event_needs, public.event_proposals from anon, authenticated;

grant select on public.event_needs, public.event_proposals to authenticated;
grant insert (
  event_id, category_id, title, description, budget_min, budget_max, show_budget, closes_on, lat, lng
) on public.event_needs to authenticated;
-- Pas event_id : un besoin reste dans son événement. Pas de suppression : on ferme.
grant update (
  category_id, title, description, budget_min, budget_max, show_budget, closes_on, lat, lng, status
) on public.event_needs to authenticated;

create policy "Lire les besoins de ses événements" on public.event_needs
for select to authenticated using (public.is_my_event(event_id));
create policy "Publier un besoin dans son événement" on public.event_needs
for insert to authenticated with check (public.is_my_event(event_id));
create policy "Modifier les besoins de ses événements" on public.event_needs
for update to authenticated
using (public.is_my_event(event_id)) with check (public.is_my_event(event_id));

-- Le client lit les propositions à traiter. Le prestataire, lui, relit la sienne par les fonctions.
create policy "Lire les propositions reçues" on public.event_proposals
for select to authenticated using (
  status = 'sent'
  and public.is_provider_public(provider_id)
  and exists (select 1 from public.event_needs n where n.id = need_id and public.is_my_event(n.event_id))
);

-- ---------------------------------------------------------------- Suppression du compte (RGPD)
-- Comme les invités : le compte est anonymisé (la ligne reste), donc un déclencheur efface les besoins
-- de ses événements (et leurs propositions), et les propositions qu'il a envoyées.
create or replace function public.forget_deleted_user_needs()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.event_needs n
  using public.events e
  where e.id = n.event_id and e.client_id = new.id;
  delete from public.event_proposals x
  using public.provider_profiles p
  where p.id = x.provider_id and p.user_id = new.id;
  return new;
end;
$$;

create trigger forget_deleted_user_needs
after update of status on public.profiles
for each row when (new.status = 'deleted' and old.status <> 'deleted')
execute function public.forget_deleted_user_needs();

-- ---------------------------------------------------------------- Droits d'exécution
-- Internes : jamais appelées par l'API.
revoke execute on function
  public.check_event_need(),
  public.clear_event_needs_location(),
  public.is_event_need_open(public.event_needs),
  public.is_event_need_alive(public.event_needs),
  public.can_see_event_need(public.provider_profiles, public.event_needs),
  public.guest_range_of(int),
  public.event_need_proposal_count(uuid),
  public.opportunity_json(public.event_needs, public.provider_profiles),
  public.require_my_provider(),
  public.forget_deleted_user_needs()
from public, anon, authenticated;

revoke execute on function
  public.list_opportunities(),
  public.list_my_proposals(),
  public.get_opportunity(uuid),
  public.send_event_proposal(uuid, text, int),
  public.withdraw_event_proposal(uuid),
  public.decline_event_proposal(uuid, uuid, uuid)
from public, anon;
grant execute on function
  public.list_opportunities(),
  public.list_my_proposals(),
  public.get_opportunity(uuid),
  public.send_event_proposal(uuid, text, int),
  public.withdraw_event_proposal(uuid),
  public.decline_event_proposal(uuid, uuid, uuid)
to authenticated;
