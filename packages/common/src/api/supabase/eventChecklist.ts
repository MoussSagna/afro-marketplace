import type { SupabaseClient } from '@supabase/supabase-js';
import {
  eventChecklistSchema,
  eventTaskInputSchema,
  moveEventTasksInputSchema,
  setEventTaskDoneInputSchema,
  startEventChecklistInputSchema,
} from '../../schemas';
import type { EventTaskInput } from '../../types';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';

type EventChecklistApi = Pick<
  ApiClient,
  | 'getEventChecklist'
  | 'startEventChecklist'
  | 'addEventTask'
  | 'updateEventTask'
  | 'setEventTaskDone'
  | 'moveEventTasks'
  | 'deleteEventTask'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Un identifiant mal formé n'existe pas : 404, comme le faux serveur (la base répondrait 500). */
function requireTaskId(id: string) {
  if (!UUID.test(id)) throw new ApiError(404, 'Tâche introuvable.', 'task_not_found');
}

const toRow = (task: EventTaskInput) => ({
  label: task.label,
  due_on: task.dueOn ?? null,
  due_offset: task.offset ?? null,
  template_key: task.templateKey ?? null,
  assignee: task.assignee ?? null,
});

/**
 * La checklist d'un événement. Tout passe par des fonctions SQL (migration `checklist_evenement`) : elles
 * vérifient l'événement, écrivent, et renvoient la checklist dans la forme de `eventChecklistSchema`.
 */
export function eventChecklistApi(supabase: SupabaseClient): EventChecklistApi {
  async function call(fn: string, eventId: string, args: Record<string, unknown> = {}) {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) throw unauthenticated();
    if (!UUID.test(eventId)) throw new ApiError(404, 'Événement introuvable.', 'event_not_found');
    const { data, error } = await supabase.rpc(fn, { p_event_id: eventId, ...args });
    if (error) throw fromDbError(error);
    return eventChecklistSchema.parse(data);
  }

  return {
    getEventChecklist: (eventId) => call('event_checklist', eventId),

    async startEventChecklist(eventId, input) {
      const { tasks } = parseInput(startEventChecklistInputSchema, input);
      return call('start_event_checklist', eventId, { p_tasks: tasks.map(toRow) });
    },

    async addEventTask(eventId, input) {
      const task = parseInput(eventTaskInputSchema, input);
      return call('add_event_task', eventId, { p_task: toRow(task) });
    },

    async updateEventTask(eventId, taskId, input) {
      const task = parseInput(eventTaskInputSchema, input);
      requireTaskId(taskId);
      return call('update_event_task', eventId, { p_task_id: taskId, p_task: toRow(task) });
    },

    async setEventTaskDone(eventId, taskId, input) {
      const { done } = parseInput(setEventTaskDoneInputSchema, input);
      requireTaskId(taskId);
      return call('set_event_task_done', eventId, { p_task_id: taskId, p_done: done });
    },

    async moveEventTasks(eventId, input) {
      const { moves } = parseInput(moveEventTasksInputSchema, input);
      for (const { taskId } of moves) requireTaskId(taskId);
      return call('move_event_tasks', eventId, {
        p_moves: moves.map(({ taskId, dueOn }) => ({ id: taskId, due_on: dueOn })),
      });
    },

    async deleteEventTask(eventId, taskId) {
      requireTaskId(taskId);
      return call('delete_event_task', eventId, { p_task_id: taskId });
    },
  };
}
