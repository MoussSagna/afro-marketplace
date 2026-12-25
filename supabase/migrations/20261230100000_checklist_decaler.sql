-- Checklist d'un événement, PR 3 (25/12/2026) : décaler les tâches quand la date de l'événement change.
-- Les nouvelles dates sont calculées par planTaskShift() (@afro/common). Ici : on n'écrit que sur les tâches qui
-- suivent la date de l'événement (due_offset) ; une date choisie par le client ne bouge jamais. Une tâche retirée
-- entre-temps est ignorée.
create or replace function public.move_event_tasks(p_event_id uuid, p_moves jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_my_event_budget(p_event_id);
  update public.event_tasks t
  set due_on = x.due_on
  from jsonb_to_recordset(p_moves) as x (id uuid, due_on date)
  where t.id = x.id and t.event_id = p_event_id and t.due_offset is not null;
  return public.event_checklist(p_event_id);
end;
$$;

revoke execute on function public.move_event_tasks(uuid, jsonb) from public, anon;
grant execute on function public.move_event_tasks(uuid, jsonb) to authenticated;
