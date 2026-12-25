-- Checklist d'un événement, PR 4 (25/12/2026) : l'e-mail du lundi matin.
--
-- Chaque lundi à 8 h (heure de Paris), un seul e-mail par client avec ce qui est à faire pour tous ses événements à
-- venir : en retard, dès que possible, ou dans les 7 jours (`urgent` de summarizeEventChecklist, @afro/common). Rien à
-- faire : pas d'e-mail. L'interrupteur est `notification_prefs.checklist.email` (absent = allumé).
-- L'envoi suit le chemin habituel : une ligne dans `notifications`, prise par l'Edge Function `envoyer-emails`.

-- La valeur ne peut pas servir dans la transaction qui l'ajoute : plus bas, elle n'apparaît que dans des fonctions
-- plpgsql (lues à l'exécution) ou comparée en texte.
alter type public.notification_type add value if not exists 'weekly_tasks';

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
    when 'weekly_tasks' then 'checklist'
    else 'bookings'
  end;
$$;

-- ---------------------------------------------------------------- Les faits d'une checklist
-- Sortis de event_checklist() pour servir aussi au rappel. Interne : ne vérifie pas à qui est l'événement.
create or replace function public.event_checklist_facts(p_event_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'budgetSet', (select budget_amount is not null from public.events where id = p_event_id),
    'guestListStarted', exists (select 1 from public.event_guests where event_id = p_event_id),
    'booked', coalesce((
      select jsonb_agg(jsonb_build_object(
        'providerName', p.display_name,
        'categorySlugs', coalesce((
          select jsonb_agg(c.slug order by c.slug collate "C")
          from public.categories c where c.id = any (p.category_ids)
        ), '[]'::jsonb)
      ) order by b.created_at, b.id)
      from public.event_providers l
      join public.bookings b on b.quote_request_id = l.quote_request_id and b.status <> 'cancelled'
      join public.provider_profiles p on p.id = b.provider_id
      where l.event_id = p_event_id
    ), '[]'::jsonb)
  );
$$;

create or replace function public.event_checklist(p_event_id uuid)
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
    'started', exists (select 1 from public.event_checklists where event_id = p_event_id),
    'tasks', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'id', id, 'label', label, 'dueOn', due_on, 'offset', due_offset,
        'templateKey', template_key, 'assignee', assignee, 'done', done
      )) order by position, id)
      from public.event_tasks where event_id = p_event_id
    ), '[]'::jsonb),
    'facts', public.event_checklist_facts(p_event_id)
  );
end;
$$;

-- ---------------------------------------------------------------- Cochée toute seule ?
-- Copie de `auto` dans CHECKLIST_TASKS (eventChecklistTemplates.ts) : la base n'a pas accès au code. Un test les compare
-- (packages/edge-functions/src/weekly.supabase.test.ts).
create or replace function public.event_task_auto_done(p_template_key text, p_facts jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case p_template_key
    when 'budget' then (p_facts ->> 'budgetSet')::boolean
    when 'guest-list' then (p_facts ->> 'guestListStarted')::boolean
    else exists (
      select 1
      from jsonb_array_elements(p_facts -> 'booked') as b (provider)
      where b.provider -> 'categorySlugs' ?| case p_template_key
        when 'venue' then array['salles-de-reception']
        when 'photographer' then array['photographes']
        when 'caterer' then array['traiteurs', 'food-trucks']
        when 'music' then array['dj', 'musique-live']
        when 'decoration' then array['decorateurs']
        when 'beauty' then array['coiffure', 'maquillage']
        when 'cake' then array['patisserie']
        when 'henna-artist' then array['henne']
        else '{}'::text[]
      end
    )
  end;
$$;

-- ---------------------------------------------------------------- Le rappel
-- Ne fait rien en dehors du lundi entre 8 h et 9 h à Paris, et jamais deux fois la même semaine. `p_now` : pour les tests.
-- Renvoie le nombre d'e-mails mis dans la file.
create or replace function public.queue_weekly_task_emails(p_now timestamptz default now())
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local timestamp := p_now at time zone 'Europe/Paris';
  v_today date := v_local::date;
  v_count int;
begin
  if extract(isodow from v_local) <> 1 or extract(hour from v_local) <> 8 then
    return 0;
  end if;
  with recipients as (
    select p.id from public.profiles p
    where p.status = 'active'
      and coalesce((p.notification_prefs
        -> public.notification_prefs_group('weekly_tasks') ->> 'email')::boolean, true)
      and not exists (
        select 1 from public.notifications n
        where n.user_id = p.id and n.type = 'weekly_tasks'
          and n.created_at >= v_today::timestamp at time zone 'Europe/Paris'
      )
  ),
  upcoming as materialized (
    select e.id, e.client_id, e.name, e.type, e.date, public.event_checklist_facts(e.id) as facts
    from public.events e
    join public.event_checklists c on c.event_id = e.id
    join recipients r on r.id = e.client_id
    where e.deleted_at is null and e.date >= v_today
  ),
  -- Même tri que l'onglet : en retard, dès que possible, puis par date.
  todo as (
    select e.id, e.client_id, e.name, e.type, e.date, jsonb_agg(
      jsonb_strip_nulls(jsonb_build_object('label', t.label, 'dueOn', t.due_on))
      order by case when t.due_on < v_today then 0 when t.due_on is null then 1 else 2 end,
        t.due_on, t.position, t.id
    ) as tasks
    from upcoming e
    join public.event_tasks t on t.event_id = e.id
    where not coalesce(t.done, public.event_task_auto_done(t.template_key, e.facts))
      and (t.due_on <= v_today + 7 or (t.due_on is null and t.due_offset is not null))
    group by e.id, e.client_id, e.name, e.type, e.date
  )
  insert into public.notifications (user_id, type, payload, email_status, created_at)
  select client_id, 'weekly_tasks', jsonb_build_object(
    'day', v_today,
    'events', jsonb_agg(jsonb_build_object(
      'eventId', id, 'eventName', name, 'eventType', type, 'eventDate', date, 'tasks', tasks
    ) order by date, id)
  ), 'pending', p_now
  from todo
  group by client_id;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function
  public.event_checklist_facts(uuid),
  public.event_task_auto_done(text, jsonb),
  public.queue_weekly_task_emails(timestamptz)
from public, anon, authenticated;
grant execute on function
  public.event_task_auto_done(text, jsonb),
  public.queue_weekly_task_emails(timestamptz)
to service_role;

-- pg_cron compte en UTC : 8 h à Paris, c'est 7 h UTC en hiver et 6 h en été. On passe aux deux, la fonction choisit.
select cron.schedule('wenzee-rappel-lundi', '0 6,7 * * 1', 'select public.queue_weekly_task_emails()');
