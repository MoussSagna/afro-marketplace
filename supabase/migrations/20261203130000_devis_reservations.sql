-- S6 : les devis et les réservations.
-- Le prestataire envoie un devis (plusieurs versions possibles) ; le client l'accepte, ce qui
-- crée la réservation et bloque la date EN UNE SEULE FOIS (règle n° 5) ; chacun peut annuler
-- une réservation à venir (règle n° 9 : remboursement selon la politique d'annulation).
-- Comme pour les demandes : lectures limitées aux personnes concernées, écritures par des
-- fonctions SQL. Erreurs métier : hint = '<statut>:<code>'.

-- ---------------------------------------------------------------- Types
create type public.quote_status as enum ('sent', 'accepted', 'declined', 'expired', 'superseded');
create type public.booking_status as enum (
  'confirmed', 'deposit_paid', 'fully_paid', 'completed', 'cancelled', 'disputed'
);
create type public.payment_mode as enum ('offline', 'online');
create type public.cancelled_by as enum ('client', 'provider', 'admin');

-- ---------------------------------------------------------------- Tables
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references public.quote_requests (id) on delete cascade,
  version int not null check (version > 0),
  -- Toujours recalculé par la base à partir des lignes (jamais repris du formulaire).
  total_amount int not null check (total_amount >= 0),
  deposit_rate int not null check (deposit_rate between 0 and 100),
  valid_until date not null,
  conditions text,
  status public.quote_status not null default 'sent',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (quote_request_id, version)
);

create table public.quote_lines (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  -- L'ordre des lignes dans le devis.
  position int not null default 0,
  label text not null,
  quantity int not null check (quantity > 0),
  unit_price int not null check (unit_price >= 0)
);
create index quote_lines_quote_idx on public.quote_lines (quote_id, position);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null unique references public.quotes (id),
  quote_request_id uuid not null unique references public.quote_requests (id),
  client_id uuid not null references public.profiles (id),
  provider_id uuid not null references public.provider_profiles (id),
  event_date date not null,
  event_address text not null,
  -- Montants et politique COPIÉS du devis et du profil : la réservation ne bouge plus ensuite.
  total_amount int not null check (total_amount >= 0),
  deposit_amount int not null check (deposit_amount >= 0),
  payment_mode public.payment_mode not null default 'offline',
  commission_rate numeric(5, 2) not null default 0,
  cancellation_policy public.cancellation_policy not null,
  status public.booking_status not null default 'confirmed',
  cancelled_by public.cancelled_by,
  cancel_reason text,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index bookings_client_idx on public.bookings (client_id, event_date);
create index bookings_provider_idx on public.bookings (provider_id, event_date);

-- Les clés étrangères annoncées en S3 : dates bloquées et avis pointent vers une réservation.
alter table public.unavailabilities
  add constraint unavailabilities_booking_id_fkey
  foreign key (booking_id) references public.bookings (id) on delete cascade;
alter table public.reviews
  add constraint reviews_booking_id_fkey foreign key (booking_id) references public.bookings (id);

-- ---------------------------------------------------------------- Règles d'accès
alter table public.quotes enable row level security;
alter table public.quote_lines enable row level security;
alter table public.bookings enable row level security;

revoke insert, update, delete on public.quotes, public.quote_lines, public.bookings
from anon, authenticated;
revoke select on public.quotes, public.quote_lines, public.bookings from anon;

-- Vrai si l'utilisateur connecté est le client ou le prestataire de cette demande.
create or replace function public.is_quote_request_participant(p_quote_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.quote_requests r
    join public.provider_profiles p on p.id = r.provider_id
    where r.id = p_quote_request_id
      and (r.client_id = (select auth.uid()) or p.user_id = (select auth.uid()))
  );
$$;

create policy "Lire les devis de ses demandes" on public.quotes
for select to authenticated
using (public.is_quote_request_participant(quote_request_id));

create policy "Lire les lignes des devis de ses demandes" on public.quote_lines
for select to authenticated
using (exists (
  select 1 from public.quotes q
  where q.id = quote_id and public.is_quote_request_participant(q.quote_request_id)
));

create policy "Lire ses réservations (client ou prestataire)" on public.bookings
for select to authenticated
using (client_id = (select auth.uid()) or provider_id = public.my_provider_id());

-- ---------------------------------------------------------------- Outils
-- Comme formatPrice (fr-FR) : « 900 € », « 1 250 € », « 12,50 € ».
-- Intl sépare les milliers par une espace fine insécable (U+202F) et le symbole par une
-- espace insécable (U+00A0) : on fait pareil pour que les messages soient identiques.
create or replace function public.format_price(p_cents bigint)
returns text
language sql
immutable
set search_path = ''
as $$
  select
    regexp_replace((p_cents / 100)::text, '(\d)(?=(\d{3})+$)', '\1' || U&'\202F', 'g')
    || case when p_cents % 100 = 0 then '' else ',' || lpad((p_cents % 100)::text, 2, '0') end
    || U&'\00A0€';
