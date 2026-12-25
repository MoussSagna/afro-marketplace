-- « Publier un besoin », PR 4 (25/12/2026) : le lien avec la demande de devis, « Pourvu » et les e-mails.
--
-- 1. Le client demande un devis à un prestataire qui s'est proposé : la demande est notée sur sa proposition
--    (event_proposals.quote_request_id). Le prestataire voit « Vient de ta proposition ».
-- 2. Le client accepte ce devis : le besoin passe en « Pourvu » (filled), tout seul.
-- 3. Trois notifications, par e-mail seulement (l'app n'a pas encore ces écrans) :
--      new_need     → les prestataires concernés : un nouveau besoin (5 par jour au plus et par personne)
--      new_proposal → le client                  : un prestataire se propose
--      need_filled  → les autres prestataires qui s'étaient proposés : le besoin est pourvu

-- Les nouvelles valeurs ne peuvent pas servir dans la transaction qui les ajoute : plus bas, elles
-- n'apparaissent que dans des fonctions plpgsql (lues à l'exécution) ou comparées en texte.
alter type public.event_need_status add value if not exists 'filled';
alter type public.notification_type add value if not exists 'new_need';
alter type public.notification_type add value if not exists 'new_proposal';
alter type public.notification_type add value if not exists 'need_filled';

-- ---------------------------------------------------------------- La demande de devis née d'une proposition
alter table public.event_proposals
  add column quote_request_id uuid references public.quote_requests (id) on delete set null;
create index event_proposals_quote_request_idx on public.event_proposals (quote_request_id)
where quote_request_id is not null;

-- Toute demande envoyée depuis l'événement passe par event_providers (une par une, ou en groupe).
create or replace function public.link_event_proposal_to_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.event_proposals x set quote_request_id = new.quote_request_id
  from public.event_needs n
  where n.id = x.need_id and n.event_id = new.event_id and n.status <> 'filled'
    and x.provider_id = new.provider_id and x.status = 'sent';
  return null;
end;
$$;

create trigger event_providers_link_proposal
after insert or update of quote_request_id on public.event_providers
for each row when (new.quote_request_id is not null)
execute function public.link_event_proposal_to_request();

-- ---------------------------------------------------------------- « Pourvu »
-- Un besoin pourvu ne bouge plus, comme un besoin fermé.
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
  -- « Pourvu » vient d'un devis accepté (fill_event_need) : le client ne peut pas l'écrire lui-même.
  if tg_op = 'UPDATE' and new.status = 'filled' and old.status <> 'filled' and not exists (
    select 1 from public.event_proposals x join public.bookings b on b.quote_request_id = x.quote_request_id
    where x.need_id = new.id
  ) then
    raise exception 'Ce besoin n’est pas encore pourvu.' using hint = '409:need_not_filled';
  end if;
  if tg_op = 'UPDATE' and old.status <> 'open'
    and not (old.status = 'closed' and new.status = 'filled') then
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

-- filledNeedId : devis accepté → le besoin est pourvu. Si le prestataire s'était proposé pour plusieurs besoins
-- de l'événement, on ne devine pas lequel : le client ferme lui-même.
create or replace function public.fill_event_need()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_need_ids uuid[];
begin
  select array_agg(x.need_id) into v_need_ids from public.event_proposals x
  where x.quote_request_id = new.quote_request_id;
  if cardinality(v_need_ids) = 1 then
    update public.event_needs set status = 'filled' where id = v_need_ids[1] and status <> 'filled';
  end if;
  return null;
end;
$$;

create trigger bookings_fill_event_need
after insert on public.bookings
for each row execute function public.fill_event_need();

-- Ce que voit le prestataire : en plus, « pourvu » ou non.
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
    'is_filled', p_need.status::text = 'filled',
    'my_proposal', (
      select to_jsonb(x) from public.event_proposals x
      where x.need_id = p_need.id and x.provider_id = p_provider.id and x.status <> 'withdrawn'
    ),
    'created_at', p_need.created_at
  )
  from public.events e join public.profiles c on c.id = e.client_id
  where e.id = p_need.event_id;
$$;

