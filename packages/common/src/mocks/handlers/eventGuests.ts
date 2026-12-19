import { delay, http, HttpResponse } from 'msw';
import type { z } from 'zod';
import { canAccessClientArea } from '../../rules/accountType';
import { findGuestDuplicates } from '../../rules/eventGuest';
import { planEventGuestImport } from '../../rules/eventGuestImport';
import {
  EVENT_GUESTS_MAX,
  deleteEventGuestsInputSchema,
  eventGuestInputSchema,
  importEventGuestsInputSchema,
  setEventGuestsStatusInputSchema,
} from '../../schemas';
import type { EventGuest, EventGuestImportResult, User } from '../../types';
import type { MockDb } from '../db';
import { accountTypeError, apiError, currentUser, invalidInput } from './http';

/** Les erreurs des invités, mêmes codes et messages que la base (migration des invités). */
const EVENT_GUEST_ERRORS = {
  eventNotFound: [404, 'event_not_found', 'Événement introuvable.'],
  guestNotFound: [404, 'guest_not_found', 'Invité introuvable.'],
  emailTaken: [409, 'guest_email_taken', 'Un autre invité a déjà cette adresse e-mail.'],
  phoneTaken: [409, 'guest_phone_taken', 'Un autre invité a déjà ce numéro de téléphone.'],
  tooMany: [422, 'too_many_guests', `${EVENT_GUESTS_MAX} invités maximum par événement.`],
} as const;

/**
 * Invités d'un événement (onglet « Invités », 17/12/2026). Seul l'organisateur (le client qui a
 * créé l'événement, non supprimé) les lit et les modifie ; pour un autre compte, l'événement
 * « n'existe pas » (404, on ne révèle rien).
 */