$$;

-- Règle n° 9 : le pourcentage de l'acompte à rembourser (comme computeCancellationRefund).
create or replace function public.cancellation_refund_percent(
  p_policy public.cancellation_policy,
  p_days_before int,
  p_cancelled_by public.cancelled_by
)
returns int
language sql
immutable
set search_path = ''
as $$
  select case
    -- Annulation par le prestataire (ou l'admin) : le client est remboursé en entier.
    when p_cancelled_by <> 'client' then 100
    when p_policy = 'flexible' then
      case when p_days_before >= 7 then 100 when p_days_before >= 2 then 50 else 0 end
    when p_policy = 'moderate' then
      case when p_days_before >= 30 then 100 when p_days_before >= 14 then 50 else 0 end
    else
      case when p_days_before >= 60 then 100 when p_days_before >= 30 then 50 else 0 end
  end;
$$;

-- Règle n° 7 : les coordonnées restent masquées tant qu'il n'y a pas de réservation confirmée.
create or replace function public.should_mask_contact_details(p_quote_request_id uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select not exists (
    select 1 from public.bookings
    where quote_request_id = p_quote_request_id
      and status in ('confirmed', 'deposit_paid', 'fully_paid', 'completed')
  );
$$;

-- ---------------------------------------------------------------- Envoyer un devis (S4)
-- p_lines : [{ "label": "...", "quantity": 2, "unit_price": 15000 }, ...]
create or replace function public.create_quote(
  p_quote_request_id uuid,
  p_lines jsonb,
  p_deposit_rate int,
  p_valid_until date,
  p_conditions text default null
)
returns setof public.quotes
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.quote_requests;
  v_quote public.quotes;
  v_total int;
begin
  select r.* into v_request
  from public.quote_requests r
  join public.provider_profiles p on p.id = r.provider_id
  where r.id = p_quote_request_id and p.user_id = (select auth.uid())
  for update of r;
  if v_request.id is null then
    raise exception 'Demande introuvable.' using hint = '404:quote_request_not_found';
  end if;
  -- Un devis sur une demande en attente (1re version) ou déjà chiffrée (nouvelle version).
  if v_request.status not in ('pending', 'quoted') then
    raise exception 'Cette demande n’accepte plus de devis.' using hint = '409:invalid_status';
  end if;
  if p_valid_until < current_date then
    raise exception 'La date de validité est déjà passée.' using hint = '422:invalid_valid_until';
  end if;

  select sum((l->>'quantity')::int * (l->>'unit_price')::int) into v_total
  from jsonb_array_elements(p_lines) l;

  -- La nouvelle version remplace la précédente encore ouverte.
  update public.quotes set status = 'superseded', updated_at = clock_timestamp()
  where quote_request_id = v_request.id and status = 'sent';

  insert into public.quotes (
    quote_request_id, version, total_amount, deposit_rate, valid_until, conditions,
    created_at, updated_at
  ) values (
    v_request.id,
    coalesce((select max(version) from public.quotes where quote_request_id = v_request.id), 0) + 1,
    v_total, p_deposit_rate, p_valid_until, nullif(p_conditions, ''),
    clock_timestamp(), clock_timestamp()
  ) returning * into v_quote;

  insert into public.quote_lines (quote_id, position, label, quantity, unit_price)
  select v_quote.id, (l.ordinality - 1)::int, l.value->>'label', (l.value->>'quantity')::int,
    (l.value->>'unit_price')::int
  from jsonb_array_elements(p_lines) with ordinality l;

  update public.quote_requests set status = 'quoted', updated_at = clock_timestamp()
  where id = v_request.id;

  perform public.post_message(
    (select id from public.conversations where quote_request_id = v_request.id),
    (select auth.uid()),
    format('Devis n° %s envoyé : %s', v_quote.version, public.format_price(v_quote.total_amount)),
    'system'
  );
  return next v_quote;
end;
$$;

-- ---------------------------------------------------------------- Accepter un devis (règle n° 5)
-- Tout se fait dans la même transaction : la réservation, la date bloquée, les autres versions
-- remplacées, la demande acceptée et le message système. Deux clients ne peuvent pas prendre
-- la dernière place du même jour : on verrouille le profil du prestataire pendant l'opération.
create or replace function public.accept_quote(p_quote_id uuid, p_event_address text)
returns setof public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quote public.quotes;
  v_request public.quote_requests;
  v_provider public.provider_profiles;
  v_booking public.bookings;
begin
  select q.* into v_quote
  from public.quotes q
  join public.quote_requests r on r.id = q.quote_request_id
  where q.id = p_quote_id and r.client_id = (select auth.uid());
  if v_quote.id is null then
    raise exception 'Devis introuvable.' using hint = '404:quote_not_found';
  end if;
  select * into v_request from public.quote_requests where id = v_quote.quote_request_id for update;
  select * into v_provider from public.provider_profiles where id = v_request.provider_id for update;
  -- Relu après le verrou : un autre onglet a pu agir entre-temps.
  select * into v_quote from public.quotes where id = p_quote_id;

  if v_request.status <> 'quoted' then
    raise exception 'Cette demande n’attend plus de réponse à un devis.' using hint = '409:request_closed';
  end if;
  if v_quote.status <> 'sent' then
    raise exception 'Ce devis n’est plus valable : une autre version l’a remplacé.'
      using hint = '409:quote_not_sent';
  end if;
  if v_quote.valid_until < current_date then
    raise exception 'Ce devis a expiré. Demande une nouvelle version au prestataire.'
      using hint = '409:quote_expired';
  end if;
  if not public.is_provider_available(v_provider.id, v_request.event_date) then
    raise exception 'Le prestataire n’est plus disponible à cette date.'
      using hint = '409:provider_unavailable';
  end if;

  insert into public.bookings (
    quote_id, quote_request_id, client_id, provider_id, event_date, event_address,
    total_amount, deposit_amount, cancellation_policy, created_at, updated_at
  ) values (
    v_quote.id, v_request.id, v_request.client_id, v_provider.id, v_request.event_date,
    p_event_address, v_quote.total_amount,
    round(v_quote.total_amount * v_quote.deposit_rate / 100.0)::int,
    v_provider.cancellation_policy, clock_timestamp(), clock_timestamp()
  ) returning * into v_booking;

  insert into public.unavailabilities (provider_id, date, reason, booking_id, created_at, updated_at)
  values (v_provider.id, v_request.event_date, 'booking', v_booking.id, clock_timestamp(), clock_timestamp());

  update public.quotes set
    status = case when id = v_quote.id then 'accepted' else 'superseded' end::public.quote_status,
    updated_at = clock_timestamp()
  where quote_request_id = v_request.id and (id = v_quote.id or status = 'sent');

  update public.quote_requests set status = 'accepted', updated_at = clock_timestamp()
  where id = v_request.id;

  perform public.post_message(
    (select id from public.conversations where quote_request_id = v_request.id),
    (select auth.uid()),
    format(
      'Devis n° %s accepté (%s) : réservation confirmée ! Les coordonnées sont désormais visibles.',
      v_quote.version, public.format_price(v_quote.total_amount)
    ),
    'system'
  );
  return next v_booking;
end;
$$;

-- ---------------------------------------------------------------- Refuser un devis (C3)
create or replace function public.decline_quote(p_quote_id uuid)
returns setof public.quotes
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quote public.quotes;
begin
  select q.* into v_quote
  from public.quotes q
  join public.quote_requests r on r.id = q.quote_request_id
  where q.id = p_quote_id and r.client_id = (select auth.uid())
  for update of q;
  if v_quote.id is null then
    raise exception 'Devis introuvable.' using hint = '404:quote_not_found';
  end if;
  if v_quote.status <> 'sent' then
    raise exception 'Ce devis n’attend plus de réponse.' using hint = '409:quote_not_sent';
  end if;

  -- La demande reste ouverte : le prestataire peut proposer une nouvelle version.
  update public.quotes set status = 'declined', updated_at = clock_timestamp()
  where id = v_quote.id
  returning * into v_quote;
  perform public.post_message(
    (select id from public.conversations where quote_request_id = v_quote.quote_request_id),
    (select auth.uid()),
    format('Devis n° %s refusé par le client. Le prestataire peut proposer une nouvelle version.', v_quote.version),
    'system'
  );
  return next v_quote;
end;
$$;

-- ---------------------------------------------------------------- Annuler une réservation (règle n° 9)
create or replace function public.cancel_booking(p_booking_id uuid, p_reason text)
returns setof public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings;
  v_by public.cancelled_by;
  v_percent int;
begin
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if v_booking.id is not null and v_booking.client_id = (select auth.uid()) then
    v_by := 'client';
  elsif v_booking.id is not null and v_booking.provider_id = public.my_provider_id() then
    v_by := 'provider';
  else
    raise exception 'Réservation introuvable.' using hint = '404:booking_not_found';
  end if;
  if v_booking.status <> 'confirmed' or v_booking.event_date <= current_date then
    raise exception 'Cette réservation ne peut plus être annulée.' using hint = '409:invalid_status';
  end if;

  update public.bookings set
    status = 'cancelled', cancelled_by = v_by, cancel_reason = p_reason,
    cancelled_at = clock_timestamp(), updated_at = clock_timestamp()
  where id = v_booking.id
  returning * into v_booking;
  -- La date redevient libre dans l'agenda du prestataire.
  delete from public.unavailabilities where booking_id = v_booking.id;

  -- En paiement « hors plateforme », on AFFICHE ce que prévoit la politique, sur l'acompte.
  v_percent := public.cancellation_refund_percent(
    v_booking.cancellation_policy, v_booking.event_date - current_date, v_by
  );
  perform public.post_message(
    (select id from public.conversations where quote_request_id = v_booking.quote_request_id),
    (select auth.uid()),
    format(
      'Réservation annulée par %s. Motif : %s. Selon les conditions, %s %% de l’acompte est à rembourser (%s).',
      case when v_by = 'client' then 'le client' else 'le prestataire' end,
      p_reason, v_percent,
      public.format_price(round(v_booking.deposit_amount * v_percent / 100.0)::bigint)
    ),
    'system'
  );
  return next v_booking;
end;
$$;

-- ---------------------------------------------------------------- Réservations passées
-- « confirmed » → « completed » une fois la date passée. Appelée avant chaque lecture des
-- réservations (comme le faux serveur) ; une tâche planifiée (pg_cron, S11) la lancera aussi.
create or replace function public.complete_past_bookings()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.bookings set status = 'completed', updated_at = clock_timestamp()
  where status = 'confirmed' and event_date < current_date;
$$;

-- ---------------------------------------------------------------- Vues « prêtes à afficher »
-- Un devis avec ses lignes, en JSON.
create or replace function public.quote_json(p_quote public.quotes)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select to_jsonb(p_quote) || jsonb_build_object('lines', coalesce((
    select jsonb_agg(to_jsonb(l) order by l.position)
    from public.quote_lines l where l.quote_id = p_quote.id
  ), '[]'::jsonb));
$$;

-- La liste des demandes gagne le dernier devis envoyé.
create or replace view public.my_quote_requests as
select
  r.id,
  case when r.client_id = (select auth.uid()) then 'client' else 'provider' end as side,
  r.updated_at,
  to_jsonb(r) as request,
  jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'display_name', p.display_name, 'cover_url', p.cover_url,
    'bio', p.bio, 'city', p.city, 'category_ids', p.category_ids,
    'cultural_origin_ids', p.cultural_origin_ids, 'price_from', p.price_from,
    'rating_average', p.rating_average, 'rating_count', p.rating_count,
    'is_pro_verified', p.is_pro_verified
  ) as provider,
  public.public_user_json(c) as client,
  conv.id as conversation_id,
  (
    select public.quote_json(q) from public.quotes q
    where q.quote_request_id = r.id
    order by q.version desc
    limit 1
  ) as latest_quote
from public.quote_requests r
join public.provider_profiles p on p.id = r.provider_id
join public.profiles c on c.id = r.client_id
join public.conversations conv on conv.quote_request_id = r.id
where r.client_id = (select auth.uid()) or p.user_id = (select auth.uid());

create view public.my_bookings as
select
  b.id,
  case when b.client_id = (select auth.uid()) then 'client' else 'provider' end as side,
  b.event_date,
  b.status,
  b.created_at,
  to_jsonb(b) as booking,
  jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'display_name', p.display_name, 'cover_url', p.cover_url,
    'bio', p.bio, 'city', p.city, 'category_ids', p.category_ids,
    'cultural_origin_ids', p.cultural_origin_ids, 'price_from', p.price_from,
    'rating_average', p.rating_average, 'rating_count', p.rating_count,
    'is_pro_verified', p.is_pro_verified
  ) as provider,
  public.public_user_json(c) as client,
  (select to_jsonb(rv) from public.reviews rv where rv.booking_id = b.id) as review
from public.bookings b
join public.provider_profiles p on p.id = b.provider_id
join public.profiles c on c.id = b.client_id
where b.client_id = (select auth.uid()) or p.user_id = (select auth.uid());

revoke all on public.my_bookings from anon;
grant select on public.my_bookings to authenticated;

-- ---------------------------------------------------------------- Droits d'exécution
revoke execute on function
  public.create_quote(uuid, jsonb, int, date, text),
  public.accept_quote(uuid, text),
  public.decline_quote(uuid),
  public.cancel_booking(uuid, text),
  public.complete_past_bookings()
from public, anon;
grant execute on function
  public.create_quote(uuid, jsonb, int, date, text),
  public.accept_quote(uuid, text),
  public.decline_quote(uuid),
  public.cancel_booking(uuid, text),
  public.complete_past_bookings()
to authenticated;
