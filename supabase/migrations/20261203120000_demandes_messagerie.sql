-- S5 : les demandes de devis et la messagerie.
-- Une demande = un client, UN prestataire, un événement ; elle ouvre une conversation.
--
-- Rien ne s'écrit directement dans ces tables : tout passe par des fonctions SQL qui
-- appliquent les règles métier (règles n° 3, 4 et 7) et tiennent les compteurs à jour.
-- Les lectures passent par des règles d'accès (chacun ne voit que SES demandes et SES
-- conversations) et par deux vues « prêtes à afficher ».
-- Erreurs métier : hint = '<statut>:<code>' (voir la migration de l'espace pro).

-- ---------------------------------------------------------------- Types
create type public.client_type as enum ('individual', 'business');
create type public.event_type as enum (
  'wedding', 'birthday', 'baptism', 'corporate', 'funeral', 'other'
);
create type public.quote_request_status as enum (
  'pending', 'quoted', 'accepted', 'declined', 'expired', 'cancelled'
);
create type public.message_kind as enum ('text', 'attachment', 'system');

-- ---------------------------------------------------------------- Tables
create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id),
  provider_id uuid not null references public.provider_profiles (id) on delete cascade,
  offering_id uuid references public.offerings (id) on delete set null,
  client_type public.client_type not null default 'individual',
  event_type public.event_type not null,
  event_date date not null,
  -- L'adresse précise n'est donnée qu'après la réservation.
  event_city text not null,
  event_postal_code text not null check (event_postal_code ~ '^\d{5}$'),
  guest_count int check (guest_count is null or guest_count > 0),
  budget_min int check (budget_min is null or budget_min >= 0),
  budget_max int check (budget_max is null or budget_max >= 0),
  message text not null,
  status public.quote_request_status not null default 'pending',
  decline_reason text,
  -- Sans réponse à cette date, la demande expire (7 jours).
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index quote_requests_client_idx on public.quote_requests (client_id, updated_at desc);
create index quote_requests_provider_idx on public.quote_requests (provider_id, updated_at desc);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null unique references public.quote_requests (id) on delete cascade,
  client_id uuid not null references public.profiles (id),
  -- Le compte propriétaire du profil prestataire.
  provider_user_id uuid not null references public.profiles (id),
  last_message_at timestamptz not null default now(),
  unread_count_client int not null default 0,
  unread_count_provider int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index conversations_client_idx on public.conversations (client_id, last_message_at desc);
create index conversations_provider_idx on public.conversations (provider_user_id, last_message_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id),
  kind public.message_kind not null default 'text',
  body text not null,
  attachments jsonb,
  -- true si un téléphone ou un email a été masqué (règle n° 7).
  has_masked_content boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);

-- ---------------------------------------------------------------- Règles d'accès
alter table public.quote_requests enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

revoke insert, update, delete on public.quote_requests, public.conversations, public.messages
from anon, authenticated;
revoke select on public.quote_requests, public.conversations, public.messages from anon;

create policy "Lire ses demandes (client ou prestataire)" on public.quote_requests
for select to authenticated
using (client_id = (select auth.uid()) or provider_id = public.my_provider_id());

create policy "Lire ses conversations" on public.conversations
for select to authenticated
using (client_id = (select auth.uid()) or provider_user_id = (select auth.uid()));

-- Vrai si l'utilisateur connecté participe à cette conversation.
create or replace function public.is_conversation_participant(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations
    where id = p_conversation_id
      and (client_id = (select auth.uid()) or provider_user_id = (select auth.uid()))
  );
$$;

create policy "Lire les messages de ses conversations" on public.messages
for select to authenticated
using (public.is_conversation_participant(conversation_id));

-- Les messages arrivent en direct (Supabase Realtime), toujours filtrés par la règle ci-dessus.
alter publication supabase_realtime add table public.messages;

-- ---------------------------------------------------------------- Masquage (règle n° 7)
-- Mêmes expressions que rules/contactMasking.ts, appliquées dans le même ordre.
create or replace function public.mask_contact_details(p_text text)
returns table (masked_text text, has_masked_content boolean)
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_placeholder constant text := '[coordonnées masquées]';
  v_masked text := p_text;
