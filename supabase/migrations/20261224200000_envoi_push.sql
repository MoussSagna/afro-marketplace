-- Notifications push, PR P2 : la file d'envoi (24/12/2026).
--
-- Même principe que les e-mails (20261219100000 → 20261219300000) : la table `notifications` dit ce qu'il
-- faut envoyer, l'Edge Function `envoyer-push` prend les lignes, les envoie par le service d'Expo et note le
-- résultat. Chaque ligne a donc deux états séparés, `email_status` et `push_status` : un e-mail en panne ne
-- bloque pas la notification du téléphone, et l'inverse.
--
-- Nouveau type `new_message` (un message dans une conversation) : sur le téléphone SEULEMENT, pas d'e-mail.

-- La valeur ne peut pas être utilisée dans la même transaction que son ajout : plus bas, elle n'apparaît que
-- dans des fonctions plpgsql (lues à l'exécution) ou comparée en texte.
alter type public.notification_type add value if not exists 'new_message';

-- pending : à envoyer ; disabled : rien à envoyer (interrupteur « Notification » coupé, pas de téléphone) ;
-- sent : remis à Expo ; failed : abandonné (push_error dit pourquoi).
create type public.notification_push_status as enum ('pending', 'disabled', 'sent', 'failed');

alter table public.notifications
  add column push_status public.notification_push_status not null default 'disabled',
  add column push_attempts int not null default 0 check (push_attempts >= 0),
  add column push_sent_at timestamptz,
  add column push_error text,
  -- Réservée par un passage de l'Edge Function jusqu'à cette heure (ou à réessayer après).
  add column push_locked_until timestamptz;

create index notifications_push_queue_idx on public.notifications (created_at)
where push_status = 'pending';

-- ---------------------------------------------------------------- Poser une notification
create or replace function public.notification_prefs_group(p_type public.notification_type)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_type::text
    when 'new_request' then 'quotes'
    when 'new_quote' then 'quotes'
    when 'new_message' then 'messages'
    else 'bookings'
  end;
$$;

-- Comme avant pour l'e-mail. En plus : « à envoyer » sur le téléphone si le compte est actif, que
-- l'interrupteur « Notification » du bon groupe est allumé (coupé si la valeur manque) et qu'un téléphone
-- est enregistré.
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
  v_prefs jsonb;
  v_wants_email boolean;
  v_wants_push boolean;
begin
  if (select auth.uid()) is null or p_user_id is null then
    return;
  end if;
  select * into v_profile from public.profiles where id = p_user_id;
  if v_profile.id is null then
    return;
  end if;
  v_prefs := v_profile.notification_prefs -> public.notification_prefs_group(p_type);
  v_wants_email := v_profile.status = 'active' and coalesce((v_prefs ->> 'email')::boolean, true);
  v_wants_push := v_profile.status = 'active'
    and coalesce((v_prefs ->> 'push')::boolean, false)
    and exists (select 1 from public.push_devices where user_id = p_user_id);

  if p_type = 'new_message' then
    v_wants_email := false;
    -- Rien à envoyer : pas de ligne (les messages non lus se comptent déjà dans la conversation).
    -- Déjà une notification en attente pour cette conversation : une seule suffit.
    if not v_wants_push or exists (
      select 1 from public.notifications
      where user_id = p_user_id and type = 'new_message' and push_status = 'pending'
        and payload ->> 'conversationId' = p_payload ->> 'conversationId'
    ) then
      return;
    end if;
  end if;

  insert into public.notifications (user_id, type, payload, email_status, push_status)
  values (
    p_user_id, p_type, coalesce(p_payload, '{}'::jsonb),
    case when v_wants_email then 'pending' else 'disabled' end::public.notification_email_status,
    case when v_wants_push then 'pending' else 'disabled' end::public.notification_push_status
  );
end;
$$;

-- ---------------------------------------------------------------- Nouveau message → l'autre personne
-- Pas pour les messages automatiques (« devis envoyé »…), ni pour le premier message d'une conversation :
-- c'est le texte de la demande de devis, déjà annoncée par `new_request`.
-- Le texte du message n'est pas recopié : il s'afficherait sur l'écran verrouillé.
create or replace function public.notify_new_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
  v_from_client boolean;
  v_sender_name text;
begin
  if not exists (
    select 1 from public.messages where conversation_id = new.conversation_id and id <> new.id
  ) then
    return null;
  end if;
  select * into v_conversation from public.conversations where id = new.conversation_id;
  v_from_client := new.sender_id = v_conversation.client_id;
  if v_from_client then
    select first_name into v_sender_name from public.profiles where id = new.sender_id;
  else
    select display_name into v_sender_name from public.provider_profiles where user_id = new.sender_id;
  end if;
  perform public.queue_notification(
    case when v_from_client then v_conversation.provider_user_id else v_conversation.client_id end,
    'new_message',
    jsonb_build_object(
      'conversationId', new.conversation_id,
      'quoteRequestId', v_conversation.quote_request_id,
      'senderName', v_sender_name
    )
  );
  return null;
end;
$$;
revoke execute on function public.notify_new_message() from public, anon, authenticated;

create trigger messages_notify
after insert on public.messages
for each row when (new.kind = 'text')
execute function public.notify_new_message();

-- ---------------------------------------------------------------- Prendre la file (Edge Function)
-- Au-delà de 3 essais ou de 6 h, on abandonne : une notification en retard dérange plus qu'elle n'aide.
create or replace function public.claim_push_notifications(p_limit int default 50)
returns table (
  id uuid,
  type public.notification_type,
  payload jsonb,
  tokens text[]
)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  update public.notifications n set
    push_status = 'failed',
    push_error = case when n.push_attempts >= 3 then 'Trop d’essais.' else 'Trop ancien (plus de 6 h).' end,
    push_locked_until = null
  where n.push_status = 'pending'
    and (n.push_locked_until is null or n.push_locked_until < now())
    and (n.created_at < now() - interval '6 hours' or n.push_attempts >= 3);

  -- Compte qui n'est plus actif, ou plus aucun téléphone (déconnexion) : rien à envoyer.
  update public.notifications n set push_status = 'disabled', push_locked_until = null
  from public.profiles p
  where n.user_id = p.id and n.push_status = 'pending'
    and (p.status <> 'active'
      or not exists (select 1 from public.push_devices d where d.user_id = p.id));

  return query
  with picked as (
    select n.id from public.notifications n
    where n.push_status = 'pending'
      and (n.push_locked_until is null or n.push_locked_until < now())
    order by n.created_at
    limit greatest(1, least(coalesce(p_limit, 50), 200))
    for update skip locked
  ),
  claimed as (
    update public.notifications n set
      push_attempts = n.push_attempts + 1,
      push_locked_until = now() + interval '5 minutes'
    from picked
    where n.id = picked.id
    returning n.id, n.user_id, n.type, n.payload, n.created_at
  )
  select c.id, c.type, c.payload,
    array(select d.token from public.push_devices d where d.user_id = c.user_id order by d.last_seen_at desc)
  from claimed c
  order by c.created_at;
end;
$$;
revoke execute on function public.claim_push_notifications(int) from public, anon, authenticated;
grant execute on function public.claim_push_notifications(int) to service_role;

-- p_result : sent (remise à Expo), retry (erreur passagère) ou failed (erreur définitive).
-- p_dead_tokens : les téléphones qu'Expo ne connaît plus (app désinstallée) ; on les oublie.
create or replace function public.record_push_notification(
  p_id uuid,
  p_result text,
  p_error text default null,
  p_dead_tokens text[] default '{}'
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_result not in ('sent', 'retry', 'failed') then
    raise exception 'Résultat inconnu : %', p_result using hint = '400:invalid_result';
  end if;
  delete from public.push_devices where token = any (coalesce(p_dead_tokens, '{}'));
  update public.notifications n set
    push_status = case
      when p_result = 'retry' and n.push_attempts < 3 then 'pending'
      when p_result = 'sent' then 'sent'
      else 'failed'
    end::public.notification_push_status,
    push_sent_at = case when p_result = 'sent' then now() else n.push_sent_at end,
    push_error = case when p_result = 'sent' then null else left(p_error, 500) end,
    -- Réessai après 2 puis 4 minutes.
    push_locked_until = case
      when p_result = 'retry' then now() + make_interval(mins => 2 * n.push_attempts)
      else null
    end
  where n.id = p_id and n.push_status = 'pending';
end;
$$;
revoke execute on function public.record_push_notification(uuid, text, text, text[])
from public, anon, authenticated;
grant execute on function public.record_push_notification(uuid, text, text, text[]) to service_role;

-- ---------------------------------------------------------------- Appel chaque minute
-- Rien de nouveau à régler : même mot de passe que les e-mails, et la même adresse en changeant le nom
-- de la fonction (secrets `envoi_emails_url` et `envoi_emails_secret` du coffre-fort).
create or replace function public.request_push_sending()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  if not exists (
    select 1 from public.notifications
    where push_status = 'pending' and (push_locked_until is null or push_locked_until < now())
  ) then
    return null;
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'envoi_emails_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'envoi_emails_secret';
  if coalesce(v_url, '') not like '%/envoyer-emails' or coalesce(v_secret, '') = '' then
    return null;
  end if;
  return net.http_post(
    url := regexp_replace(v_url, 'envoyer-emails$', 'envoyer-push'),
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'authorization', 'Bearer ' || v_secret
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
end;
$$;
revoke execute on function public.request_push_sending() from public, anon, authenticated;

select cron.schedule('wenzee-envoyer-push', '* * * * *', 'select public.request_push_sending()');
