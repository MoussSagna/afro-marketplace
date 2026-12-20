-- E-mails de notification, PR E1 : la file d'attente (19/12/2026).
--
-- Idée : la base note elle-même « il faut prévenir telle personne de telle chose » dans la table
-- `notifications`, au moment où l'action a lieu. Une Edge Function (PR E2) lit ensuite les lignes
-- « à envoyer » et envoie les e-mails avec Brevo. Séparer les deux a trois avantages :
--   1. l'action de l'utilisateur (envoyer un devis…) ne dépend jamais de Brevo : s'il est en panne,
--      le devis part quand même et l'e-mail sera réessayé plus tard ;
--   2. on garde une trace de ce qui a été envoyé (ou pas, et pourquoi) ;
--   3. la même table servira à la cloche « notifications » dans le site et l'app (read_at).
--
-- Les 4 notifications de cette PR :
--   new_request        → le prestataire : une nouvelle demande de devis
--   new_quote          → le client      : un devis (ou une nouvelle version) est arrivé
--   quote_accepted     → le prestataire : son devis est accepté, la réservation est confirmée
--   booking_confirmed  → le client      : le récapitulatif de sa réservation
--
-- Elles sont posées par des déclencheurs (triggers) sur les tables, pas dans les fonctions
-- create_quote_request / create_quote / accept_quote : on n'a pas à réécrire ces fonctions, et une
-- demande créée par un autre chemin (Mes événements → request_event_quote) est couverte aussi.
--
-- Seules les actions d'une personne CONNECTÉE remplissent la file (auth.uid() non nul) : le seed de
-- démo, les tâches planifiées et les scripts d'administration n'envoient donc jamais d'e-mail.