begin
  -- Un email classique : « awa.diallo@mail.fr ».
  v_masked := regexp_replace(v_masked, '[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}', v_placeholder, 'gi');
  -- Un email « déguisé » : « awa at mail point fr », « awa (arobase) mail.fr ».
  v_masked := regexp_replace(
    v_masked,
    '[A-Z0-9._%+-]+\s*[([]?\s*(?:at|arobase)\s*[)\]]?\s*[A-Z0-9-]+\s*(?:\.|[([]?\s*(?:dot|point)\s*[)\]]?)\s*[A-Z]{2,}',
    v_placeholder, 'gi'
  );
  -- Un téléphone : au moins 9 chiffres, séparés ou non, indicatif facultatif.
  v_masked := regexp_replace(v_masked, '(?:\+|00)?\d(?:[\s./-]?\d){8,}', v_placeholder, 'g');
  return query select v_masked, v_masked <> p_text;
end;
$$;

-- Faut-il masquer dans cette conversation ? Oui tant qu'il n'y a pas de réservation
-- confirmée. Les réservations arrivent avec S6 : d'ici là, on masque toujours.
create or replace function public.should_mask_contact_details(p_quote_request_id uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select true;
$$;

-- ---------------------------------------------------------------- Écrire un message
-- Fonction interne (pas appelable depuis le site) : masque, enregistre, met à jour les
-- compteurs de non-lus de l'AUTRE personne (des deux pour un message système).
create or replace function public.post_message(
  p_conversation_id uuid,
  p_sender_id uuid,
  p_body text,
  p_kind public.message_kind default 'text'
)
returns public.messages
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
  v_body text := p_body;
  v_masked boolean := false;
  v_message public.messages;
begin
  select * into v_conversation from public.conversations where id = p_conversation_id for update;
  if p_kind = 'text' and public.should_mask_contact_details(v_conversation.quote_request_id) then
    select m.masked_text, m.has_masked_content into v_body, v_masked
    from public.mask_contact_details(p_body) m;
  end if;

  insert into public.messages (conversation_id, sender_id, kind, body, has_masked_content, created_at, updated_at)
  values (p_conversation_id, p_sender_id, p_kind, v_body, v_masked, clock_timestamp(), clock_timestamp())
  returning * into v_message;

  update public.conversations set
    last_message_at = v_message.created_at,
    updated_at = v_message.created_at,
    unread_count_client = unread_count_client
      + case when p_kind = 'system' or p_sender_id <> client_id then 1 else 0 end,
    unread_count_provider = unread_count_provider
      + case when p_kind = 'system' or p_sender_id = client_id then 1 else 0 end
  where id = p_conversation_id;
  return v_message;
end;
$$;

-- ---------------------------------------------------------------- Créer une demande (C1)
-- Règles n° 3 (disponibilité) et 4 (pas à soi-même), comme canSendQuoteRequest.
create or replace function public.create_quote_request(
  p_provider_id uuid,
  p_client_type public.client_type,
  p_event_type public.event_type,
  p_event_date date,
  p_event_city text,
  p_event_postal_code text,
  p_message text,
  p_offering_id uuid default null,
  p_guest_count int default null,
  p_budget_min int default null,
  p_budget_max int default null
)
returns public.quote_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client public.profiles;
  v_provider public.provider_profiles;
  v_request public.quote_requests;
  v_conversation_id uuid;
  v_now timestamptz := clock_timestamp();
begin
  select * into v_client from public.profiles where id = (select auth.uid());
  if v_client.id is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  select * into v_provider from public.provider_profiles where id = p_provider_id;
  if v_provider.id is null then
    raise exception 'Prestataire introuvable.' using hint = '404:provider_not_found';
  end if;

  if v_client.status <> 'active' then
    raise exception 'Ton compte ne permet pas d’envoyer de demande.' using hint = '403:client_inactive';
  end if;
  if v_provider.user_id = v_client.id then
    raise exception 'Tu ne peux pas t’envoyer une demande à toi-même.' using hint = '403:own_provider';
  end if;
  if v_provider.status <> 'published' then
    raise exception 'Ce prestataire ne reçoit pas de demandes pour le moment.'
      using hint = '409:provider_not_public';
  end if;
  if p_event_date - current_date < 1 then
    raise exception 'Choisis une date à partir de demain.' using hint = '422:date_in_past';
  end if;
  if p_event_date - current_date > 730 then
    raise exception 'On ne peut pas demander de devis plus de 2 ans à l’avance.'
      using hint = '422:date_too_far';
  end if;
  if not public.is_provider_available(p_provider_id, p_event_date) then
    raise exception 'Ce prestataire n’est pas disponible à cette date.'
      using hint = '409:provider_unavailable';
  end if;

  insert into public.quote_requests (
    client_id, provider_id, offering_id, client_type, event_type, event_date, event_city,
    event_postal_code, guest_count, budget_min, budget_max, message, expires_at,
    created_at, updated_at
  ) values (
    v_client.id, p_provider_id, p_offering_id, p_client_type, p_event_type, p_event_date,
    p_event_city, p_event_postal_code, p_guest_count, p_budget_min, p_budget_max, p_message,
    v_now + interval '7 days', v_now, v_now
  ) returning * into v_request;

  insert into public.conversations (quote_request_id, client_id, provider_user_id, last_message_at, created_at, updated_at)
  values (v_request.id, v_client.id, v_provider.user_id, v_now, v_now, v_now)
  returning id into v_conversation_id;

  -- Le message de la demande ouvre la conversation (et passe par le masquage).
  perform public.post_message(v_conversation_id, v_client.id, p_message);
  return v_request;
end;
$$;

-- ---------------------------------------------------------------- Décliner / annuler (C3, S3)
-- Le côté de l'utilisateur connecté pour une demande : 'client', 'provider' ou null.
create or replace function public.quote_request_side(p_request public.quote_requests)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_request.client_id = (select auth.uid()) then 'client'
    when exists (
      select 1 from public.provider_profiles
      where id = p_request.provider_id and user_id = (select auth.uid())
    ) then 'provider'
  end;
$$;

-- Change le statut et prévient dans la conversation (message système).
create or replace function public.change_quote_request_status(
  p_request_id uuid,
  p_status public.quote_request_status,
  p_author_id uuid,
  p_system_message text
)
returns public.quote_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.quote_requests;
begin
  update public.quote_requests
  set status = p_status, updated_at = clock_timestamp()
  where id = p_request_id
  returning * into v_request;
  perform public.post_message(
    (select id from public.conversations where quote_request_id = p_request_id),
    p_author_id, p_system_message, 'system'
  );
  return v_request;
end;
$$;

create or replace function public.decline_quote_request(p_request_id uuid, p_reason text)
returns public.quote_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.quote_requests;
begin
  select * into v_request from public.quote_requests where id = p_request_id for update;
  if v_request.id is null or public.quote_request_side(v_request) is null then
    raise exception 'Demande introuvable.' using hint = '404:quote_request_not_found';
  end if;
  if public.quote_request_side(v_request) <> 'provider' then
    raise exception 'Seul le prestataire peut décliner une demande.' using hint = '403:forbidden';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'Cette demande ne peut plus être déclinée.' using hint = '409:invalid_status';
  end if;

  update public.quote_requests set decline_reason = p_reason where id = p_request_id;
  return public.change_quote_request_status(
    p_request_id, 'declined', (select auth.uid()),
    'Demande déclinée par le prestataire. Motif : ' || p_reason
  );
end;
$$;

create or replace function public.cancel_quote_request(p_request_id uuid)
returns public.quote_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.quote_requests;
begin
  select * into v_request from public.quote_requests where id = p_request_id for update;
  if v_request.id is null or public.quote_request_side(v_request) is null then
    raise exception 'Demande introuvable.' using hint = '404:quote_request_not_found';
  end if;
  if public.quote_request_side(v_request) <> 'client' then
    raise exception 'Seul le client peut annuler sa demande.' using hint = '403:forbidden';
  end if;
  if v_request.status not in ('pending', 'quoted') then
    raise exception 'Cette demande ne peut plus être annulée.' using hint = '409:invalid_status';
  end if;

  return public.change_quote_request_status(
    p_request_id, 'cancelled', (select auth.uid()), 'Demande annulée par le client.'
  );
end;
$$;

-- ---------------------------------------------------------------- Expiration (7 jours)
-- Les demandes sans réponse expirent. Appelée avant chaque lecture des demandes (comme le
-- faux serveur) ; une tâche planifiée (pg_cron, S11) la lancera aussi chaque nuit.
create or replace function public.expire_stale_quote_requests()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request record;
begin
  for v_request in
    select r.id, c.provider_user_id
    from public.quote_requests r
    join public.conversations c on c.quote_request_id = r.id
    where r.status = 'pending' and (r.expires_at <= now() or r.event_date <= current_date)
    for update of r skip locked
  loop
    perform public.change_quote_request_status(
      v_request.id, 'expired', v_request.provider_user_id,
      'Demande expirée : le prestataire n’a pas répondu sous 7 jours.'
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------- Messagerie (C4, S5)
create or replace function public.send_message(p_conversation_id uuid, p_body text)
returns public.messages
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
  v_request public.quote_requests;
begin
  select * into v_conversation from public.conversations
  where id = p_conversation_id
    and (client_id = (select auth.uid()) or provider_user_id = (select auth.uid()));
  if v_conversation.id is null then
    raise exception 'Conversation introuvable.' using hint = '404:conversation_not_found';
  end if;
  select * into v_request from public.quote_requests where id = v_conversation.quote_request_id;
  -- Les demandes terminées ferment la conversation.
  if v_request.status in ('declined', 'expired', 'cancelled') then
    raise exception 'Cette demande est close : la conversation est fermée.'
      using hint = '409:conversation_closed';
  end if;
  -- Le prestataire répond à une demande en attente : le délai de 7 jours repart de zéro.
  if v_conversation.provider_user_id = (select auth.uid()) and v_request.status = 'pending' then
    update public.quote_requests set expires_at = clock_timestamp() + interval '7 days'
    where id = v_request.id;
  end if;
  return public.post_message(p_conversation_id, (select auth.uid()), p_body);
end;
$$;

create or replace function public.mark_conversation_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
  v_me uuid := (select auth.uid());
begin
  select * into v_conversation from public.conversations
  where id = p_conversation_id and (client_id = v_me or provider_user_id = v_me);
  if v_conversation.id is null then
    raise exception 'Conversation introuvable.' using hint = '404:conversation_not_found';
  end if;
  update public.messages set read_at = clock_timestamp(), updated_at = clock_timestamp()
  where conversation_id = p_conversation_id and sender_id <> v_me and read_at is null;
  update public.conversations set
    unread_count_client = case when client_id = v_me then 0 else unread_count_client end,
    unread_count_provider = case when client_id = v_me then unread_count_provider else 0 end
  where id = p_conversation_id;
end;
$$;

-- ---------------------------------------------------------------- Vues « prêtes à afficher »
-- Elles s'exécutent avec les droits de leur créateur et filtrent elles-mêmes sur
-- l'utilisateur connecté : on y lit le prestataire même s'il est en pause.

-- Un compte vu par les autres : prénom et initiale, rien si le compte est supprimé.
create or replace function public.public_user_json(p_user public.profiles)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select case when p_user.status = 'deleted' then
    jsonb_build_object('id', p_user.id, 'first_name', 'Compte supprimé', 'last_name_initial', '', 'avatar_url', null)
  else
    jsonb_build_object('id', p_user.id, 'first_name', p_user.first_name,
      'last_name_initial', left(p_user.last_name, 1) || '.', 'avatar_url', p_user.avatar_url)
  end;
$$;

create view public.my_quote_requests as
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
  conv.id as conversation_id
from public.quote_requests r
join public.provider_profiles p on p.id = r.provider_id
join public.profiles c on c.id = r.client_id
join public.conversations conv on conv.quote_request_id = r.id
where r.client_id = (select auth.uid()) or p.user_id = (select auth.uid());

create view public.my_conversations as
select
  conv.id,
  case when conv.client_id = (select auth.uid()) then 'client' else 'provider' end as side,
  conv.last_message_at,
  to_jsonb(conv) as conversation,
  public.public_user_json(other) as other_participant,
  p.display_name as provider_name,
  (
    select to_jsonb(m) from public.messages m
    where m.conversation_id = conv.id
    order by m.created_at desc, m.id desc
    limit 1
  ) as last_message,
  case when conv.client_id = (select auth.uid())
    then conv.unread_count_client else conv.unread_count_provider end as unread_count
from public.conversations conv
join public.quote_requests r on r.id = conv.quote_request_id
join public.provider_profiles p on p.id = r.provider_id
join public.profiles other on other.id = case
  when conv.client_id = (select auth.uid()) then conv.provider_user_id else conv.client_id end
where conv.client_id = (select auth.uid()) or conv.provider_user_id = (select auth.uid());

revoke all on public.my_quote_requests, public.my_conversations from anon;
grant select on public.my_quote_requests, public.my_conversations to authenticated;

-- ---------------------------------------------------------------- Droits d'exécution
-- Fonctions internes : appelées seulement par les autres fonctions.
revoke execute on function
  public.post_message(uuid, uuid, text, public.message_kind),
  public.change_quote_request_status(uuid, public.quote_request_status, uuid, text)
from public, anon, authenticated;

revoke execute on function
  public.create_quote_request(uuid, public.client_type, public.event_type, date, text, text, text, uuid, int, int, int),
  public.decline_quote_request(uuid, text),
  public.cancel_quote_request(uuid),
  public.expire_stale_quote_requests(),
  public.send_message(uuid, text),
  public.mark_conversation_read(uuid)
from public, anon;
grant execute on function
  public.create_quote_request(uuid, public.client_type, public.event_type, date, text, text, text, uuid, int, int, int),
  public.decline_quote_request(uuid, text),
  public.cancel_quote_request(uuid),
  public.expire_stale_quote_requests(),
  public.send_message(uuid, text),
  public.mark_conversation_read(uuid)
to authenticated;
