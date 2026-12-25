import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { DEMO_PASSWORD } from '../../schemas';
import type { AccountType, UpdateMeInput, User } from '../../types';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Un petit PNG (1 × 1 pixel), comme ce que le formulaire envoie quand on choisit une photo. */
export const PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

/** Le formulaire « Mon compte » rempli avec les valeurs actuelles. */
export const accountForm = (me: User, extra: Partial<UpdateMeInput> = {}): UpdateMeInput => ({
  firstName: me.firstName,
  lastName: me.lastName || 'Diallo',
  notificationPrefs: me.notificationPrefs,
  ...extra,
});

/**
 * Mon compte (S10) : photo de profil et suppression du compte (RGPD).
 * Chaque scénario part d'un compte NEUF.
 */
export function myAccountContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const dakarId = () => h.id(seed.providers.find((p) => p.slug === 'saveurs-de-dakar')!.id);

  async function signedUp(firstName = 'Awa', accountType: AccountType = 'client') {
    const api = h.newClient();
    const email = freshEmail('compte');
    await api.signUp({
      firstName,
      lastName: 'Test',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
      accountType,
    });
    await api.verifyOtp({ email, code: await h.lastCode(email), purpose: 'sign-up' });
    return { api, email, me: await api.getMe() };
  }

  async function demo(seedUserId: string): Promise<ApiClient> {
    const api = h.newClient();
    await api.signInAsDemo(h.id(seedUserId));
    return api;
  }

  async function requestToDakar(api: ApiClient) {
    return api.createQuoteRequest({
      providerId: dakarId(),
      clientType: 'individual',
      eventType: 'birthday',
      eventDate: addDays(today(), 200 + Math.floor(Math.random() * 300)),
      eventCity: 'Paris',
      eventPostalCode: '75019',
      guestCount: 30,
      message: 'Bonjour, un buffet pour un anniversaire, merci beaucoup !',
    });
  }

  describe('photo de profil', () => {
    it('choisir, remplacer puis retirer sa photo', async () => {
      const { api, me } = await signedUp();
      const withPhoto = await api.updateMe(accountForm(me, { avatarUrl: PNG_DATA_URL }));
      expect(withPhoto.avatarUrl).toBeDefined();
      expect((await api.getMe()).avatarUrl).toBe(withPhoto.avatarUrl);

      // Une adresse déjà en ligne est gardée telle quelle.
      const kept = await api.updateMe(accountForm(me, { avatarUrl: withPhoto.avatarUrl }));
      expect(kept.avatarUrl).toBe(withPhoto.avatarUrl);

      const without = await api.updateMe(accountForm(me));
      expect(without.avatarUrl).toBeUndefined();
    });
  });

  describe('tutoriel de bienvenue', () => {
    it('à voir pour un compte neuf, puis plus jamais une fois vu', async () => {
      const { api, me } = await signedUp();
      expect(me.tutorialPending).toBe(true);
      await api.markTutorialSeen();
      expect((await api.getMe()).tutorialPending).toBe(false);
      // Modifier son compte ne le fait pas revenir.
      expect((await api.updateMe(accountForm(me))).tutorialPending).toBe(false);
    });

    it('jamais pour un compte d’avant ; refusé sans connexion', async () => {
      expect((await (await demo('user-aissatou')).getMe()).tutorialPending ?? false).toBe(false);
      expect(await errorOf(h.newClient().markTutorialSeen())).toMatchObject({ status: 401 });
    });
  });

  describe('carte « Premiers pas »', () => {
    it('à montrer pour un compte neuf, puis plus jamais une fois masquée ; à part du tutoriel', async () => {
      const { api, me } = await signedUp();
      expect(me.gettingStartedPending).toBe(true);
      await api.markTutorialSeen();
      expect((await api.getMe()).gettingStartedPending).toBe(true);
      await api.dismissGettingStarted();
      expect((await api.getMe()).gettingStartedPending).toBe(false);
    });

    it('jamais pour un compte d’avant ; refusé sans connexion', async () => {
      const me = await (await demo('user-aissatou')).getMe();
      expect(me.gettingStartedPending ?? false).toBe(false);
      expect(await errorOf(h.newClient().dismissGettingStarted())).toMatchObject({ status: 401 });
    });
  });

  describe('supprimer son compte (RGPD)', () => {
    it('anonymise le compte, annule ses demandes et coupe la connexion', async () => {
      const { api, email, me } = await signedUp('Mariama');
      await api.updateMe(accountForm(me, { phone: '0612345678', avatarUrl: PNG_DATA_URL }));
      const request = await requestToDakar(api);

      await api.deleteMe();
      expect(await errorOf(api.getMe())).toMatchObject({ status: 401 });
      const again = await errorOf(h.newClient().signIn({ email, password: DEMO_PASSWORD }));
      expect(again).toMatchObject({ status: 401, code: 'invalid_credentials' });

      // Côté prestataire : la demande est annulée, et la cliente n'a plus de nom.
      const dakar = await demo('user-saveurs-de-dakar');
      const details = await dakar.getQuoteRequest(request.id);
      expect(details.request.status).toBe('cancelled');
      expect(details.client).toMatchObject({ firstName: 'Compte supprimé' });
      expect(details.client.avatarUrl).toBeUndefined();

      // Côté admin : le compte est marqué supprimé, sans rien de personnel.
      const admin = await demo('user-admin');
      const { items } = await admin.listUsers({ q: 'Mariama' });
      expect(items.find((u) => u.id === me.id)).toBeUndefined();
    });

    it('refusé avec une réservation à venir, et pour un admin', async () => {
      const { api } = await signedUp();
      const request = await requestToDakar(api);
      const dakar = await demo('user-saveurs-de-dakar');
      const quote = await dakar.createQuote({
        quoteRequestId: request.id,
        lines: [{ label: 'Buffet', quantity: 1, unitPrice: 90_000 }],
        depositRate: 30,
        validUntil: addDays(today(), 15),
      });
      const booking = await api.acceptQuote(quote.id, { eventAddress: '3 rue Myrha, Paris' });

      const upcoming = await errorOf(api.deleteMe());
      expect(upcoming).toMatchObject({ status: 409, code: 'upcoming_bookings' });
      // Une fois la réservation annulée, la suppression passe.
      await api.cancelBooking(booking.id, { reason: 'Changement de programme' });
      await api.deleteMe();

      const admin = await demo('user-admin');
      const refused = await errorOf(admin.deleteMe());
      expect(refused).toMatchObject({ status: 422, code: 'admin_account' });
    });

    it('un prestataire disparaît du site', async () => {
      const { api, me } = await signedUp('Fatou', 'provider');
      const profile = await api.startProviderOnboarding();
      await api.addMedia({ type: 'image', url: PNG_DATA_URL });
      await api.deleteMe();

      const admin = await demo('user-admin');
      const details = await admin.getAdminProvider(profile.id);
      expect(details.profile).toMatchObject({ status: 'suspended', bio: '' });
      expect(details.media).toEqual([]);
      expect(details.owner).toMatchObject({
        id: me.id,
        status: 'deleted',
        firstName: 'Utilisateur',
        lastName: 'supprimé',
      });
      expect(details.owner.email).not.toContain('example.com');
      expect(details.owner.phone).toBeUndefined();
    });
  });
}