-- ---------------------------------------------------------------- Types
create type public.notification_type as enum (
  'new_request', 'new_quote', 'quote_accepted', 'booking_confirmed'
);
-- pending  : à envoyer (la PR E2 s'en charge)
-- disabled : pas d'e-mail, la personne a coupé l'interrupteur « E-mail » dans Mon compte (ou son
--            compte n'est plus actif) ; la notification reste pour la future cloche
-- sent     : envoyé ; failed : abandonné après plusieurs essais (email_error dit pourquoi)
create type public.notification_email_status as enum ('pending', 'disabled', 'sent', 'failed');

-- ---------------------------------------------------------------- Table
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.notification_type not null,
  -- Ce qu'il faut pour écrire l'e-mail et construire le lien (ids, date, ville, montant…),
  -- figé au moment de l'action. Clés en camelCase, comme le reste de l'API.
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  email_status public.notification_email_status not null,
  email_attempts int not null default 0 check (email_attempts >= 0),
  email_sent_at timestamptz,
  email_error text,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
-- La file de l'Edge Function : seulement les lignes à envoyer, les plus anciennes d'abord.
create index notifications_email_queue_idx on public.notifications (created_at)
where email_status = 'pending';

comment on table public.notifications is
  'Ce dont on prévient chaque personne (e-mail aujourd''hui, cloche plus tard). Remplie par la base seule.';

-- ---------------------------------------------------------------- Règles d'accès
-- Chacun lit ses notifications (pour la future cloche) ; personne n'écrit depuis le site ou l'app :
-- seuls les déclencheurs (ci-dessous) et l'Edge Function (clé secrète) écrivent.
alter table public.notifications enable row level security;
revoke insert, update, delete, truncate on public.notifications from anon, authenticated;
revoke select on public.notifications from anon;

create policy "Lire ses notifications" on public.notifications
for select to authenticated
using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- Poser une notification
-- Quel interrupteur de Mon compte (notification_prefs) commande chaque type :
-- « Demandes et devis » (quotes) ou « Réservations » (bookings).
create or replace function public.notification_prefs_group(p_type public.notification_type)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_type
    when 'new_request' then 'quotes'
    when 'new_quote' then 'quotes'
    else 'bookings'
  end;
$$;

-- Ajoute une notification pour p_user_id. L'e-mail est « à envoyer » seulement si le compte est
-- actif et que l'interrupteur E-mail du bon groupe est allumé (allumé si la valeur manque).
-- Ne fait rien sans personne connectée (seed, tâches planifiées).
create or replace function public.queue_notification(
  p_user_id uuid,
  p_type public.notification_type,
  p_payload jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles;
  v_wants_email boolean;
begin
  if (select auth.uid()) is null or p_user_id is null then
    return;
  end if;
  select * into v_profile from public.profiles where id = p_user_id;
  if v_profile.id is null then
    return;
  end if;
  v_wants_email := v_profile.status = 'active' and coalesce(
    (v_profile.notification_prefs -> public.notification_prefs_group(p_type) ->> 'email')::boolean,
    true
  );
  insert into public.notifications (user_id, type, payload, email_status)
  values (
    p_user_id, p_type, coalesce(p_payload, '{}'::jsonb),
    case when v_wants_email then 'pending' else 'disabled' end::public.notification_email_status
  );
end;
$$;
revoke execute on function public.queue_notification(uuid, public.notification_type, jsonb)
from public, anon, authenticated;

-- ---------------------------------------------------------------- Déclencheurs
-- Nouvelle demande de devis → le prestataire.
create or replace function public.notify_new_quote_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider public.provider_profiles;
  v_client public.profiles;
begin
  select * into v_provider from public.provider_profiles where id = new.provider_id;
  select * into v_client from public.profiles where id = new.client_id;
  perform public.queue_notification(
    v_provider.user_id,
    'new_request',
    jsonb_build_object(
      'quoteRequestId', new.id,
      'clientFirstName', v_client.first_name,
      'eventType', new.event_type,
      'eventDate', new.event_date,
      'eventCity', new.event_city,
      'guestCount', new.guest_count,
      'expiresAt', new.expires_at
    )
  );
  return null;
end;
$$;
revoke execute on function public.notify_new_quote_request() from public, anon, authenticated;

create trigger quote_requests_notify
after insert on public.quote_requests
for each row execute function public.notify_new_quote_request();

-- Nouveau devis (ou nouvelle version) → le client.
create or replace function public.notify_new_quote()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.quote_requests;
  v_provider public.provider_profiles;
begin
  select * into v_request from public.quote_requests where id = new.quote_request_id;
  select * into v_provider from public.provider_profiles where id = v_request.provider_id;
  perform public.queue_notification(
    v_request.client_id,
    'new_quote',
    jsonb_build_object(
      'quoteRequestId', v_request.id,
      'quoteId', new.id,
      'version', new.version,
      'providerName', v_provider.display_name,
      'eventType', v_request.event_type,
      'eventDate', v_request.event_date,
      'totalAmount', new.total_amount,
      'validUntil', new.valid_until
    )
  );
  return null;
end;
$$;
revoke execute on function public.notify_new_quote() from public, anon, authenticated;

create trigger quotes_notify
after insert on public.quotes
for each row execute function public.notify_new_quote();

-- Réservation créée (le client a accepté un devis) → le prestataire ET le client.
create or replace function public.notify_new_booking()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.quote_requests;
  v_provider public.provider_profiles;
  v_client public.profiles;
  v_payload jsonb;
begin
  select * into v_request from public.quote_requests where id = new.quote_request_id;
  select * into v_provider from public.provider_profiles where id = new.provider_id;
  select * into v_client from public.profiles where id = new.client_id;
  v_payload := jsonb_build_object(
    'bookingId', new.id,
    'quoteRequestId', new.quote_request_id,
    'providerName', v_provider.display_name,
    'clientFirstName', v_client.first_name,
    'eventType', v_request.event_type,
    'eventDate', new.event_date,
    'eventCity', v_request.event_city,
    'totalAmount', new.total_amount,
    'depositAmount', new.deposit_amount
  );
  perform public.queue_notification(v_provider.user_id, 'quote_accepted', v_payload);
  perform public.queue_notification(new.client_id, 'booking_confirmed', v_payload);
  return null;
end;
$$;
revoke execute on function public.notify_new_booking() from public, anon, authenticated;

create trigger bookings_notify
after insert on public.bookings
for each row execute function public.notify_new_booking();

-- ---------------------------------------------------------------- Suppression du compte (RGPD)
-- Le compte est anonymisé (la ligne reste) : on efface ses notifications à la main, comme les favoris.
create or replace function public.forget_deleted_user_notifications()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.notifications where user_id = new.id;
  return new;
end;
$$;
revoke execute on function public.forget_deleted_user_notifications() from public, anon, authenticated;

create trigger forget_deleted_user_notifications
after update of status on public.profiles
for each row when (new.status = 'deleted' and old.status <> 'deleted')
execute function public.forget_deleted_user_notifications();