-- ---------------------------------------------------------------- Notifications
-- Les trois nouvelles suivent l'interrupteur « Demandes et devis ».
create or replace function public.notification_prefs_group(p_type public.notification_type)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_type::text
    when 'new_request' then 'quotes'
    when 'new_quote' then 'quotes'
    when 'new_need' then 'quotes'
    when 'new_proposal' then 'quotes'
    when 'need_filled' then 'quotes'
    when 'new_message' then 'messages'
    else 'bookings'
  end;
$$;

-- Comme avant (20261224200000_envoi_push.sql), sans téléphone pour les trois nouvelles.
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

  -- L'app n'a pas encore les écrans des besoins : pas de notification sur le téléphone.
  if p_type in ('new_need', 'new_proposal', 'need_filled') then
    v_wants_push := false;
  end if;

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

-- Nouveau besoin → les prestataires concernés et libres ce jour-là (la même liste que « Pour moi »).
-- 5 par personne sur 24 h au plus : au-delà, il les verra dans « Opportunités ».
create or replace function public.notify_new_event_need()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_payload jsonb;
  v_user_id uuid;
begin
  if not public.is_event_need_open(new) or not public.is_event_need_alive(new) then
    return null;
  end if;
  select * into v_event from public.events where id = new.event_id;
  -- Ni titre ni texte du client : un inconnu ne doit pas pouvoir écrire dans l'e-mail de tout le monde.
  v_payload := jsonb_build_object(
    'needId', new.id,
    'categoryName', (select name from public.categories where id = new.category_id),
    'eventType', v_event.type,
    'eventDate', v_event.date,
    'eventCity', v_event.city,
    'closesOn', new.closes_on
  );
  for v_user_id in
    select p.user_id from public.provider_profiles p
    where p.status = 'published' and new.category_id = any (p.category_ids)
      and public.can_see_event_need(p, new)
      and public.is_provider_available(p.id, v_event.date)
      and (
        select count(*) from public.notifications n
        where n.user_id = p.user_id and n.type = 'new_need' and n.created_at > now() - interval '24 hours'
      ) < 5
  loop
    perform public.queue_notification(v_user_id, 'new_need', v_payload);
  end loop;
  return null;
end;
$$;

create trigger event_needs_notify
after insert on public.event_needs
for each row execute function public.notify_new_event_need();

-- Nouvelle proposition → le client. Au premier envoi seulement : la retirer puis la renvoyer ne prévient pas deux fois.
create or replace function public.notify_new_event_proposal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_need public.event_needs;
  v_event public.events;
begin
  select * into v_need from public.event_needs where id = new.need_id;
  select * into v_event from public.events where id = v_need.event_id;
  perform public.queue_notification(
    v_event.client_id,
    'new_proposal',
    jsonb_build_object(
      'eventId', v_event.id,
      'needId', v_need.id,
      'needTitle', v_need.title,
      'providerName', (select display_name from public.provider_profiles where id = new.provider_id),
      'priceFrom', new.price_from
    )
  );
  return null;
end;
$$;

create trigger event_proposals_notify
after insert on public.event_proposals
for each row execute function public.notify_new_event_proposal();

-- Besoin pourvu → les prestataires encore en attente, sauf celui qui a été choisi.
create or replace function public.notify_event_need_filled()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  if new.status <> 'filled' or old.status = 'filled' then
    return null;
  end if;
  for v_user_id in
    select p.user_id
    from public.event_proposals x join public.provider_profiles p on p.id = x.provider_id
    where x.need_id = new.id and x.status = 'sent'
      and not exists (select 1 from public.bookings b where b.quote_request_id = x.quote_request_id)
  loop
    perform public.queue_notification(
      v_user_id, 'need_filled', jsonb_build_object('needId', new.id, 'needTitle', new.title)
    );
  end loop;
  return null;
end;
$$;

create trigger event_needs_notify_filled
after update of status on public.event_needs
for each row execute function public.notify_event_need_filled();

-- ---------------------------------------------------------------- Droits d'exécution
revoke execute on function
  public.link_event_proposal_to_request(),
  public.fill_event_need(),
  public.notify_new_event_need(),
  public.notify_new_event_proposal(),
  public.notify_event_need_filled()
from public, anon, authenticated;
