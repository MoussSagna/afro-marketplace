import { delay, http, HttpResponse } from 'msw';
import type { z } from 'zod';
import { canAccessClientArea } from '../../rules/accountType';
import {
  EVENT_TASKS_MAX,
  eventTaskInputSchema,
  moveEventTasksInputSchema,
  setEventTaskDoneInputSchema,
  startEventChecklistInputSchema,
} from '../../schemas';
import type { EventChecklist, PlannedEvent } from '../../types';
import type { MockDb } from '../db';
import { accountTypeError, apiError, currentUser, invalidInput } from './http';

/**
 * La checklist d'un événement (25/12/2026). Réservée à l'organisateur ; pour un autre compte, l'événement
 * « n'existe pas » (404). Chaque action renvoie la checklist à jour. Mêmes codes et messages que la base.
 */
export function eventChecklistHandlers(db: MockDb) {
  const taskNotFound = () => apiError(404, 'task_not_found', 'Tâche introuvable.');

  async function parseBody<S extends z.ZodType>(request: Request, schema: S) {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    return parsed.success
      ? { data: parsed.data as z.output<S> }
      : { error: invalidInput(parsed.error) };
  }

  /** Connexion, compte client, événement à soi : sinon la réponse d'erreur. */
  function access(request: Request, eventId: unknown, write: boolean) {
    const user = currentUser(db, request);
    if (!user) return { error: apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.') };
    if (write && !canAccessClientArea(user)) return { error: accountTypeError('clientOnly') };
    const event = db.data.events.find(
      (e) => e.id === eventId && e.clientId === user.id && !e.deletedAt,
    );
    return event
      ? { event }
      : { error: apiError(404, 'event_not_found', 'Événement introuvable.') };
  }

  const isStarted = (eventId: string) => db.data.eventChecklists.some((c) => c.eventId === eventId);
  const taskOf = (eventId: string, taskId: unknown) =>
    db.data.eventTasks.find((t) => t.id === taskId && t.eventId === eventId);

  function factsOf(event: PlannedEvent): EventChecklist['facts'] {
    const requestIds = db.data.eventProviders
      .filter((l) => l.eventId === event.id)
      .map((l) => l.quoteRequestId);
    return {
      budgetSet: event.budgetAmount !== null,
      guestListStarted: db.data.eventGuests.some((g) => g.eventId === event.id),
      booked: db.data.bookings
        .filter((b) => requestIds.includes(b.quoteRequestId) && b.status !== 'cancelled')
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((b) => {
          const provider = db.data.providers.find((p) => p.id === b.providerId)!;
          return {
            providerName: provider.displayName,
            categorySlugs: db.data.categories
              .filter((c) => provider.categoryIds.includes(c.id))
              .map((c) => c.slug)
              .sort(),
          };
        }),
    };
  }

  const reply = (event: PlannedEvent, status = 200) =>
    HttpResponse.json(
      {
        started: isStarted(event.id),
        tasks: db.data.eventTasks
          .filter((t) => t.eventId === event.id)
          .map(({ eventId: _eventId, ...task }) => task),
        facts: factsOf(event),
      } satisfies EventChecklist,
      { status },
    );

  return [
    http.get('*/api/events/:eventId/checklist', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, false);
      return error ?? reply(event);
    }),

    http.post('*/api/events/:eventId/checklist', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, startEventChecklistInputSchema);
      if (body.error) return body.error;
      if (isStarted(event.id)) {
        return apiError(409, 'checklist_already_started', 'Ta checklist est déjà commencée.');
      }
      db.update((data) => {
        data.eventChecklists.push({ eventId: event.id, createdAt: db.now().toISOString() });
        for (const task of body.data.tasks) {
          data.eventTasks.push({ id: db.newId('task'), eventId: event.id, ...task });
        }
      });
      return reply(event, 201);
    }),

    http.post('*/api/events/:eventId/checklist/tasks', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, eventTaskInputSchema);
      if (body.error) return body.error;
      if (db.data.eventTasks.filter((t) => t.eventId === event.id).length >= EVENT_TASKS_MAX) {
        return apiError(422, 'too_many_tasks', `${EVENT_TASKS_MAX} tâches maximum par événement.`);
      }
      db.update((data) => {
        if (!isStarted(event.id)) {
          data.eventChecklists.push({ eventId: event.id, createdAt: db.now().toISOString() });
        }
        data.eventTasks.push({ id: db.newId('task'), eventId: event.id, ...body.data });
      });
      return reply(event, 201);
    }),

    http.put('*/api/events/:eventId/checklist/tasks/:taskId', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, eventTaskInputSchema);
      if (body.error) return body.error;
      const task = taskOf(event.id, params.taskId);
      if (!task) return taskNotFound();
      db.update((data) => {
        data.eventTasks[data.eventTasks.indexOf(task)] = {
          id: task.id,
          eventId: event.id,
          ...body.data,
          ...(task.done !== undefined && { done: task.done }),
        };
      });
      return reply(event);
    }),

    http.put('*/api/events/:eventId/checklist/tasks/:taskId/done', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, setEventTaskDoneInputSchema);
      if (body.error) return body.error;
      const task = taskOf(event.id, params.taskId);
      if (!task) return taskNotFound();
      const { done } = body.data;
      db.update(() => {
        if (done === null) delete task.done;
        else task.done = done;
      });
      return reply(event);
    }),

    http.put('*/api/events/:eventId/checklist/dates', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, moveEventTasksInputSchema);
      if (body.error) return body.error;
      db.update(() => {
        for (const { taskId, dueOn } of body.data.moves) {
          const task = taskOf(event.id, taskId);
          if (!task?.offset) continue;
          if (dueOn === null) delete task.dueOn;
          else task.dueOn = dueOn;
        }
      });
      return reply(event);
    }),

    http.delete('*/api/events/:eventId/checklist/tasks/:taskId', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      if (!taskOf(event.id, params.taskId)) return taskNotFound();
      db.update((data) => {
        data.eventTasks = data.eventTasks.filter((t) => t.id !== params.taskId);
      });
      return reply(event);
    }),
  ];
}
