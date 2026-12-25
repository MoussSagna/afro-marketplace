-- Checklist d'un événement (onglet « Checklist », 25/12/2026, PR 1 : données et API).
--
-- - event_checklists : une ligne quand le client a commencé sa checklist (liste proposée ou vide).
-- - event_tasks : les tâches. `done` est le CHOIX du client ; NULL = non faite, ou cochée toute seule par un fait
--   (budget fixé, liste d'invités commencée, prestataire réservé). Les faits sont lus à chaque fois par
--   event_checklist(), jamais recopiés : une réservation annulée décoche donc la tâche.
-- - Les listes proposées et la règle « quel fait coche quelle tâche » sont dans le code :
--   packages/common/src/rules/eventChecklistTemplates.ts (template_key).
-- - Les tables se LISENT directement (RLS), elles s'ÉCRIVENT seulement par les fonctions ci-dessous, qui renvoient
--   la checklist à jour dans la forme de eventChecklistSchema. Droits et verrou : lock_my_event_budget()
--   (compte client, événement à moi), déjà utilisée par le budget.
-- Erreurs métier : hint = '<statut>:<code>'.

-- ---------------------------------------------------------------- Tables
create table public.event_checklists (
  event_id uuid primary key references public.events (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.event_tasks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.event_checklists (event_id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 120),
  due_on date,
  -- Le délai conseillé (« 3m », « 2w »), tant que le client n'a pas choisi sa date.
  due_offset text check (due_offset ~ '^[1-9][0-9]?[mw]$'),
  template_key text check (template_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(template_key) <= 40),
  assignee text check (char_length(btrim(assignee)) between 1 and 60),
  done boolean,
  position int not null
);
create index event_tasks_event_idx on public.event_tasks (event_id, position);

-- ---------------------------------------------------------------- Droits : lecture par l'organisateur
alter table public.event_checklists enable row level security;
alter table public.event_tasks enable row level security;
revoke all on public.event_checklists, public.event_tasks from anon, authenticated;
grant select on public.event_checklists, public.event_tasks to authenticated;

create policy "Lire les checklists de ses événements" on public.event_checklists
for select to authenticated using (public.is_my_event(event_id));
create policy "Lire les tâches de ses événements" on public.event_tasks
for select to authenticated using (public.is_my_event(event_id));

-- ---------------------------------------------------------------- Lecture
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
    'facts', jsonb_build_object(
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
    )
  );
end;
$$;

-- ---------------------------------------------------------------- Écriture
-- Ajoute des tâches à la suite des autres, dans l'ordre reçu (interne ; l'événement est déjà verrouillé).
create or replace function public.insert_event_tasks(p_event_id uuid, p_tasks jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_last int;
begin
  if (
    select count(*) from public.event_tasks where event_id = p_event_id
  ) + jsonb_array_length(p_tasks) > 100 then
    raise exception '100 tâches maximum par événement.' using hint = '422:too_many_tasks';
  end if;
  select coalesce(max(position), 0) into v_last from public.event_tasks where event_id = p_event_id;
  insert into public.event_tasks
    (event_id, label, due_on, due_offset, template_key, assignee, position)
  select p_event_id, btrim(x.label), x.due_on, x.due_offset, x.template_key, btrim(x.assignee),
    v_last + t.position::int
  from jsonb_array_elements(p_tasks) with ordinality as t (task, position)
  cross join lateral jsonb_to_record(t.task)
    as x (label text, due_on date, due_offset text, template_key text, assignee text);
end;
$$;

create or replace function public.start_event_checklist(p_event_id uuid, p_tasks jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  insert into public.event_checklists (event_id) values (p_event_id) on conflict do nothing;
  if not found then
    raise exception 'Ta checklist est déjà commencée.' using hint = '409:checklist_already_started';
  end if;
  perform public.insert_event_tasks(p_event_id, p_tasks);
  return public.event_checklist(p_event_id);
end;
$$;

create or replace function public.add_event_task(p_event_id uuid, p_task jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  insert into public.event_checklists (event_id) values (p_event_id) on conflict do nothing;
  perform public.insert_event_tasks(p_event_id, jsonb_build_array(p_task));
  return public.event_checklist(p_event_id);
end;
$$;

-- Remplace tout, sauf la case à cocher.
create or replace function public.update_event_task(p_event_id uuid, p_task_id uuid, p_task jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  update public.event_tasks t
  set label = btrim(x.label), due_on = x.due_on, due_offset = x.due_offset,
      template_key = x.template_key, assignee = btrim(x.assignee)
  from jsonb_to_record(p_task)
    as x (label text, due_on date, due_offset text, template_key text, assignee text)
  where t.id = p_task_id and t.event_id = p_event_id;
  if not found then
    raise exception 'Tâche introuvable.' using hint = '404:task_not_found';
  end if;
  return public.event_checklist(p_event_id);
end;
$$;

create or replace function public.set_event_task_done(p_event_id uuid, p_task_id uuid, p_done boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  update public.event_tasks set done = p_done where id = p_task_id and event_id = p_event_id;
  if not found then
    raise exception 'Tâche introuvable.' using hint = '404:task_not_found';
  end if;
  return public.event_checklist(p_event_id);
end;
$$;

create or replace function public.delete_event_task(p_event_id uuid, p_task_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  delete from public.event_tasks where id = p_task_id and event_id = p_event_id;
  if not found then
    raise exception 'Tâche introuvable.' using hint = '404:task_not_found';
  end if;
  return public.event_checklist(p_event_id);
end;
$$;

-- ---------------------------------------------------------------- Suppression du compte (RGPD)
-- Le compte est anonymisé (la ligne reste) : comme pour les invités et le budget, on efface nous-mêmes.
create or replace function public.forget_deleted_user_checklists()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.event_checklists where event_id in (
    select id from public.events where client_id = new.id
  );
  return new;
end;
$$;

create trigger forget_deleted_user_checklists
after update of status on public.profiles
for each row when (new.status = 'deleted' and old.status <> 'deleted')
execute function public.forget_deleted_user_checklists();

-- ---------------------------------------------------------------- Qui peut appeler quoi
revoke execute on function
  public.insert_event_tasks(uuid, jsonb),
  public.forget_deleted_user_checklists()
from public, anon, authenticated;

revoke execute on function
  public.event_checklist(uuid),
  public.start_event_checklist(uuid, jsonb),
  public.add_event_task(uuid, jsonb),
  public.update_event_task(uuid, uuid, jsonb),
  public.set_event_task_done(uuid, uuid, boolean),
  public.delete_event_task(uuid, uuid)
from public, anon;

grant execute on function
  public.event_checklist(uuid),
  public.start_event_checklist(uuid, jsonb),
  public.add_event_task(uuid, jsonb),
  public.update_event_task(uuid, uuid, jsonb),
  public.set_event_task_done(uuid, uuid, boolean),
  public.delete_event_task(uuid, uuid)
to authenticated;
