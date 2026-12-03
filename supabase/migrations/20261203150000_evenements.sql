-- S8 : le planificateur d'événements (page « Événements »).
-- - Un événement n'est visible que par le client qui l'a créé ; suppression « douce » (restaurable) ;
-- - on y ajoute des prestataires publiés, on leur demande un devis (une vraie demande par
--   prestataire, mêmes règles que create_quote_request) et on « retient » ceux qu'on veut ;
-- - le statut d'un prestataire n'est pas stocké : il se déduit de la demande liée
--   (comme computeEventProviderStatus), sauf « retenu », qui est un choix du client.
-- Erreurs métier : hint = '<statut>:<code>'.

create type public.planned_event_type as enum (
  'wedding', 'party', 'baptism', 'birthday', 'conference', 'other'
);
create type public.event_budget as enum (
  'under_1000', '1000_3000', '3000_5000', '5000_10000', '10000_20000', 'over_20000', 'undecided'
);

-- ---------------------------------------------------------------- Tables
create table public.events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null default auth.uid() references public.profiles (id),
  type public.planned_event_type not null,
  name text not null check (char_length(name) between 1 and 80),
  date date not null,
  city text not null check (char_length(city) between 1 and 80),
  postal_code text not null,
  guest_count int not null check (guest_count between 1 and 5000),
  budget public.event_budget,
  description text not null default '' check (char_length(description) <= 600),
  -- Suppression « douce » : l'événement disparaît des listes mais peut être restauré.
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_client_idx on public.events (client_id, date);

create table public.event_providers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  provider_id uuid not null references public.provider_profiles (id),
  -- La demande de devis envoyée depuis l'événement (la dernière), s'il y en a une.
  quote_request_id uuid references public.quote_requests (id),
  retained boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, provider_id)
);

create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();
create trigger event_providers_set_updated_at
before update on public.event_providers
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- Règles (comme rules/event.ts)
-- computeEventProviderStatus.
create or replace function public.event_provider_status(
  p_retained boolean,
  p_request_status public.quote_request_status
)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_request_status is null then 'added'
    when p_request_status = 'pending' then 'requested'
    when p_request_status = 'quoted' then case when p_retained then 'retained' else 'received' end
    when p_request_status = 'accepted' then 'booked'
    else 'closed'
  end;
$$;

-- La date d'un événement : aujourd'hui ou plus tard (isValidEventDate). Une date déjà passée
-- peut rester telle quelle quand on modifie autre chose.
create or replace function public.check_event_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (tg_op = 'INSERT' or new.date is distinct from old.date) and new.date < current_date then
    raise exception 'Choisis une date à venir' using hint = '422:date_in_past';
  end if;
  return new;
end;
$$;

create trigger events_check_date
before insert or update of date on public.events
for each row execute function public.check_event_date();

-- Ajouter un prestataire : publié, pas le sien, pas deux fois, dans un événement non supprimé.
create or replace function public.check_event_provider()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles;
  v_client_id uuid;
begin
  -- Seulement dans MES événements non supprimés (on ne révèle rien des autres).
  select client_id into v_client_id from public.events
  where id = new.event_id and deleted_at is null and client_id = (select auth.uid());
  if v_client_id is null then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
  select * into v_provider from public.provider_profiles where id = new.provider_id;
  if v_provider.id is null or v_provider.status <> 'published' then
    raise exception 'Prestataire introuvable.' using hint = '404:provider_not_found';
  end if;
  if v_provider.user_id = v_client_id then
    raise exception 'Tu ne peux pas ajouter ton propre profil prestataire.'
      using hint = '403:own_provider';
  end if;
  if exists (
    select 1 from public.event_providers
    where event_id = new.event_id and provider_id = new.provider_id
  ) then
    raise exception 'Ce prestataire est déjà dans l’événement.' using hint = '409:already_added';
  end if;
  return new;
end;
$$;

create trigger event_providers_check
before insert on public.event_providers
for each row execute function public.check_event_provider();

-- ---------------------------------------------------------------- Droits
alter table public.events enable row level security;
alter table public.event_providers enable row level security;
revoke all on public.events, public.event_providers from anon;
revoke insert, update, delete on public.events, public.event_providers from authenticated;

-- Le client gère ses événements ; il ne les efface jamais vraiment (deleted_at).
grant select on public.events to authenticated;
grant insert (type, name, date, city, postal_code, guest_count, budget, description)
  on public.events to authenticated;
grant update (type, name, date, city, postal_code, guest_count, budget, description, deleted_at)
  on public.events to authenticated;
create policy "Lire ses événements" on public.events
for select to authenticated using (client_id = (select auth.uid()));
create policy "Créer ses événements" on public.events
for insert to authenticated with check (client_id = (select auth.uid()));
create policy "Modifier ses événements" on public.events
for update to authenticated
using (client_id = (select auth.uid())) with check (client_id = (select auth.uid()));

-- Les prestataires d'un événement : ajoutés et retirés par son client. La demande liée et
-- « retenu » passent par les fonctions ci-dessous (vérifications de statut).
create or replace function public.is_my_event(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.events
    where id = p_event_id and client_id = (select auth.uid()) and deleted_at is null
  );
$$;

grant select on public.event_providers to authenticated;
grant insert (event_id, provider_id) on public.event_providers to authenticated;
grant delete on public.event_providers to authenticated;
create policy "Lire les prestataires de ses événements" on public.event_providers
for select to authenticated
using (exists (
  select 1 from public.events e where e.id = event_id and e.client_id = (select auth.uid())
));
create policy "Ajouter un prestataire à son événement" on public.event_providers
for insert to authenticated with check (public.is_my_event(event_id));
create policy "Retirer un prestataire de son événement" on public.event_providers
for delete to authenticated using (public.is_my_event(event_id));

