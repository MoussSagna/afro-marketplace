-- Budget détaillé d'un événement (onglet « Budget », 25/12/2026, PR 1 : données et API).
--
-- - Trois tables privées à l'organisateur : les postes (montant prévu), les dépenses AJOUTÉES À LA MAIN
--   et les paiements NOTÉS par le client (Wenzee n'encaisse rien).
-- - Une réservation n'est jamais recopiée en dépense : event_finances() la lit directement. Annulée, elle
--   sort toute seule de l'engagé ; les paiements notés dessus restent, jusqu'au remboursement.
-- - Les tables se LISENT directement (RLS), elles s'ÉCRIVENT seulement par les fonctions ci-dessous : chacune
--   verrouille l'événement (deux paiements simultanés ne dépassent pas le reste à payer), vérifie les
--   règles, puis renvoie le budget à jour dans la forme de eventFinancesSchema.
-- - Les totaux (engagé, reste, à payer) ne sont pas calculés ici : rules/eventFinances.ts.
-- Erreurs métier : hint = '<statut>:<code>'.

create type public.event_payment_method as enum ('transfer', 'card', 'cash', 'other');

-- ---------------------------------------------------------------- Tables
-- Un poste : une famille du catalogue (group_id), un poste du client (label), ou « Autre » (aucun des deux).
create table public.event_budget_posts (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  group_id uuid references public.categories (id) on delete cascade,
  label text check (label is null or char_length(btrim(label)) between 1 and 60),
  planned_amount int check (planned_amount is null or planned_amount between 0 and 10000000),
  position int not null default 0,
  check (group_id is null or label is null)
);
create index event_budget_posts_event_idx on public.event_budget_posts (event_id, position);
create index event_budget_posts_group_idx on public.event_budget_posts (group_id);

-- Sans group_id ni post_id : poste « Autre ». Un poste retiré renvoie ses dépenses dans « Autre ».
create table public.event_expenses (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 80),
  amount int not null check (amount between 1 and 10000000),
  group_id uuid references public.categories (id) on delete set null,
  post_id uuid references public.event_budget_posts (id) on delete set null,
  due_on date,
  -- clock_timestamp : l'ordre d'ajout reste bon, même dans une seule transaction.
  created_at timestamptz not null default clock_timestamp(),
  check (group_id is null or post_id is null)
);
create index event_expenses_event_idx on public.event_expenses (event_id, created_at);
create index event_expenses_group_idx on public.event_expenses (group_id);
create index event_expenses_post_idx on public.event_expenses (post_id);

create table public.event_payments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  expense_id uuid references public.event_expenses (id) on delete cascade,
  booking_id uuid references public.bookings (id) on delete cascade,
  amount int not null check (amount between 1 and 10000000),
  paid_on date not null,
  method public.event_payment_method,
  created_at timestamptz not null default clock_timestamp(),
  check (num_nonnulls(expense_id, booking_id) = 1)
);
create index event_payments_event_idx on public.event_payments (event_id);
create index event_payments_expense_idx on public.event_payments (expense_id);
create index event_payments_booking_idx on public.event_payments (booking_id);

-- ---------------------------------------------------------------- Droits : lecture par l'organisateur
alter table public.event_budget_posts enable row level security;
alter table public.event_expenses enable row level security;
alter table public.event_payments enable row level security;
revoke all on public.event_budget_posts, public.event_expenses, public.event_payments
  from anon, authenticated;
grant select on public.event_budget_posts, public.event_expenses, public.event_payments
  to authenticated;

create policy "Lire les postes de ses événements" on public.event_budget_posts
for select to authenticated using (public.is_my_event(event_id));
create policy "Lire les dépenses de ses événements" on public.event_expenses
for select to authenticated using (public.is_my_event(event_id));
create policy "Lire les paiements de ses événements" on public.event_payments
for select to authenticated using (public.is_my_event(event_id));

-- ---------------------------------------------------------------- Lecture
-- Les paiements d'une dépense ou d'une réservation, du plus ancien au plus récent (interne).
create or replace function public.event_payments_json(p_expense_id uuid, p_booking_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'id', id, 'amount', amount, 'paidOn', paid_on, 'method', method
  )) order by paid_on, created_at), '[]'::jsonb)
  from public.event_payments
  where expense_id = p_expense_id or booking_id = p_booking_id;
