import { describe, expect, it } from 'vitest';
import { summarizeEventGuests } from '../../rules';
import { DEMO_PASSWORD } from '../../schemas';
import type { EventGuestInput } from '../../types';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);

const aminata: EventGuestInput = {
  firstName: 'Aminata',
  lastName: 'Diop',
  email: 'Aminata.Diop@gmail.com',
  phone: '06 12 34 56 78',
  group: 'Famille Ndiaye',
  companions: 1,
  children: 2,
  notes: 'Sans porc',
  status: 'confirmed',
};

/**
 * Invités d'un événement (17/12/2026). Chaque scénario part d'un client NEUF avec un événement
 * vide ; le dernier lit la liste de démo du « Mariage de Aïssatou » sans la modifier.
 */
export function eventGuestsContract(h: ContractHarness) {
  async function signedUpClient(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('invites');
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

  async function clientWithEvent() {
    const client = await signedUpClient();
    const event = await client.createEvent({
      type: 'wedding',
      name: 'Mariage test',
      date: addDays(today(), 200),
      city: 'Paris',
      postalCode: '75011',
      guestCount: 100,
    });
    return { client, event };
  }

  describe('invités d’un événement', () => {
    it('ajouter, lister, modifier et supprimer', async () => {
      const { client, event } = await clientWithEvent();
      expect(await client.listEventGuests(event.id)).toEqual([]);

      // Les champs facultatifs vides sont absents ; réponse « en attente » et 0 accompagnant par défaut.
      const awa = await client.addEventGuest(event.id, {
        firstName: '  Awa ',
        lastName: 'Coulibaly',
        email: '',
        phone: '  ',
      });
      expect(awa).toEqual({
        id: expect.any(String),
        eventId: event.id,
        firstName: 'Awa',
        lastName: 'Coulibaly',
        status: 'pending',
        companions: 0,
        children: 0,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      });
      const added = await client.addEventGuest(event.id, aminata);
      expect(added).toMatchObject({ ...aminata, eventId: event.id });
      expect((await client.listEventGuests(event.id)).map((g) => g.id)).toEqual([awa.id, added.id]);

      // Modifier remplace TOUT : un champ vidé disparaît, le reste est gardé tel qu'envoyé.
      const updated = await client.updateEventGuest(event.id, added.id, {
        ...aminata,
        email: '',
        companions: 0,
        status: 'declined',
      });
      expect(updated).toMatchObject({ id: added.id, companions: 0, status: 'declined' });
      expect(updated.email).toBeUndefined();
      expect(updated.phone).toBe(aminata.phone);
      expect(updated.createdAt).toBe(added.createdAt);
      expect(Date.parse(updated.updatedAt)).toBeGreaterThanOrEqual(Date.parse(added.updatedAt));

      await client.deleteEventGuests(event.id, [added.id]);
      expect((await client.listEventGuests(event.id)).map((g) => g.id)).toEqual([awa.id]);
      const missing = await errorOf(client.updateEventGuest(event.id, added.id, aminata));
      expect(missing).toMatchObject({ status: 404, code: 'guest_not_found' });
    });

    it('doublons : e-mail ou téléphone refusés, même nom accepté', async () => {
      const { client, event } = await clientWithEvent();
      const first = await client.addEventGuest(event.id, aminata);

      const sameEmail = await errorOf(
        client.addEventGuest(event.id, {
          firstName: 'Ami',
          lastName: 'Diop',
          email: ' aminata.diop@GMAIL.com ',
        }),
      );
      expect(sameEmail).toMatchObject({ status: 409, code: 'guest_email_taken' });
      // « +33 6 12 34 56 78 » et « 06.12.34.56.78 » sont le même numéro que « 06 12 34 56 78 ».
      for (const phone of ['+33 6 12 34 56 78', '06.12.34.56.78']) {
        const samePhone = await errorOf(
          client.addEventGuest(event.id, { firstName: 'Moussa', lastName: 'Ndiaye', phone }),
        );
        expect(samePhone).toMatchObject({ status: 409, code: 'guest_phone_taken' });
      }

      // Un homonyme sans coordonnées communes : accepté (l'écran prévient, le serveur laisse faire).
      const homonym = await client.addEventGuest(event.id, {
        firstName: 'Aminata',
        lastName: 'Diop',
      });
      const takenOnUpdate = await errorOf(
        client.updateEventGuest(event.id, homonym.id, {
          firstName: 'Aminata',
          lastName: 'Diop',
          phone: '0612345678',
        }),
      );
      expect(takenOnUpdate).toMatchObject({ status: 409, code: 'guest_phone_taken' });
      // Un invité garde son propre e-mail en se modifiant.
      await client.updateEventGuest(event.id, first.id, { ...aminata, notes: 'Halal' });
      expect(await client.listEventGuests(event.id)).toHaveLength(2);
    });

    it('réponses et suppressions groupées ; statistiques', async () => {
      const { client, event } = await clientWithEvent();
      const a = await client.addEventGuest(event.id, {
        firstName: 'A',
        lastName: 'Un',
        companions: 1,
      });
      const b = await client.addEventGuest(event.id, {
        firstName: 'B',
        lastName: 'Deux',
        children: 2,
      });
      const c = await client.addEventGuest(event.id, { firstName: 'C', lastName: 'Trois' });

      const confirmed = await client.setEventGuestsStatus(event.id, {
        guestIds: [a.id, b.id, a.id],
        status: 'confirmed',
      });
      expect(confirmed.map((g) => [g.id, g.status])).toEqual([
        [a.id, 'confirmed'],
        [b.id, 'confirmed'],
      ]);
      // Un invité inconnu : rien n'est changé.
      const unknown = await errorOf(
        client.setEventGuestsStatus(event.id, {
          guestIds: [c.id, h.unknownUserId()],
          status: 'declined',
        }),
      );
      expect(unknown).toMatchObject({ status: 404, code: 'guest_not_found' });

      const summary = summarizeEventGuests(await client.listEventGuests(event.id));
      expect(summary.guests).toEqual({ total: 3, pending: 1, confirmed: 2, declined: 0 });
      // A (+1) et B (+2 enfants) confirmés : 2 + 3 personnes attendues, dont 2 enfants.
      expect(summary).toMatchObject({ expected: 5, expectedChildren: 2 });

      // Supprimer plusieurs invités ; un identifiant inconnu est ignoré.
      await client.deleteEventGuests(event.id, [a.id, c.id, h.unknownUserId()]);
      expect((await client.listEventGuests(event.id)).map((g) => g.id)).toEqual([b.id]);
    });

    it('formulaire invalide refusé', async () => {
      const { client, event } = await clientWithEvent();
      for (const input of [
        { firstName: '', lastName: 'Diop' },
        { firstName: 'Awa', lastName: 'Diop', email: 'awa@' },
        { firstName: 'Awa', lastName: 'Diop', phone: '12' },
        { firstName: 'Awa', lastName: 'Diop', companions: 21 },
      ]) {
        const error = await errorOf(client.addEventGuest(event.id, input));
        expect(error).toMatchObject({ status: 400, code: 'invalid_input' });
      }
      expect(await client.listEventGuests(event.id)).toEqual([]);
    });

    it('chacun ses invités : un autre compte ne voit et ne touche rien', async () => {
      const { client, event } = await clientWithEvent();
      const guest = await client.addEventGuest(event.id, aminata);
      const stranger = await clientWithEvent();

      for (const attempt of [
        () => stranger.client.listEventGuests(event.id),
        () => stranger.client.addEventGuest(event.id, { firstName: 'Pirate', lastName: 'X' }),
        () => stranger.client.updateEventGuest(event.id, guest.id, { ...aminata, notes: 'Piraté' }),
        () =>
          stranger.client.setEventGuestsStatus(event.id, {
            guestIds: [guest.id],
            status: 'declined',
          }),
        () => stranger.client.deleteEventGuests(event.id, [guest.id]),
        () =>
          stranger.client.importEventGuests(event.id, {
            guests: [{ firstName: 'Pirate', lastName: 'X' }],
          }),
      ]) {
        expect(await errorOf(attempt())).toMatchObject({ status: 404, code: 'event_not_found' });
      }
      // Son propre événement avec l'identifiant de l'invité d'un autre : introuvable.
      const crossed = await errorOf(
        stranger.client.updateEventGuest(stranger.event.id, guest.id, aminata),
      );
      expect(crossed).toMatchObject({ status: 404, code: 'guest_not_found' });
      await stranger.client.deleteEventGuests(stranger.event.id, [guest.id]);

      expect(await client.listEventGuests(event.id)).toEqual([guest]);
      const anonymous = await errorOf(h.newClient().listEventGuests(event.id));
      expect(anonymous).toMatchObject({ status: 401, code: 'unauthenticated' });

      // Événement supprimé : ses invités ne sont plus accessibles.
      await client.deleteEvent(event.id);
      const deleted = await errorOf(client.listEventGuests(event.id));
      expect(deleted).toMatchObject({ status: 404, code: 'event_not_found' });
    });

    it('import : ajouts, doublons ignorés (invités et fichier), valeurs par défaut', async () => {
      const { client, event } = await clientWithEvent();
      const existing = await client.addEventGuest(event.id, aminata);

      const result = await client.importEventGuests(event.id, {
        guests: [
          { firstName: 'Awa', lastName: 'Coulibaly', email: 'awa@example.fr', group: 'Amis' },
          { firstName: 'Aminata', lastName: 'Diop', email: 'AMINATA.DIOP@gmail.com' },
          {
            firstName: 'Sékou',
            lastName: 'Camara',
            phone: '+33 6 55 66 77 88',
            status: 'confirmed',
            companions: 1,
          },
          { firstName: 'Awa', lastName: 'C.', email: 'Awa@Example.fr' },
          { firstName: 'Fatou', lastName: 'Sow', phone: '06 55 66 77 88' },
        ],
      });
      expect(result.added.map((g) => [g.firstName, g.status, g.companions, g.children])).toEqual([
        ['Awa', 'pending', 0, 0],
        ['Sékou', 'confirmed', 1, 0],
      ]);
      expect(result.added[0]).toMatchObject({
        eventId: event.id,
        email: 'awa@example.fr',
        group: 'Amis',
      });
      expect(result.updated).toEqual([]);
      expect(result.skipped).toEqual([
        { row: 1, reason: 'existing' },
        { row: 3, reason: 'file' },
        { row: 4, reason: 'file' },
      ]);

      const guests = await client.listEventGuests(event.id);
      expect(guests).toHaveLength(3);
      expect(guests.find((g) => g.id === existing.id)).toEqual(existing);
    });

    it('import avec mise à jour : colonnes remplies remplacées, le reste gardé', async () => {
      const { client, event } = await clientWithEvent();
      const existing = await client.addEventGuest(event.id, aminata);
      const result = await client.importEventGuests(event.id, {
        guests: [
          {
            firstName: 'Aminata',
            lastName: 'Diop Ba',
            phone: '06.12.34.56.78',
            status: 'declined',
          },
          { firstName: 'Binta', lastName: 'Sall' },
        ],
        duplicates: 'update',
      });
      expect(result.skipped).toEqual([]);
      expect(result.added).toHaveLength(1);
      expect(result.updated).toEqual([
        {
          ...existing,
          lastName: 'Diop Ba',
          phone: '06.12.34.56.78',
          status: 'declined',
          updatedAt: expect.any(String),
        },
      ]);
      expect(await client.listEventGuests(event.id)).toHaveLength(2);
    });

    it('import refusé en entier : ligne invalide ou liste vide ; tout ignoré : rien d’écrit', async () => {
      const { client, event } = await clientWithEvent();
      for (const guests of [
        [
          { firstName: 'Awa', lastName: 'Diop' },
          { firstName: 'Bad', lastName: 'Mail', email: 'x@' },
        ],
        [],
      ]) {
        const error = await errorOf(client.importEventGuests(event.id, { guests }));
        expect(error).toMatchObject({ status: 400, code: 'invalid_input' });
      }
      expect(await client.listEventGuests(event.id)).toEqual([]);

      // Tout ignoré : rien n'est écrit, le bilan le dit.
      await client.addEventGuest(event.id, aminata);
      const nothing = await client.importEventGuests(event.id, {
        guests: [{ firstName: 'A', lastName: 'D', email: aminata.email }],
      });
      expect(nothing).toEqual({
        added: [],
        updated: [],
        skipped: [{ row: 0, reason: 'existing' }],
      });
    });

    it('la liste de démo du « Mariage de Aïssatou »', async () => {
      const api = h.newClient();
      await api.signInAsDemo(h.id('user-aissatou'));
      const guests = await api.listEventGuests(h.id('evt-mariage-aissatou'));
      expect(guests).toHaveLength(14);
      expect(summarizeEventGuests(guests)).toMatchObject({
        guests: { total: 14, pending: 4, confirmed: 8, declined: 2 },
        expected: 17,
        expectedChildren: 4,
      });
    });
  });
}
