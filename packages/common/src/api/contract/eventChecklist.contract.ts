import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { buildChecklist, summarizeEventChecklist } from '../../rules';
import { DEMO_PASSWORD, EVENT_TASKS_MAX } from '../../schemas';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Checklist d'un événement (25/12/2026). Chaque scénario part d'un client NEUF, sans budget. */
export function eventChecklistContract(h: ContractHarness) {
  const dakarSeedId = buildSeed(new Date()).providers.find(
    (p) => p.slug === 'saveurs-de-dakar',
  )!.id;
  const dakarId = () => h.id(dakarSeedId);

  async function signedUpClient(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('checklist');
    await api.signUp({
      firstName: 'Awa',
      lastName: 'Test',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
    });
    await api.verifyOtp({ email, code: await h.lastCode(email), purpose: 'sign-up' });
    return api;
  }

  /** Une date libre chez Saveurs de Dakar, loin dans le futur. */
  async function freeDate(): Promise<string> {
    const from = addDays(today(), 220 + Math.floor(Math.random() * 300));
    const range = { from, to: addDays(from, 30) };
    const taken = new Set(await h.newClient().listUnavailableDates(dakarId(), range));
    for (let day = from; ; day = addDays(day, 1)) if (!taken.has(day)) return day;
  }

  async function clientWithEvent() {
    const client = await signedUpClient();
    const input = {
      type: 'wedding' as const,
      name: 'Mariage test',
      date: await freeDate(),
      city: 'Paris',
      postalCode: '75011',
      guestCount: 100,
    };
    return { client, input, event: await client.createEvent(input) };
  }

  describe('checklist d’un événement', () => {
    it('commencer avec la liste proposée, une seule fois', async () => {
      const { client, event } = await clientWithEvent();
      expect(await client.getEventChecklist(event.id)).toEqual({
        started: false,
        tasks: [],
        facts: { budgetSet: false, guestListStarted: false, booked: [] },
      });

      const tasks = buildChecklist(event, ['dowry'], today());
      const checklist = await client.startEventChecklist(event.id, { tasks });
      expect(checklist.started).toBe(true);
      // Même contenu, même ordre.
      expect(checklist.tasks).toEqual(tasks.map((t) => ({ id: expect.any(String), ...t })));
      expect(await client.getEventChecklist(event.id)).toEqual(checklist);

      expect(await errorOf(client.startEventChecklist(event.id, { tasks }))).toMatchObject({
        status: 409,
        code: 'checklist_already_started',
      });
      expect((await client.getEventChecklist(event.id)).tasks).toHaveLength(tasks.length);
    });

    it('partir d’une liste vide, puis ajouter, modifier, cocher et supprimer', async () => {
      const { client, event } = await clientWithEvent();
      expect(await client.startEventChecklist(event.id, { tasks: [] })).toMatchObject({
        started: true,
        tasks: [],
      });
      await client.addEventTask(event.id, {
        label: ' Louer des chaises ',
        dueOn: '2027-01-30',
        assignee: ' Moussa ',
      });
      const added = await client.addEventTask(event.id, {
        label: 'Réserver le traiteur',
        templateKey: 'caterer',
        offset: '3m',
      });
      expect(added.tasks).toEqual([
        {
          id: expect.any(String),
          label: 'Louer des chaises',
          dueOn: '2027-01-30',
          assignee: 'Moussa',
        },
        {
          id: expect.any(String),
          label: 'Réserver le traiteur',
          templateKey: 'caterer',
          offset: '3m',
        },
      ]);

      const { id } = added.tasks[0]!;
      const done = await client.setEventTaskDone(event.id, id, { done: true });
      expect(done.tasks[0]).toMatchObject({ id, done: true });
      // Modifier remplace tout, sauf la case ; la place dans la liste ne change pas.
      const updated = await client.updateEventTask(event.id, id, { label: 'Louer 80 chaises' });
      expect(updated.tasks[0]).toEqual({ id, label: 'Louer 80 chaises', done: true });
      const undone = await client.setEventTaskDone(event.id, id, { done: false });
      expect(undone.tasks[0]).toMatchObject({ done: false });
      const reset = await client.setEventTaskDone(event.id, id, { done: null });
      expect(reset.tasks[0]).toEqual({ id, label: 'Louer 80 chaises' });

      const deleted = await client.deleteEventTask(event.id, id);
      expect(deleted.tasks.map((t) => t.label)).toEqual(['Réserver le traiteur']);
      const gone = { status: 404, code: 'task_not_found' };
      expect(await errorOf(client.deleteEventTask(event.id, id))).toMatchObject(gone);
      expect(await errorOf(client.updateEventTask(event.id, id, { label: 'x' }))).toMatchObject(
        gone,
      );
      expect(
        await errorOf(client.setEventTaskDone(event.id, 'inconnue', { done: true })),
      ).toMatchObject(gone);
    });

    it('décaler : seulement les tâches qui suivent la date de l’événement', async () => {
      const { client, event } = await clientWithEvent();
      await client.addEventTask(event.id, { label: 'Déco', dueOn: '2027-01-10', offset: '2m' });
      await client.addEventTask(event.id, { label: 'Traiteur', dueOn: '2026-12-10', offset: '3m' });
      const { tasks } = await client.addEventTask(event.id, {
        label: 'Minibus',
        dueOn: '2027-01-20',
      });
      const [deco, caterer, minibus] = tasks.map((t) => t.id) as [string, string, string];
      const moves = [
        { taskId: deco, dueOn: '2027-02-10' },
        { taskId: caterer, dueOn: null },
        { taskId: minibus, dueOn: '2027-02-20' },
      ];
      const moved = await client.moveEventTasks(event.id, { moves });
      expect(moved.tasks).toEqual([
        { id: deco, label: 'Déco', dueOn: '2027-02-10', offset: '2m' },
        { id: caterer, label: 'Traiteur', offset: '3m' },
        { id: minibus, label: 'Minibus', dueOn: '2027-01-20' },
      ]);
      expect(await client.getEventChecklist(event.id)).toEqual(moved);

      const other = await clientWithEvent();
      expect(await errorOf(other.client.moveEventTasks(event.id, { moves }))).toMatchObject({
        status: 404,
        code: 'event_not_found',
      });
      // Depuis son propre événement, les tâches d'un autre sont ignorées.
      await other.client.moveEventTasks(other.event.id, { moves: [{ taskId: deco, dueOn: null }] });
      expect(await client.getEventChecklist(event.id)).toEqual(moved);
      expect(await errorOf(client.moveEventTasks(event.id, { moves: [] }))).toMatchObject({
        status: 400,
      });
    });

    it('saisie refusée et limite de tâches ; ajouter une tâche commence la checklist', async () => {
      const { client, event } = await clientWithEvent();
      const invalid = { status: 400, code: 'invalid_input' };
      expect(await errorOf(client.addEventTask(event.id, { label: ' ' }))).toMatchObject(invalid);
      expect(
        await errorOf(client.addEventTask(event.id, { label: 'x', offset: '0m' })),
      ).toMatchObject(invalid);
      expect((await client.getEventChecklist(event.id)).started).toBe(false);

      const task = { label: 'Tâche' };
      const tooMany = Array.from({ length: EVENT_TASKS_MAX + 1 }, () => task);
      expect(await errorOf(client.startEventChecklist(event.id, { tasks: tooMany }))).toMatchObject(
        invalid,
      );
      expect(await client.addEventTask(event.id, task)).toMatchObject({ started: true });

      const other = await client.createEvent({
        type: 'party',
        name: 'Soirée',
        date: event.date,
        city: 'Paris',
        postalCode: '75011',
        guestCount: 10,
      });
      await client.startEventChecklist(other.id, { tasks: tooMany.slice(1) });
      expect(await errorOf(client.addEventTask(other.id, task))).toMatchObject({
        status: 422,
        code: 'too_many_tasks',
      });
    });

    it('les faits cochent les tâches, et les décochent si la réservation est annulée', async () => {
      const { client, event, input } = await clientWithEvent();
      await client.startEventChecklist(event.id, { tasks: buildChecklist(event, [], today()) });
      const doneKeys = async () =>
        summarizeEventChecklist(await client.getEventChecklist(event.id), today())
          .done.map((i) => i.task.templateKey)
          .sort();
      expect(await doneKeys()).toEqual([]);

      await client.updateEvent(event.id, { ...input, budgetAmount: 1_500_000 });
      await client.addEventGuest(event.id, { firstName: 'Fatou', lastName: 'Diop' });
      expect(await doneKeys()).toEqual(['budget', 'guest-list']);

      await client.addEventProvider(event.id, dakarId());
      const { sent } = await client.requestEventQuotes(event.id, { providerIds: [dakarId()] });
      const provider = h.newClient();
      await provider.signInAsDemo(h.id('user-saveurs-de-dakar'));
      const quote = await provider.createQuote({
        quoteRequestId: sent[0]!.quoteRequestId,
        lines: [{ label: 'Buffet', quantity: 1, unitPrice: 580_000 }],
        depositRate: 30,
        validUntil: addDays(today(), 15),
      });
      // Un devis reçu ne suffit pas.
      expect(await doneKeys()).toEqual(['budget', 'guest-list']);
      const booking = await client.acceptQuote(quote.id, {
        eventAddress: '5 rue Oberkampf, Paris',
      });
      expect((await client.getEventChecklist(event.id)).facts.booked).toEqual([
        {
          providerName: 'Saveurs de Dakar',
          categorySlugs: expect.arrayContaining(['traiteurs']),
        },
      ]);
      expect(await doneKeys()).toContain('caterer');

      await client.cancelBooking(booking.id, { reason: 'Mariage reporté' });
      expect(await doneKeys()).toEqual(['budget', 'guest-list']);
    });

    it('la checklist d’un autre client « n’existe pas » ; sans session : 401', async () => {
      const { client, event } = await clientWithEvent();
      const { tasks } = await client.addEventTask(event.id, { label: 'Secret' });
      const other = await clientWithEvent();
      const notFound = { status: 404, code: 'event_not_found' };
      expect(await errorOf(other.client.getEventChecklist(event.id))).toMatchObject(notFound);
      expect(
        await errorOf(other.client.startEventChecklist(event.id, { tasks: [] })),
      ).toMatchObject(notFound);
      // Depuis son propre événement, il n'atteint pas non plus la tâche d'un autre.
      expect(
        await errorOf(other.client.deleteEventTask(other.event.id, tasks[0]!.id)),
      ).toMatchObject({ status: 404, code: 'task_not_found' });
      expect(await errorOf(client.getEventChecklist('inconnu'))).toMatchObject(notFound);
      expect(await errorOf(h.newClient().getEventChecklist(event.id))).toMatchObject({
        status: 401,
      });
    });

    it('un prestataire ne peut rien y écrire', async () => {
      const { event } = await clientWithEvent();
      const provider = h.newClient();
      await provider.signInAsDemo(h.id('user-saveurs-de-dakar'));
      expect(await errorOf(provider.getEventChecklist(event.id))).toMatchObject({ status: 404 });
      expect(await errorOf(provider.addEventTask(event.id, { label: 'Pirate' }))).toMatchObject({
        status: 403,
        code: 'client_account_only',
      });
    });
  });
}
