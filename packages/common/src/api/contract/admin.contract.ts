import { describe, expect, it } from 'vitest';
import { DEMO_PASSWORD } from '../../schemas';
import type { AccountType } from '../../types';
import { HIDDEN_MESSAGE } from '../../utils/adminViews';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Administration (S9). L'admin de démo agit seulement sur des comptes et des profils NEUFS,
 * créés par chaque scénario : les données de démo ne bougent pas.
 */
export function adminContract(h: ContractHarness) {
  async function signedUp(firstName = 'Awa', accountType: AccountType = 'client') {
    const api = h.newClient();
    const email = freshEmail('admin');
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
  const admin = () => demo('user-admin');

  /** Un profil prestataire neuf, complet et envoyé en validation. */
  async function submittedProvider() {
    const owner = await signedUp('Fatou', 'provider');
    const api = owner.api;
    await api.startProviderOnboarding();
    const categoryId = (await api.listCategories()).find((c) => c.parentId)!.id;
    await api.updateMyProviderProfile({ categoryIds: [categoryId], city: 'Paris' });
    for (const n of [1, 2, 3]) {
      await api.addMedia({ type: 'image', url: `https://picsum.photos/seed/admin-${n}/1200/800` });
    }
    await api.createOffering({
      categoryId,
      title: 'Buffet',
      description: '',
      pricingType: 'per_person',
      price: 1_500,
      minGuests: 20,
      isActive: true,
    });
    const profile = await api.submitMyProviderProfile();
    return { ...owner, profile };
  }

  describe('accès', () => {
    it('réservé aux comptes admin', async () => {
      const { api } = await signedUp();
      for (const attempt of [
        () => api.getAdminOverview(),
        () => api.getAdminActivity(),
        () => api.listProvidersToReview(),
        () => api.listAdminProviders({}),
        () => api.listReports(),
        () => api.listUsers({}),
        () => api.getAdminUser(h.id('user-aissatou')),
        () => api.setUserStatus(h.id('user-aissatou'), { status: 'banned', note: 'Pirate !' }),
      ]) {
        expect(await errorOf(attempt())).toMatchObject({ status: 403, code: 'forbidden' });
      }
      const anonymous = await errorOf(h.newClient().getAdminOverview());
      expect(anonymous).toMatchObject({ status: 401, code: 'unauthenticated' });
    });
  });

  describe('vue d’ensemble et activité (A1)', () => {
    it('les chiffres correspondent aux listes', async () => {
      const api = await admin();
      const [overview, toReview, open, users] = await Promise.all([
        api.getAdminOverview(),
        api.listProvidersToReview(),
        api.listReports('open'),
        api.listUsers({}),
      ]);
      expect(overview.providersToReview).toBe(toReview.length);
      expect(overview.openReports).toBe(open.length);
      expect(overview.users).toBe(users.total);
      expect(overview.publishedProviders).toBeGreaterThan(0);
    });

    it('l’activité est triée de la plus récente à la plus ancienne', async () => {
      await signedUp('Zéphyrine');
      const api = await admin();
      const latest = await api.getAdminActivity();
      expect(latest).toHaveLength(10);
      expect(latest[0]).toMatchObject({ type: 'account_created', subject: 'Zéphyrine T.' });
      const dates = latest.map((item) => item.at);
      expect([...dates].sort().reverse()).toEqual(dates);
      expect(await api.getAdminActivity({ limit: 3 })).toHaveLength(3);
    });
  });

  describe('valider les profils (A2)', () => {
    it('demander des corrections, puis valider ; tout est inscrit au journal', async () => {
      const owner = await submittedProvider();
      const api = await admin();
      expect((await api.listProvidersToReview()).map((p) => p.id)).toContain(owner.profile.id);

      const details = await api.getAdminProvider(owner.profile.id);
      expect(details).toMatchObject({
        profile: { id: owner.profile.id, status: 'pending_review' },
        owner: { id: owner.me.id, email: owner.email },
        history: [],
      });
      expect(details.offerings).toHaveLength(1);
      expect(details.media).toHaveLength(3);

      const changes = await api.moderateProvider(owner.profile.id, {
        decision: 'request_changes',
        reason: 'Ajoute une photo de tes plats, merci.',
      });
      expect(changes).toMatchObject({
        status: 'changes_requested',
        rejectionReason: 'Ajoute une photo de tes plats, merci.',
      });
      const twice = await errorOf(
        api.moderateProvider(owner.profile.id, { decision: 'validate', isProVerified: true }),
      );
      expect(twice).toMatchObject({ status: 409, code: 'invalid_status' });

      await owner.api.submitMyProviderProfile();
      const validated = await api.moderateProvider(owner.profile.id, {
        decision: 'validate',
        isProVerified: true,
      });
      // Pas de SIRET : pas de badge « Pro vérifié ».
      expect(validated).toMatchObject({ status: 'published', isProVerified: false });
      expect(validated.rejectionReason).toBeUndefined();

      const { history } = await api.getAdminProvider(owner.profile.id);
      expect(history.map((a) => a.action)).toEqual(['validate_profile', 'request_changes']);
      expect(history[1]).toMatchObject({ note: 'Ajoute une photo de tes plats, merci.' });

      // Page « Prestataires » : le profil passe de « À valider » à « En ligne ».
      const online = await api.listAdminProviders({ tab: 'published', q: owner.email });
      expect(online.items.map((i) => i.profile.id)).toEqual([owner.profile.id]);
      expect(online.counts).toMatchObject({ to_review: 0, published: 1, all: 1 });

      // On remet le profil hors de la recherche (les données de démo ne bougent pas).
      await owner.api.setMyProviderProfilePaused(true);
      const unknown = await errorOf(api.getAdminProvider(h.unknownUserId()));
      expect(unknown).toMatchObject({ status: 404, code: 'provider_not_found' });
    });
  });

  describe('page « Prestataires » (A2 bis)', () => {
    it('onglets, recherche par e-mail du compte, filtre par catégorie (groupe), tri et pagination', async () => {
      const owner = await submittedProvider();
      const api = await admin();

      const toReview = await api.listAdminProviders({ q: owner.email });
      expect(toReview.items).toEqual([
        {
          profile: expect.objectContaining({ id: owner.profile.id, status: 'pending_review' }),
          owner: { firstName: 'Fatou', lastName: 'Test', email: owner.email, status: 'active' },
        },
      ]);
      expect(toReview.counts).toMatchObject({ to_review: 1, published: 0, all: 1 });

      // Un groupe garde ses sous-catégories ; un autre groupe ne le trouve pas.
      const categories = await api.listCategories();
      const sub = categories.find((c) => owner.profile.categoryIds.includes(c.id))!;
      const other = categories.find((c) => !c.parentId && c.id !== sub.parentId)!;
      const inGroup = await api.listAdminProviders({ q: owner.email, categoryId: sub.parentId });
      expect(inGroup.total).toBe(1);
      const elsewhere = await api.listAdminProviders({ q: owner.email, categoryId: other.id });
      expect(elsewhere.counts.all).toBe(0);

      // Tous les onglets : les nombres collent à la vue d'ensemble, le tri par nom est respecté.
      const [overview, all] = await Promise.all([
        api.getAdminOverview(),
        api.listAdminProviders({ tab: 'all', sort: 'name' }),
      ]);
      expect(all.counts.to_review).toBe(overview.providersToReview);
      expect(all.counts.published).toBe(overview.publishedProviders);
      const { counts } = all;
      expect(counts.all).toBeGreaterThanOrEqual(
        counts.to_review +
          counts.published +
          counts.paused +
          counts.changes_requested +
          counts.closed,
      );
      const names = all.items.map((i) => i.profile.displayName);
      expect([...names].sort((a, b) => a.localeCompare(b, 'fr'))).toEqual(names);
      expect(all.items.length).toBeLessThanOrEqual(all.pageSize);

      // On retire le profil de la file (les données de démo ne bougent pas).
      await api.moderateProvider(owner.profile.id, {
        decision: 'reject',
        reason: 'Profil de test.',
      });
    });
  });

  describe('actions sur un prestataire (A2 bis)', () => {
    it('dépublier avec motif, remettre en ligne ; badge seulement avec un SIRET ; tout au journal', async () => {
      const owner = await submittedProvider();
      const api = await admin();
      const id = owner.profile.id;
      await api.moderateProvider(id, { decision: 'validate', isProVerified: false });

      const noSiret = await errorOf(
        api.updateAdminProvider(id, { action: 'set_pro_verified', isProVerified: true }),
      );
      expect(noSiret).toMatchObject({ status: 422, code: 'siret_required' });
      await owner.api.updateMyProviderProfile({ siret: '73282932000074' });
      expect(
        await api.updateAdminProvider(id, { action: 'set_pro_verified', isProVerified: true }),
      ).toMatchObject({ isProVerified: true });
      expect(
        await api.updateAdminProvider(id, { action: 'set_pro_verified', isProVerified: false }),
      ).toMatchObject({ isProVerified: false });

      const unpublished = await api.updateAdminProvider(id, {
        action: 'unpublish',
        reason: 'Photos sans rapport avec le métier.',
      });
      expect(unpublished).toMatchObject({ status: 'suspended' });
      const closed = await api.listAdminProviders({ tab: 'closed', q: owner.email });
      expect(closed.items.map((i) => i.profile.id)).toEqual([id]);
      const again = await errorOf(
        api.updateAdminProvider(id, { action: 'unpublish', reason: 'Encore une fois, non.' }),
      );
      expect(again).toMatchObject({ status: 409, code: 'invalid_status' });

      // Compte suspendu : on ne remet pas le profil en ligne sans réactiver le compte.
      await api.setUserStatus(owner.me.id, { status: 'suspended', note: 'Vérification en cours.' });
      const blocked = await errorOf(api.updateAdminProvider(id, { action: 'republish' }));
      expect(blocked).toMatchObject({ status: 409, code: 'account_not_active' });
      await api.setUserStatus(owner.me.id, { status: 'active', note: 'Vérification faite.' });
      const profile = (await api.getAdminProvider(id)).profile;
      if (profile.status === 'suspended') {
        expect(await api.updateAdminProvider(id, { action: 'republish' })).toMatchObject({
          status: 'published',
        });
      }

      const { history } = await api.getAdminProvider(id);
      expect(history.map((a) => a.action)).toEqual(
        expect.arrayContaining(['verify_pro', 'unverify_pro', 'unpublish_profile']),
      );
      expect(history.find((a) => a.action === 'unpublish_profile')).toMatchObject({
        note: 'Photos sans rapport avec le métier.',
      });

      const forbidden = await errorOf(owner.api.updateAdminProvider(id, { action: 'republish' }));
      expect(forbidden).toMatchObject({ status: 403, code: 'forbidden' });

      // On remet le profil hors de la recherche (les données de démo ne bougent pas).
      await owner.api.setMyProviderProfilePaused(true);
    });
  });

  describe('signalements (A3)', () => {
    it('classer sans suite, puis suspendre le compte signalé', async () => {
      const reporter = await signedUp('Grace');
      const target = await signedUp('Moussa');
      const api = await admin();
      const report = async (details: string) =>
        reporter.api.createReport({
          targetType: 'user',
          targetId: target.me.id,
          reason: 'fraud',
          details,
        });

      const first = await report('Il demande des paiements hors plateforme.');
      const listed = (await api.listReports('open')).find((r) => r.id === first.id);
      expect(listed).toMatchObject({
        reporter: { id: reporter.me.id, firstName: 'Grace' },
        target: {
          label: 'Compte de Moussa T.',
          ownerId: target.me.id,
          ownerName: 'Moussa Test',
          href: `/admin/utilisateurs/${target.me.id}`,
          hidden: false,
        },
      });

      const dismissed = await api.resolveReport(first.id, { outcome: 'dismiss', note: 'RAS' });
      expect(dismissed).toMatchObject({ id: first.id, status: 'dismissed' });
      const again = await errorOf(api.resolveReport(first.id, { outcome: 'dismiss' }));
      expect(again).toMatchObject({ status: 409, code: 'already_resolved' });

      const second = await report('Encore des paiements hors plateforme.');
      const resolved = await api.resolveReport(second.id, { outcome: 'suspend_user' });
      expect(resolved.status).toBe('resolved');
      const { items } = await api.listUsers({ q: target.email });
      expect(items).toMatchObject([{ id: target.me.id, status: 'suspended' }]);
      const blocked = await errorOf(
        h.newClient().signIn({ email: target.email, password: DEMO_PASSWORD }),
      );
      expect(blocked).toMatchObject({ status: 403, code: 'account_inactive' });
    });

    it('masquer un message ; on ne suspend pas un admin', async () => {
      const client = await signedUp('Awa');
      const dakar = await demo('user-saveurs-de-dakar');
      const providerId = (await dakar.getMyProviderProfile()).profile.id;
      const request = await client.api.createQuoteRequest({
        providerId,
        clientType: 'individual',
        eventType: 'birthday',
        eventDate: addDays(today(), 200 + Math.floor(Math.random() * 300)),
        eventCity: 'Paris',
        eventPostalCode: '75019',
        guestCount: 30,
        message: 'Bonjour, un buffet pour un anniversaire, merci beaucoup !',
      });
      const { conversationId } = await client.api.getQuoteRequest(request.id);
      const rude = await dakar.sendMessage(conversationId, { body: 'Message très impoli.' });
      const reported = await client.api.createReport({
        targetType: 'message',
        targetId: rude.id,
        reason: 'inappropriate',
      });

      const api = await admin();
      const listed = (await api.listReports('open')).find((r) => r.id === reported.id);
      expect(listed?.target).toMatchObject({
        excerpt: 'Message très impoli.',
        hidden: false,
      });
      await api.resolveReport(reported.id, { outcome: 'hide_content' });
      const messages = await client.api.listMessages(conversationId);
      expect(messages.find((m) => m.id === rude.id)?.body).toBe(HIDDEN_MESSAGE);
      const after = (await api.listReports('resolved')).find((r) => r.id === reported.id);
      expect(after?.target.hidden).toBe(true);

      const adminMe = await api.getMe();
      const aboutAdmin = await client.api.createReport({
        targetType: 'user',
        targetId: adminMe.id,
        reason: 'other',
      });
      const refused = await errorOf(api.resolveReport(aboutAdmin.id, { outcome: 'suspend_user' }));
      expect(refused).toMatchObject({ status: 422, code: 'cannot_suspend_admin' });
      await api.resolveReport(aboutAdmin.id, { outcome: 'dismiss' });
    });

    it('avertir l’auteur (A3 bis) : message lu à sa prochaine visite, contenu masqué, journal', async () => {
      const client = await signedUp('Awa');
      const dakar = await demo('user-saveurs-de-dakar');
      const providerId = (await dakar.getMyProviderProfile()).profile.id;
      const request = await client.api.createQuoteRequest({
        providerId,
        clientType: 'individual',
        eventType: 'birthday',
        eventDate: addDays(today(), 200 + Math.floor(Math.random() * 300)),
        eventCity: 'Paris',
        eventPostalCode: '75019',
        guestCount: 30,
        message: 'Bonjour, un buffet pour un anniversaire, merci beaucoup !',
      });
      const { conversationId } = await client.api.getQuoteRequest(request.id);
      const rude = await client.api.sendMessage(conversationId, { body: 'Réponse très impolie.' });
      const reported = await dakar.createReport({
        targetType: 'message',
        targetId: rude.id,
        reason: 'inappropriate',
      });
      expect(await client.api.listMyWarnings()).toEqual([]);

      const api = await admin();
      const listed = (await api.listReports('open')).find((r) => r.id === reported.id);
      expect(listed?.target).toMatchObject({ ownerId: client.me.id, ownerWarnings: 0 });

      const tooShort = await errorOf(
        api.resolveReport(reported.id, { outcome: 'warn_user', note: 'Non.' }),
      );
      expect(tooShort).toMatchObject({ status: 400, code: 'invalid_input' });

      const message = 'Merci de rester courtois avec les prestataires.';
      const resolved = await api.resolveReport(reported.id, {
        outcome: 'warn_user',
        note: message,
        hideContent: true,
      });
      expect(resolved.status).toBe('resolved');
      const messages = await client.api.listMessages(conversationId);
      expect(messages.find((m) => m.id === rude.id)?.body).toBe(HIDDEN_MESSAGE);

      // La personne avertie le lit ; personne d'autre.
      const [warning] = await client.api.listMyWarnings();
      expect(warning).toMatchObject({ userId: client.me.id, message });
      expect((await dakar.listMyWarnings()).some((w) => w.message === message)).toBe(false);

      // Côté admin : le nombre d'avertissements à côté de l'auteur, et le journal de sa fiche.
      const again = await dakar.createReport({
        targetType: 'user',
        targetId: client.me.id,
        reason: 'other',
      });
      const next = (await api.listReports('open')).find((r) => r.id === again.id);
      expect(next?.target.ownerWarnings).toBe(1);
      const { history } = await api.getAdminUser(client.me.id);
      expect(history[0]).toMatchObject({ action: 'warn_user', note: message });

      // « J'ai compris » : il ne s'affiche plus.
      await client.api.acknowledgeWarning(warning!.id);
      expect(await client.api.listMyWarnings()).toEqual([]);
      const foreign = await errorOf(dakar.acknowledgeWarning(warning!.id));
      expect(foreign).toMatchObject({ status: 404, code: 'warning_not_found' });

      // On n'avertit pas un admin.
      const adminMe = await api.getMe();
      const aboutAdmin = await client.api.createReport({
        targetType: 'user',
        targetId: adminMe.id,
        reason: 'other',
      });
      const refused = await errorOf(
        api.resolveReport(aboutAdmin.id, { outcome: 'warn_user', note: message }),
      );
      expect(refused).toMatchObject({ status: 422, code: 'cannot_warn_admin' });
      await api.resolveReport(aboutAdmin.id, { outcome: 'dismiss' });
      await api.resolveReport(again.id, { outcome: 'dismiss' });
    });
  });

  describe('fiche d’un compte (A4 bis)', () => {
    it('client : demandes envoyées, événements, signalements faits ; prestataire : demandes reçues, signalements visant sa fiche', async () => {
      const api = await admin();
      const aissatou = await api.getAdminUser(h.id('user-aissatou'));
      expect(aissatou.user.id).toBe(h.id('user-aissatou'));
      expect(aissatou.provider).toBeUndefined();
      const { activity } = aissatou;
      expect(activity.quoteRequestCount).toBeGreaterThan(0);
      expect(activity.quoteRequests.length).toBe(Math.min(activity.quoteRequestCount, 5));
      const created = activity.quoteRequests.map((r) => r.createdAt);
      expect([...created].sort().reverse()).toEqual(created);
      expect(activity.eventCount).toBeGreaterThan(0);
      expect(activity.events.length).toBe(Math.min(activity.eventCount, 5));
      // Côté client, l'autre partie est un prestataire.
      const first = activity.quoteRequests[0]!.counterpart;
      expect((await api.listAdminProviders({ tab: 'all', q: first })).total).toBeGreaterThan(0);

      const claire = await api.getAdminUser(h.id('user-claire'));
      expect(claire.reports.filed).toEqual([
        expect.objectContaining({ reason: 'other', status: 'open' }),
      ]);
      expect(claire.reports.filed[0]!.label).toContain('Le Mafé Truck');

      const mafe = (await api.listAdminProviders({ tab: 'all', q: 'Le Mafé Truck' })).items[0]!;
      const owner = await api.getAdminUser(mafe.profile.userId);
      expect(owner.provider).toMatchObject({ id: mafe.profile.id, displayName: 'Le Mafé Truck' });
      expect(owner.reports.against.map((r) => r.id)).toContain(claire.reports.filed[0]!.id);
      expect(owner.activity.eventCount).toBe(0);
    });

    it('journal du compte avec le nom de l’admin ; 404 pour un compte inconnu', async () => {
      const target = await signedUp('Rokia');
      const api = await admin();
      await api.setUserStatus(target.me.id, { status: 'suspended', note: 'Vérification.' });
      await api.setUserStatus(target.me.id, { status: 'active', note: 'Tout est en ordre.' });
      const details = await api.getAdminUser(target.me.id);
      expect(details.history.map((a) => a.action)).toEqual(['reactivate_user', 'suspend_user']);
      expect(details.history[0]).toMatchObject({ note: 'Tout est en ordre.' });
      const adminMe = await api.getMe();
      expect(details.history[0]!.adminName).toBe(`${adminMe.firstName} ${adminMe.lastName}`);
      expect(details.activity).toEqual({
        quoteRequestCount: 0,
        bookingCount: 0,
        eventCount: 0,
        quoteRequests: [],
        events: [],
      });
      expect(details.reviewCount).toBe(0);

      const unknown = await errorOf(api.getAdminUser(h.unknownUserId()));
      expect(unknown).toMatchObject({ status: 404, code: 'user_not_found' });
    });
  });

  describe('comptes (A4)', () => {
    it('onglets par type avec leur nombre, filtre de statut, tri par date ou par nom (A4 bis)', async () => {
      const provider = await signedUp('Zélie', 'provider');
      const client = await signedUp('Yanis');
      const api = await admin();

      const byEmail = await api.listUsers({ q: provider.email });
      expect(byEmail.counts).toEqual({ all: 1, client: 0, provider: 1, admin: 0 });
      expect((await api.listUsers({ q: provider.email, type: 'client' })).total).toBe(0);
      expect((await api.listUsers({ q: provider.email, type: 'provider' })).items[0]).toMatchObject(
        {
          id: provider.me.id,
          accountType: 'provider',
        },
      );

      const admins = await api.listUsers({ type: 'admin' });
      expect(admins.total).toBeGreaterThan(0);
      expect(admins.items.every((u) => u.isAdmin)).toBe(true);

      // Plus récents d'abord (par défaut) ; par nom sur demande.
      const recent = await api.listUsers({ q: 'Test' });
      const dates = recent.items.map((u) => u.createdAt);
      expect([...dates].sort().reverse()).toEqual(dates);
      // Par nom : la page est rangée par nom puis prénom (la base peut contenir d'autres comptes « Test »).
      const byName = await api.listUsers({ sort: 'name' });
      const keys = byName.items.map((u) => [u.lastName, u.firstName] as const);
      const sorted = [...keys].sort(
        (a, b) => a[0].localeCompare(b[0], 'fr') || a[1].localeCompare(b[1], 'fr'),
      );
      expect(keys).toEqual(sorted);

      await api.setUserStatus(client.me.id, { status: 'suspended', note: 'Test des filtres.' });
      expect((await api.listUsers({ q: client.email, status: 'suspended' })).total).toBe(1);
      expect((await api.listUsers({ q: client.email, status: 'active' })).total).toBe(0);
      expect((await api.listUsers({ q: provider.email, status: 'suspended' })).total).toBe(0);
    });

    it('recherche sans accents ; bannir puis réactiver, avec le journal', async () => {
      const target = await signedUp('Éloïse');
      const api = await admin();
      const found = await api.listUsers({ q: 'eloise' });
      expect(found.items.map((u) => u.id)).toContain(target.me.id);
      expect(found).toMatchObject({ page: 1, pageSize: 20 });

      const banned = await api.setUserStatus(target.me.id, {
        status: 'banned',
        note: 'Faux profil.',
      });
      expect(banned).toMatchObject({ id: target.me.id, status: 'banned' });
      const reactivated = await api.setUserStatus(target.me.id, {
        status: 'active',
        note: 'Erreur de ma part.',
      });
      expect(reactivated.status).toBe('active');

      const activity = await api.getAdminActivity({ limit: 5 });
      expect(activity.slice(0, 2)).toMatchObject([
        { type: 'moderation', action: 'reactivate_user', subject: 'Éloïse T.' },
        { type: 'moderation', action: 'ban_user', subject: 'Éloïse T.' },
      ]);

      const adminMe = await api.getMe();
      const self = await errorOf(
        api.setUserStatus(adminMe.id, { status: 'suspended', note: 'Test' }),
      );
      expect(self).toMatchObject({ status: 422, code: 'cannot_suspend_admin' });
      const unknown = await errorOf(
        api.setUserStatus(h.unknownUserId(), { status: 'suspended', note: 'Test' }),
      );
      expect(unknown).toMatchObject({ status: 404, code: 'user_not_found' });
    });
  });
}