export function eventGuestHandlers(db: MockDb) {
  const fail = ([status, code, message]: readonly [number, string, string]) =>
    apiError(status, code, message);
  const authError = () => apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

  function ownEvent(user: User, eventId: unknown) {
    return db.data.events.find((e) => e.id === eventId && e.clientId === user.id && !e.deletedAt);
  }
  const guestsOf = (eventId: string) => db.data.eventGuests.filter((g) => g.eventId === eventId);

  async function parseBody<S extends z.ZodType>(request: Request, schema: S) {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    return parsed.success
      ? { data: parsed.data as z.output<S> }
      : { error: invalidInput(parsed.error) };
  }

  /** Connexion, compte client, événement à soi : sinon la réponse d'erreur. */
  function access(request: Request, eventId: unknown, write: boolean) {
    const user = currentUser(db, request);
    if (!user) return { error: authError() };
    if (write && !canAccessClientArea(user)) return { error: accountTypeError('clientOnly') };
    const event = ownEvent(user, eventId);
    if (!event) return { error: fail(EVENT_GUEST_ERRORS.eventNotFound) };
    return { event };
  }

  /** L'invité tel qu'il est enregistré : les champs facultatifs vides sont absents. */
  function withInput(
    base: Pick<EventGuest, 'id' | 'eventId' | 'createdAt'>,
    input: z.output<typeof eventGuestInputSchema>,
  ): EventGuest {
    return {
      ...base,
      firstName: input.firstName,
      lastName: input.lastName,
      ...(input.email && { email: input.email }),
      ...(input.phone && { phone: input.phone }),
      status: input.status,
      ...(input.group && { group: input.group }),
      companions: input.companions,
      children: input.children,
      ...(input.notes && { notes: input.notes }),
      updatedAt: db.now().toISOString(),
    };
  }

  /** E-mail ou téléphone déjà pris par un autre invité de l'événement : 409. */
  function conflict(
    eventId: string,
    input: z.output<typeof eventGuestInputSchema>,
    exceptId?: string,
  ) {
    const duplicates = findGuestDuplicates(guestsOf(eventId), input, exceptId);
    if (duplicates.email) return fail(EVENT_GUEST_ERRORS.emailTaken);
    if (duplicates.phone) return fail(EVENT_GUEST_ERRORS.phoneTaken);
    return undefined;
  }

  return [
    http.get('*/api/events/:eventId/guests', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, false);
      if (error) return error;
      return HttpResponse.json(guestsOf(event.id));
    }),

    http.post('*/api/events/:eventId/guests', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, eventGuestInputSchema);
      if (body.error) return body.error;
      if (guestsOf(event.id).length >= EVENT_GUESTS_MAX) return fail(EVENT_GUEST_ERRORS.tooMany);
      const taken = conflict(event.id, body.data);
      if (taken) return taken;
      const guest = db.update((data) => {
        const created = withInput(
          { id: db.newId('gst'), eventId: event.id, createdAt: db.now().toISOString() },
          body.data,
        );
        data.eventGuests.push(created);
        return created;
      });
      return HttpResponse.json(guest, { status: 201 });
    }),

    http.post('*/api/events/:eventId/guests/status', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, setEventGuestsStatusInputSchema);
      if (body.error) return body.error;
      const ids = new Set(body.data.guestIds);
      const targets = guestsOf(event.id).filter((g) => ids.has(g.id));
      if (targets.length !== ids.size) return fail(EVENT_GUEST_ERRORS.guestNotFound);
      db.update(() => {
        const at = db.now().toISOString();
        for (const guest of targets) {
          guest.status = body.data.status;
          guest.updatedAt = at;
        }
      });
      return HttpResponse.json(targets);
    }),

    http.post('*/api/events/:eventId/guests/delete', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, deleteEventGuestsInputSchema);
      if (body.error) return body.error;
      const ids = new Set(body.data.guestIds);
      db.update((data) => {
        data.eventGuests = data.eventGuests.filter(
          (g) => !(g.eventId === event.id && ids.has(g.id)),
        );
      });
      return new HttpResponse(null, { status: 204 });
    }),

    // Import (CSV) : le plan partagé, tout ou rien. Le maximum est vérifié avant d'écrire.
    http.post('*/api/events/:eventId/guests/import', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, importEventGuestsInputSchema);
      if (body.error) return body.error;
      const plan = planEventGuestImport(guestsOf(event.id), body.data.guests, body.data.duplicates);
      const adding = plan.filter((item) => item.action === 'add').length;
      if (guestsOf(event.id).length + adding > EVENT_GUESTS_MAX) {
        return fail(EVENT_GUEST_ERRORS.tooMany);
      }
      const result = db.update((data) => {
        const added: EventGuest[] = [];
        const updated: EventGuest[] = [];
        const skipped: EventGuestImportResult['skipped'] = [];
        plan.forEach((item, row) => {
          if (item.action === 'skip') {
            skipped.push({ row, reason: item.reason });
          } else if (item.action === 'add') {
            const created = withInput(
              { id: db.newId('gst'), eventId: event.id, createdAt: db.now().toISOString() },
              item.values,
            );
            data.eventGuests.push(created);
            added.push(created);
          } else {
            const index = data.eventGuests.findIndex((g) => g.id === item.guestId);
            const { id, eventId, createdAt } = data.eventGuests[index]!;
            const next = withInput({ id, eventId, createdAt }, item.values);
            data.eventGuests[index] = next;
            updated.push(next);
          }
        });
        return { added, updated, skipped };
      });
      return HttpResponse.json(result);
    }),

    http.put('*/api/events/:eventId/guests/:guestId', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const guest = guestsOf(event.id).find((g) => g.id === params.guestId);
      if (!guest) return fail(EVENT_GUEST_ERRORS.guestNotFound);
      const body = await parseBody(request, eventGuestInputSchema);
      if (body.error) return body.error;
      const taken = conflict(event.id, body.data, guest.id);
      if (taken) return taken;
      const updated = db.update((data) => {
        const { id, eventId, createdAt } = guest;
        const next = withInput({ id, eventId, createdAt }, body.data);
        data.eventGuests = data.eventGuests.map((g) => (g.id === guest.id ? next : g));
        return next;
      });
      return HttpResponse.json(updated);
    }),
  ];
}