$$;

create or replace function public.event_finances(p_event_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_my_event(p_event_id) then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
  return jsonb_build_object(
    'posts', coalesce((
      select jsonb_agg(
        jsonb_strip_nulls(jsonb_build_object('id', id, 'groupId', group_id, 'label', label))
          || jsonb_build_object('plannedAmount', planned_amount)
        order by position, id
      )
      from public.event_budget_posts where event_id = p_event_id
    ), '[]'::jsonb),
    'expenses', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', id, 'label', label, 'amount', amount, 'groupId', group_id, 'postId', post_id,
        'dueOn', due_on, 'payments', public.event_payments_json(id, null)
      )) order by created_at, id)
      from public.event_expenses where event_id = p_event_id
    ), '[]'::jsonb),
    'bookings', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', b.id, 'quoteRequestId', b.quote_request_id, 'providerId', b.provider_id,
        'providerName', p.display_name, 'providerCategoryIds', p.category_ids, 'status', b.status,
        'eventDate', b.event_date, 'totalAmount', b.total_amount,
        'depositAmount', b.deposit_amount, 'payments', public.event_payments_json(null, b.id)
      ) order by b.created_at, b.id)
      from public.event_providers l
      join public.bookings b on b.quote_request_id = l.quote_request_id
      join public.provider_profiles p on p.id = b.provider_id
      where l.event_id = p_event_id
    ), '[]'::jsonb)
  );
end;
$$;

