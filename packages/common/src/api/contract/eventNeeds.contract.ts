import { describe, expect, it } from 'vitest';
import { DEMO_PASSWORD } from '../../schemas';
import type { EventNeedInput } from '../../types';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);
const PARIS = { lat: 48.8589, lng: 2.347 };
const message =
  'Mbalax, zouk et afrobeats : je viens avec ma sono et mes lumières, et j’anime au micro.';

/**
 * « Publier un besoin » (24/12/2026). Chaque scénario part d'un client NEUF avec un mariage à Paris ;
 * les prestataires sont ceux de la démo : DJ Makossa Vibes (Créteil, 80 km), Afro Beats by Kofi (Paris) et
 * Saveurs de Dakar (traiteur). Le dernier lit les besoins de la démo sans les modifier.
 */
export function eventNeedsContract(h: ContractHarness) {
  async function clientWithEvent() {
    const client = h.newClient();
    const email = freshEmail('besoins');
    await client.signUp({
      firstName: 'Awa',
      lastName: 'Testeuse',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
    });
    await client.verifyOtp({ email, code: await h.lastCode(email), purpose: 'sign-up' });
    const eventInput = {
      type: 'wedding' as const,
      name: 'Mariage test',
      date: addDays(today(), 200),
      city: 'Paris',
      postalCode: '75011',
      guestCount: 150,
      budgetAmount: 1_234_500,
    };
    const event = await client.createEvent(eventInput);
    return { client, event, eventInput };
  }

  async function signedInAs(slug: string): Promise<ApiClient> {
    const api = h.newClient();
    await api.signIn({ email: `${slug}@example.com`, password: DEMO_PASSWORD });
    return api;
  }

  const needInput = (change: Partial<EventNeedInput> = {}): EventNeedInput => ({
    categoryId: h.id('cat-dj'),
    title: 'DJ pour notre mariage',
    description: 'On cherche un DJ pour le dîner et la soirée, avec sa sono.',
    budgetMin: 40_000,
    budgetMax: 70_000,
    closesOn: addDays(today(), 20),
    location: PARIS,
    ...change,
  });

  const sees = async (provider: ApiClient, needId: string) =>
    (await provider.listOpportunities()).some((o) => o.id === needId);

  describe('publier un besoin', () => {
    it('publier, lister, modifier et fermer', async () => {
      const { client, event } = await clientWithEvent();
      expect(await client.listEventNeeds(event.id)).toEqual([]);

      const need = await client.createEventNeed(event.id, needInput());
      expect(need).toEqual({
        ...needInput(),
        id: expect.any(String),
        eventId: event.id,
        showBudget: true,
        status: 'open',
        proposalCount: 0,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      });

      // Modifier remplace TOUT : un champ vidé disparaît.
      const updated = await client.updateEventNeed(
        event.id,
        need.id,
        needInput({ title: 'DJ afro', budgetMin: undefined, showBudget: false }),
      );
      expect(updated).toMatchObject({ id: need.id, title: 'DJ afro', showBudget: false });
      expect(updated.budgetMin).toBeUndefined();
      expect(updated.budgetMax).toBe(70_000);
      expect(await client.listEventNeeds(event.id)).toEqual([updated]);

      expect(await client.closeEventNeed(event.id, need.id)).toMatchObject({ status: 'closed' });
      for (const attempt of [
        () => client.closeEventNeed(event.id, need.id),
        () => client.updateEventNeed(event.id, need.id, needInput()),
      ]) {
        expect(await errorOf(attempt())).toMatchObject({ status: 409, code: 'need_closed' });
      }
    });

    it('saisies refusées', async () => {
      const { client, event } = await clientWithEvent();
      for (const change of [
        { title: 'DJ' },
        { description: 'Un DJ' },
        { budgetMin: 80_000 },
        // Une famille du catalogue : trop large.
        { categoryId: h.id('cat-show') },
      ]) {
        const error = await errorOf(client.createEventNeed(event.id, needInput(change)));
        expect(error).toMatchObject({ status: 400, code: 'invalid_input' });
      }
      for (const closesOn of [addDays(today(), -1), addDays(event.date, 1)]) {
        const error = await errorOf(client.createEventNeed(event.id, needInput({ closesOn })));
        expect(error).toMatchObject({ status: 422, code: 'invalid_deadline' });
      }
      expect(await client.listEventNeeds(event.id)).toEqual([]);
    });

    it('les coordonnées sont masquées', async () => {
      const { client, event } = await clientWithEvent();
      const need = await client.createEventNeed(
        event.id,
        needInput({ description: 'Appelle-moi au 06 12 34 56 78 ou awa@exemple.fr, merci !' }),
      );
      expect(need.description).toBe(
        'Appelle-moi au [coordonnées masquées] ou [coordonnées masquées], merci !',
      );
    });

    it('chacun ses besoins : un autre client et un prestataire ne touchent à rien', async () => {
      const { client, event } = await clientWithEvent();
      const need = await client.createEventNeed(event.id, needInput());
      const stranger = await clientWithEvent();
      for (const attempt of [
        () => stranger.client.listEventNeeds(event.id),
        () => stranger.client.createEventNeed(event.id, needInput()),
        () => stranger.client.updateEventNeed(event.id, need.id, needInput()),
        () => stranger.client.closeEventNeed(event.id, need.id),
        () => stranger.client.listNeedProposals(event.id, need.id),
        () => stranger.client.declineEventProposal(event.id, need.id, h.unknownUserId()),
      ]) {
        expect(await errorOf(attempt())).toMatchObject({ status: 404, code: 'event_not_found' });
      }
      const crossed = await errorOf(stranger.client.closeEventNeed(stranger.event.id, need.id));
      expect(crossed).toMatchObject({ status: 404, code: 'need_not_found' });
      expect(await errorOf(stranger.client.listOpportunities())).toMatchObject({
        status: 403,
        code: 'provider_account_only',
      });
      for (const attempt of [
        () => h.newClient().listEventNeeds(event.id),
        () => h.newClient().listOpportunities(),
      ]) {
        expect(await errorOf(attempt())).toMatchObject({ status: 401, code: 'unauthenticated' });
      }
    });
  });

  describe('opportunités et propositions', () => {
    it('le prestataire concerné voit le besoin, sans les informations privées', async () => {
      const { client, event } = await clientWithEvent();
      const need = await client.createEventNeed(event.id, needInput());
      const dj = await signedInAs('dj-makossa-vibes');
      const opportunity = await dj.getOpportunity(need.id);
      // toEqual : rien de plus que ces champs (ni code postal, ni 150 invités, ni budget de l'événement).
      expect(opportunity).toEqual({
        id: need.id,
        categoryId: need.categoryId,
        title: need.title,
        description: need.description,
        budgetMin: 40_000,
        budgetMax: 70_000,
        closesOn: need.closesOn,
        eventType: 'wedding',
        eventDate: event.date,
        city: 'Paris',
        distanceKm: 11,
        guestRange: '100_200',
        clientName: 'Awa T.',
        proposalCount: 0,
        isOpen: true,
        isFilled: false,
        createdAt: need.createdAt,
      });
      expect(await dj.listOpportunities()).toContainEqual(opportunity);

      // Un traiteur n'est pas concerné : pour lui, ce besoin n'existe pas.
      const caterer = await signedInAs('saveurs-de-dakar');
      expect(await sees(caterer, need.id)).toBe(false);
      for (const attempt of [
        () => caterer.getOpportunity(need.id),
        () => caterer.sendEventProposal(need.id, { message }),
      ]) {
        expect(await errorOf(attempt())).toMatchObject({ status: 404, code: 'need_not_found' });
      }

      // Budget caché : le prestataire ne le reçoit pas.
      await client.updateEventNeed(event.id, need.id, needInput({ showBudget: false }));
      const hidden = await dj.getOpportunity(need.id);
      expect(hidden.budgetMin).toBeUndefined();
      expect(hidden.budgetMax).toBeUndefined();
    });

    it('la zone : l’événement part trop loin, puis le besoin est fermé', async () => {
      const { client, event, eventInput } = await clientWithEvent();
      const need = await client.createEventNeed(event.id, needInput());
      const dj = await signedInAs('dj-makossa-vibes');
      expect(await sees(dj, need.id)).toBe(true);

      // Autre ville : les anciennes coordonnées (Paris) ne servent plus.
      await client.updateEvent(event.id, { ...eventInput, city: 'Lyon', postalCode: '69003' });
      expect((await client.listEventNeeds(event.id))[0]!.location).toBeUndefined();
      expect(await sees(dj, need.id)).toBe(false);

      await client.updateEvent(event.id, { ...eventInput, city: 'Créteil', postalCode: '94000' });
      expect(await sees(dj, need.id)).toBe(true);
      await client.closeEventNeed(event.id, need.id);
      expect(await sees(dj, need.id)).toBe(false);
      expect(await errorOf(dj.sendEventProposal(need.id, { message }))).toMatchObject({
        status: 409,
        code: 'need_closed',
      });
    });

    it('se proposer, retirer, renvoyer ; le client lit puis décline', async () => {
      const { client, event } = await clientWithEvent();
      const need = await client.createEventNeed(event.id, needInput());
      const dj = await signedInAs('dj-makossa-vibes');
      const kofi = await signedInAs('afro-beats-by-kofi');

      expect(await errorOf(dj.sendEventProposal(need.id, { message: 'Dispo !' }))).toMatchObject({
        status: 400,
        code: 'invalid_input',
      });
      const first = await dj.sendEventProposal(need.id, {
        message: `${message} Mon numéro : 06 12 34 56 78`,
        priceFrom: 55_000,
      });
      expect(first).toMatchObject({ needId: need.id, status: 'sent', priceFrom: 55_000 });
      expect(first.message).toBe(`${message} Mon numéro : [coordonnées masquées]`);
      expect(await errorOf(dj.sendEventProposal(need.id, { message }))).toMatchObject({
        status: 409,
        code: 'already_proposed',
      });

      // Retirée : le client ne la voit plus ; renvoyée, c'est la même, avec le nouveau message.
      await dj.withdrawEventProposal(need.id);
      expect(await client.listNeedProposals(event.id, need.id)).toEqual([]);
      expect((await dj.getOpportunity(need.id)).myProposal).toBeUndefined();
      expect(await errorOf(dj.withdrawEventProposal(need.id))).toMatchObject({
        status: 404,
        code: 'proposal_not_found',
      });
      const again = await dj.sendEventProposal(need.id, { message });
      expect(again).toMatchObject({ id: first.id, message, status: 'sent' });
      expect(again.priceFrom).toBeUndefined();
      const other = await kofi.sendEventProposal(need.id, { message, priceFrom: 45_000 });

      // Kofi connaît le nombre de propositions, pas leur contenu.
      expect(await kofi.getOpportunity(need.id)).toMatchObject({
        proposalCount: 2,
        myProposal: { id: other.id },
      });

      const received = await client.listNeedProposals(event.id, need.id);
      expect(received.map((r) => [r.provider.displayName, r.proposal])).toEqual([
        ['Afro Beats by Kofi', other],
        ['DJ Makossa Vibes', again],
      ]);
      expect((await client.listEventNeeds(event.id))[0]).toMatchObject({ proposalCount: 2 });

      // Des propositions sont là : le besoin ne change plus de catégorie.
      const changed = needInput({ categoryId: h.id('cat-caterer') });
      expect(await errorOf(client.updateEventNeed(event.id, need.id, changed))).toMatchObject({
        status: 409,
        code: 'need_has_proposals',
      });

      await client.declineEventProposal(event.id, need.id, again.id);
      expect((await client.listNeedProposals(event.id, need.id)).map((r) => r.proposal.id)).toEqual(
        [other.id],
      );
      expect(await errorOf(client.declineEventProposal(event.id, need.id, again.id))).toMatchObject(
        { status: 404, code: 'proposal_not_found' },
      );
      expect(await errorOf(dj.sendEventProposal(need.id, { message }))).toMatchObject({
        code: 'already_proposed',
      });

      // Ses propositions restent lisibles une fois le besoin fermé, pas l'événement supprimé.
      await client.closeEventNeed(event.id, need.id);
      const mine = (await dj.listMyProposals()).find((o) => o.id === need.id);
      expect(mine).toMatchObject({ isOpen: false, myProposal: { status: 'declined' } });
      await client.deleteEvent(event.id);
      expect((await dj.listMyProposals()).some((o) => o.id === need.id)).toBe(false);
      expect(await errorOf(dj.getOpportunity(need.id))).toMatchObject({ code: 'need_not_found' });
      // Efface aussi les propositions du test : sinon la limite par jour finirait par bloquer.
      await client.deleteMe();
    });

    it('demander le devis, l’accepter : le besoin est pourvu', async () => {
      const { client, event, eventInput } = await clientWithEvent();
      // Une date à part : la réservation occupe l'agenda du DJ jusqu'à la fin du test.
      await client.updateEvent(event.id, { ...eventInput, date: addDays(today(), 211) });
      const need = await client.createEventNeed(event.id, needInput());
      const dj = await signedInAs('dj-makossa-vibes');
      const kofi = await signedInAs('afro-beats-by-kofi');
      const proposal = await dj.sendEventProposal(need.id, { message });
      expect(proposal.quoteRequestId).toBeUndefined();
      await kofi.sendEventProposal(need.id, { message });

      const request = await client.requestEventQuote(event.id, {
        providerId: proposal.providerId,
        message: 'Votre proposition nous plaît, on aimerait un devis pour la soirée.',
      });
      // Des deux côtés, la proposition mène à la demande ; celle de Kofi ne change pas.
      expect(await dj.getOpportunity(need.id)).toMatchObject({
        isOpen: true,
        isFilled: false,
        myProposal: { quoteRequestId: request.id },
      });
      const received = await client.listNeedProposals(event.id, need.id);
      expect(received.map((r) => r.proposal.quoteRequestId)).toEqual([undefined, request.id]);

      const quote = await dj.createQuote({
        quoteRequestId: request.id,
        lines: [{ label: 'Soirée', quantity: 1, unitPrice: 60_000 }],
        depositRate: 30,
        validUntil: addDays(today(), 15),
      });
      const booking = await client.acceptQuote(quote.id, {
        eventAddress: '5 rue Oberkampf, Paris',
      });

      expect((await client.listEventNeeds(event.id))[0]).toMatchObject({ status: 'filled' });
      expect(await kofi.getOpportunity(need.id)).toMatchObject({ isOpen: false, isFilled: true });
      expect(await sees(kofi, need.id)).toBe(false);
      expect(await errorOf(client.closeEventNeed(event.id, need.id))).toMatchObject({
        status: 409,
        code: 'need_closed',
      });

      await client.cancelBooking(booking.id, { reason: 'Fin du test, on libère la date.' });
      await client.deleteMe();
    });

    it('date bloquée dans l’agenda : le besoin n’est pas proposé', async () => {
      const { client, event } = await clientWithEvent();
      const need = await client.createEventNeed(event.id, needInput());
      const dj = await signedInAs('dj-makossa-vibes');
      const blocked = await dj.blockDate(event.date);
      try {
        expect(await sees(dj, need.id)).toBe(false);
        expect(await errorOf(dj.sendEventProposal(need.id, { message }))).toMatchObject({
          status: 409,
          code: 'provider_unavailable',
        });
      } finally {
        await dj.unblockDate(blocked.id);
      }
      expect(await sees(dj, need.id)).toBe(true);
    });

    it('compte supprimé : ses besoins disparaissent', async () => {
      const { client, event } = await clientWithEvent();
      const need = await client.createEventNeed(event.id, needInput());
      const kofi = await signedInAs('afro-beats-by-kofi');
      expect(await sees(kofi, need.id)).toBe(true);
      await client.deleteMe();
      expect(await sees(kofi, need.id)).toBe(false);
    });

    it('la démo : les propositions du mariage, l’opportunité de Saveurs de Dakar', async () => {
      const client = h.newClient();
      await client.signInAsDemo(h.id('user-aissatou'));
      const [need] = await client.listEventNeeds(h.id('evt-mariage-aissatou'));
      expect(need).toMatchObject({ id: h.id('need-dj-mariage'), proposalCount: 2 });
      const received = await client.listNeedProposals(need!.eventId, need!.id);
      expect(received.map((r) => r.provider.displayName)).toEqual([
        'Afro Beats by Kofi',
        'DJ Makossa Vibes',
      ]);

      const caterer = await signedInAs('saveurs-de-dakar');
      const opportunity = await caterer.getOpportunity(h.id('need-buffet-anniversaire'));
      expect(opportunity).toMatchObject({
        city: 'Saint-Denis',
        clientName: 'Aïssatou N.',
        guestRange: '50_100',
        proposalCount: 0,
      });
      expect(opportunity.budgetMax).toBeUndefined();
    });
  });
}