-- ---------------------------------------------------------------- Lecture
-- Les événements du client connecté (supprimés compris, pour « Annuler »), avec leurs
-- prestataires : le lien, le statut de la demande liée et la carte du prestataire.
create view public.my_events as
select
  e.id,
  e.date,
  e.deleted_at,
  to_jsonb(e) as event,
  coalesce((
    select jsonb_agg(jsonb_build_object(
      'link', to_jsonb(l),
      'request_status', r.status,
      'provider', jsonb_build_object(
        'id', p.id, 'slug', p.slug, 'display_name', p.display_name, 'cover_url', p.cover_url,
        'bio', p.bio, 'city', p.city, 'category_ids', p.category_ids,
        'cultural_origin_ids', p.cultural_origin_ids, 'price_from', p.price_from,
        'rating_average', p.rating_average, 'rating_count', p.rating_count,
        'is_pro_verified', p.is_pro_verified
      )
    ) order by l.created_at, l.id)
    from public.event_providers l
    join public.provider_profiles p on p.id = l.provider_id
    left join public.quote_requests r on r.id = l.quote_request_id
    where l.event_id = e.id
  ), '[]'::jsonb) as providers
from public.events e
where e.client_id = (select auth.uid());

revoke all on public.my_events from anon;
grant select on public.my_events to authenticated;

-- ---------------------------------------------------------------- Demander un devis
-- Une vraie demande (create_quote_request : mêmes règles que C1), liée au prestataire de
-- l'événement. Le type, le budget et le message sont préparés par le code (toQuoteEventType,
-- budgetRangeOf, buildEventQuoteMessage) ; date, ville et invités viennent de l'événement.
create or replace function public.request_event_quote(
  p_event_id uuid,
  p_provider_id uuid,
  p_event_type public.event_type,
  p_message text,
  p_budget_min int default null,
  p_budget_max int default null
)
returns setof public.event_providers
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_link public.event_providers;
  v_request_status public.quote_request_status;
  v_request public.quote_requests;
begin
  select * into v_event from public.events
  where id = p_event_id and client_id = (select auth.uid()) and deleted_at is null;
  if v_event.id is null then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
  select * into v_link from public.event_providers
  where event_id = v_event.id and provider_id = p_provider_id
  for update;
  if v_link.id is null then
    raise exception 'Ce prestataire n’est pas dans l’événement.' using hint = '409:not_in_event';
  end if;
  -- canRequestEventQuote : seulement « Ajouté », ou de nouveau après une demande sans suite.
  select status into v_request_status from public.quote_requests where id = v_link.quote_request_id;
  if public.event_provider_status(v_link.retained, v_request_status) not in ('added', 'closed') then
    raise exception 'Une demande de devis est déjà en cours.' using hint = '409:already_requested';
  end if;

  v_request := public.create_quote_request(
    p_provider_id => p_provider_id,
    p_client_type => 'individual',
    p_event_type => p_event_type,
    p_event_date => v_event.date,
    p_event_city => v_event.city,
    p_event_postal_code => v_event.postal_code,
    p_message => p_message,
    p_guest_count => v_event.guest_count,
    p_budget_min => p_budget_min,
    p_budget_max => p_budget_max
  );
  update public.event_providers set quote_request_id = v_request.id, retained = false
  where id = v_link.id
  returning * into v_link;
  return next v_link;
end;
$$;

-- ---------------------------------------------------------------- Retenir un prestataire
-- canRetainEventProvider : seulement après un devis reçu, et pas une fois le devis accepté.
create or replace function public.set_event_provider_retained(
  p_event_id uuid,
  p_provider_id uuid,
  p_retained boolean
)
returns setof public.event_providers
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_link public.event_providers;
  v_status text;
begin
  perform public.expire_stale_quote_requests();
  if not public.is_my_event(p_event_id) then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
  select * into v_link from public.event_providers
  where event_id = p_event_id and provider_id = p_provider_id
  for update;
  if v_link.id is null then
    raise exception 'Ce prestataire n’est pas dans l’événement.'
      using hint = '404:event_provider_not_found';
  end if;
  select public.event_provider_status(v_link.retained, r.status) into v_status
  from public.quote_requests r where r.id = v_link.quote_request_id;
  v_status := coalesce(v_status, 'added');
  if v_status = 'booked' then
    raise exception 'Ce devis est déjà accepté : la réservation est confirmée.'
      using hint = '422:already_booked';
  end if;
  if v_status not in ('received', 'retained') then
    raise exception 'Tu pourras retenir ce prestataire une fois son devis reçu.'
      using hint = '422:no_quote_yet';
  end if;

  update public.event_providers set retained = p_retained
  where id = v_link.id
  returning * into v_link;
  return next v_link;
end;
$$;

-- ---------------------------------------------------------------- Droits d'exécution
revoke execute on function
  public.is_my_event(uuid),
  public.request_event_quote(uuid, uuid, public.event_type, text, int, int),
  public.set_event_provider_retained(uuid, uuid, boolean)
from public, anon;
grant execute on function
  public.is_my_event(uuid),
  public.request_event_quote(uuid, uuid, public.event_type, text, int, int),
  public.set_event_provider_retained(uuid, uuid, boolean)
to authenticated;