-- ---------------------------------------------------------------- Règles communes (internes)
-- Avant toute écriture : compte client, événement à moi. Verrouille l'événement jusqu'à la fin.
create or replace function public.lock_my_event_budget(p_event_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.account_type_of((select auth.uid())) is distinct from 'client' then
    raise exception 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.'
      using hint = '403:client_account_only';
  end if;
  perform 1 from public.events
  where id = p_event_id and client_id = (select auth.uid()) and deleted_at is null
  for update;
  if not found then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
end;
$$;

-- Le poste d'une dépense : une famille du catalogue, ou un poste créé dans CET événement.
create or replace function public.check_event_expense_post(
  p_event_id uuid, p_group_id uuid, p_post_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (p_group_id is not null and not exists (
    select 1 from public.categories where id = p_group_id and parent_id is null
  )) or (p_post_id is not null and not exists (
    select 1 from public.event_budget_posts
    where id = p_post_id and event_id = p_event_id and label is not null
  )) then
    raise exception 'Poste introuvable.' using hint = '404:budget_post_not_found';
  end if;
end;
$$;

-- canRecordPayment : pas plus que le reste, pas dans le futur (« demain » en UTC est déjà aujourd'hui à Paris).
create or replace function public.check_event_payment(
  p_amount int, p_paid_on date, p_remaining bigint
)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_amount > p_remaining then
    raise exception 'Ce paiement dépasse ce qui reste à payer.' using hint = '422:payment_too_high';
  end if;
  if p_paid_on > current_date + 1 then
    raise exception 'La date du paiement ne peut pas être dans le futur.'
      using hint = '422:payment_in_future';
  end if;
end;
$$;

-- ---------------------------------------------------------------- Postes
-- La liste COMPLÈTE des postes. Un poste du client garde son id : ses dépenses y restent rangées.
create or replace function public.save_event_budget_posts(p_event_id uuid, p_posts jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kept uuid[];
begin
  perform public.lock_my_event_budget(p_event_id);
  if jsonb_typeof(p_posts) is distinct from 'array' or jsonb_array_length(p_posts) > 30 or exists (
    select 1 from jsonb_to_recordset(p_posts) as x (group_id uuid, label text)
    group by x.group_id, lower(btrim(x.label)) having count(*) > 1
  ) then
    raise exception 'Ce poste est déjà dans la liste' using hint = '400:invalid_input';
  end if;

  select coalesce(array_agg(x.id), '{}') into v_kept
  from jsonb_to_recordset(p_posts) as x (id uuid, label text)
  where x.id is not null and x.label is not null;
  if (
    select count(*) from public.event_budget_posts
    where event_id = p_event_id and label is not null and id = any (v_kept)
  ) <> cardinality(v_kept) or exists (
    select 1 from jsonb_to_recordset(p_posts) as x (group_id uuid)
    where x.group_id is not null
      and not exists (select 1 from public.categories c where c.id = x.group_id and c.parent_id is null)
  ) then
    raise exception 'Poste introuvable.' using hint = '404:budget_post_not_found';
  end if;

  delete from public.event_budget_posts where event_id = p_event_id and id <> all (v_kept);
  insert into public.event_budget_posts (id, event_id, group_id, label, planned_amount, position)
  select
    case when x.label is not null and x.id is not null then x.id else gen_random_uuid() end,
    p_event_id, x.group_id, btrim(x.label), x.planned_amount, t.position::int
  from jsonb_array_elements(p_posts) with ordinality as t (post, position)
  cross join lateral jsonb_to_record(t.post)
    as x (id uuid, group_id uuid, label text, planned_amount int)
  on conflict (id) do update
  set label = excluded.label,
      planned_amount = excluded.planned_amount,
      position = excluded.position;
  return public.event_finances(p_event_id);
end;
$$;

-- ---------------------------------------------------------------- Dépenses ajoutées à la main
-- Avec ce qui est déjà payé (facultatif) : la dépense et son paiement, tout ou rien.
create or replace function public.add_event_expense(
  p_event_id uuid, p_label text, p_amount int, p_group_id uuid, p_post_id uuid, p_due_on date,
  p_paid_amount int, p_paid_on date
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expense_id uuid;
begin
  perform public.lock_my_event_budget(p_event_id);
  perform public.check_event_expense_post(p_event_id, p_group_id, p_post_id);
  if (select count(*) from public.event_expenses where event_id = p_event_id) >= 200 then
    raise exception '200 dépenses maximum par événement.' using hint = '422:too_many_expenses';
  end if;
  insert into public.event_expenses (event_id, label, amount, group_id, post_id, due_on)
  values (p_event_id, btrim(p_label), p_amount, p_group_id, p_post_id, p_due_on)
  returning id into v_expense_id;
  if p_paid_amount is not null then
    perform public.check_event_payment(p_paid_amount, p_paid_on, p_amount);
    insert into public.event_payments (event_id, expense_id, amount, paid_on)
    values (p_event_id, v_expense_id, p_paid_amount, p_paid_on);
  end if;
  return public.event_finances(p_event_id);
end;
$$;

create or replace function public.update_event_expense(
  p_event_id uuid, p_expense_id uuid, p_label text, p_amount int, p_group_id uuid, p_post_id uuid,
  p_due_on date
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  if not exists (
    select 1 from public.event_expenses where id = p_expense_id and event_id = p_event_id
  ) then
    raise exception 'Dépense introuvable.' using hint = '404:expense_not_found';
  end if;
  perform public.check_event_expense_post(p_event_id, p_group_id, p_post_id);
  if p_amount < (select sum(amount) from public.event_payments where expense_id = p_expense_id) then
    raise exception 'Tu as déjà noté des paiements plus élevés que ce montant.'
      using hint = '422:amount_below_paid';
  end if;
  update public.event_expenses
  set label = btrim(p_label), amount = p_amount, group_id = p_group_id, post_id = p_post_id,
      due_on = p_due_on
  where id = p_expense_id;
  return public.event_finances(p_event_id);
end;
$$;

create or replace function public.delete_event_expense(p_event_id uuid, p_expense_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  delete from public.event_expenses where id = p_expense_id and event_id = p_event_id;
  if not found then
    raise exception 'Dépense introuvable.' using hint = '404:expense_not_found';
  end if;
  return public.event_finances(p_event_id);
end;
$$;

-- ---------------------------------------------------------------- Paiements notés
create or replace function public.add_event_payment(
  p_event_id uuid, p_expense_id uuid, p_booking_id uuid, p_amount int, p_paid_on date,
  p_method public.event_payment_method
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_total int;
begin
  perform public.lock_my_event_budget(p_event_id);
  if p_expense_id is not null then
    select amount into v_total from public.event_expenses
    where id = p_expense_id and event_id = p_event_id;
    if not found then
      raise exception 'Dépense introuvable.' using hint = '404:expense_not_found';
    end if;
  else
    select b.total_amount into v_total
    from public.event_providers l
    join public.bookings b on b.quote_request_id = l.quote_request_id
    where l.event_id = p_event_id and b.id = p_booking_id and b.status <> 'cancelled';
    if not found then
      raise exception 'Réservation introuvable.' using hint = '404:booking_not_found';
    end if;
  end if;
  perform public.check_event_payment(p_amount, p_paid_on, v_total - (
    select coalesce(sum(amount), 0) from public.event_payments
    where expense_id = p_expense_id or booking_id = p_booking_id
  ));
  if (select count(*) from public.event_payments where event_id = p_event_id) >= 500 then
    raise exception '500 paiements maximum par événement.' using hint = '422:too_many_payments';
  end if;
  insert into public.event_payments (event_id, expense_id, booking_id, amount, paid_on, method)
  values (p_event_id, p_expense_id, p_booking_id, p_amount, p_paid_on, p_method);
  return public.event_finances(p_event_id);
end;
$$;

create or replace function public.delete_event_payment(p_event_id uuid, p_payment_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  delete from public.event_payments where id = p_payment_id and event_id = p_event_id;
  if not found then
    raise exception 'Paiement introuvable.' using hint = '404:payment_not_found';
  end if;
  return public.event_finances(p_event_id);
end;
$$;

-- ---------------------------------------------------------------- Suppression du compte (RGPD)
-- Le compte est anonymisé (la ligne reste) : comme pour les invités, on efface nous-mêmes.
create or replace function public.forget_deleted_user_budgets()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.event_payments where event_id in (
    select id from public.events where client_id = new.id
  );
  delete from public.event_expenses where event_id in (
    select id from public.events where client_id = new.id
  );
  delete from public.event_budget_posts where event_id in (
    select id from public.events where client_id = new.id
  );
  return new;
end;
$$;

create trigger forget_deleted_user_budgets
after update of status on public.profiles
for each row when (new.status = 'deleted' and old.status <> 'deleted')
execute function public.forget_deleted_user_budgets();

-- ---------------------------------------------------------------- « Mes événements »
-- La vue my_events porte aussi la somme des dépenses ajoutées à la main (elles sont engagées), et le devis
-- d'une réservation ANNULÉE n'est plus renvoyé : resté « accepté », il comptait encore dans l'engagé.
create or replace view public.my_events as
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
      ),
      'latest_quote', (
        select jsonb_build_object('total_amount', q.total_amount, 'status', q.status)
        from public.quotes q
        where q.quote_request_id = l.quote_request_id
          and not exists (
            select 1 from public.bookings b
            where b.quote_request_id = l.quote_request_id and b.status = 'cancelled'
          )
        order by q.version desc
        limit 1
      )
    ) order by l.created_at, l.id)
    from public.event_providers l
    join public.provider_profiles p on p.id = l.provider_id
    left join public.quote_requests r on r.id = l.quote_request_id
    where l.event_id = e.id
  ), '[]'::jsonb) as providers,
  (
    select coalesce(sum(x.amount), 0) from public.event_expenses x where x.event_id = e.id
  ) as manual_expenses
from public.events e
where e.client_id = (select auth.uid());

-- ---------------------------------------------------------------- Qui peut appeler quoi
revoke execute on function
  public.event_payments_json(uuid, uuid),
  public.lock_my_event_budget(uuid),
  public.check_event_expense_post(uuid, uuid, uuid),
  public.check_event_payment(int, date, bigint),
  public.forget_deleted_user_budgets()
from public, anon, authenticated;

revoke execute on function
  public.event_finances(uuid),
  public.save_event_budget_posts(uuid, jsonb),
  public.add_event_expense(uuid, text, int, uuid, uuid, date, int, date),
  public.update_event_expense(uuid, uuid, text, int, uuid, uuid, date),
  public.delete_event_expense(uuid, uuid),
  public.add_event_payment(uuid, uuid, uuid, int, date, public.event_payment_method),
  public.delete_event_payment(uuid, uuid)
from public, anon;

grant execute on function
  public.event_finances(uuid),
  public.save_event_budget_posts(uuid, jsonb),
  public.add_event_expense(uuid, text, int, uuid, uuid, date, int, date),
  public.update_event_expense(uuid, uuid, text, int, uuid, uuid, date),
  public.delete_event_expense(uuid, uuid),
  public.add_event_payment(uuid, uuid, uuid, int, date, public.event_payment_method),
  public.delete_event_payment(uuid, uuid)
to authenticated;
