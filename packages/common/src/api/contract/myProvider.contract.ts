import { describe, expect, it } from 'vitest';
import { DEMO_PASSWORD } from '../../schemas';
import type { OfferingInput } from '../../types';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);
const photo = (n: number) => ({
  type: 'image' as const,
  url: `https://picsum.photos/seed/contrat-${n}/1200/800`,
});
/** Un petit PNG (1 × 1 pixel), comme ce que le formulaire envoie quand on choisit un fichier. */
const PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

/**
 * Espace prestataire (S4). Chaque scénario qui crée un profil part d'un compte NEUF
 * (inscription + code) ; ceux qui touchent au prestataire de démo remettent tout en place.
 */
export function myProviderContract(h: ContractHarness) {
  async function newUser(firstName = 'Fatou'): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('pro');
    await api.signUp({
      firstName,
      lastName: 'Diop',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
      accountType: 'provider',
    });
    await api.verifyOtp({ email, code: await h.lastCode(email), purpose: 'sign-up' });
    return api;
  }

  async function newProvider(): Promise<ApiClient> {
    const api = await newUser();
    await api.startProviderOnboarding();
    return api;
  }

  async function demoProvider(): Promise<ApiClient> {
    const api = h.newClient();
    await api.signInAsDemo(h.id('user-saveurs-de-dakar'));
    return api;
  }

  async function aCategoryId(api: ApiClient): Promise<string> {
    const categories = await api.listCategories();
    return categories.find((c) => c.parentId)!.id;
  }

  async function offering(api: ApiClient, extra: Partial<OfferingInput> = {}) {
    return {
      categoryId: await aCategoryId(api),
      title: 'Gâteau d’anniversaire',
      description: '',
      pricingType: 'per_person',
      price: 450,
      minGuests: 20,
      isActive: true,
      ...extra,
    } satisfies OfferingInput;
  }

  describe('onboarding', () => {
    it('« Créer mon profil » : un brouillon pour un compte prestataire (règle n° 1)', async () => {
      const api = await newUser('Fatou');
      const before = await errorOf(api.getMyProviderProfile());
      expect(before).toMatchObject({ status: 404, code: 'no_provider_profile' });

      const profile = await api.startProviderOnboarding();
      expect(profile).toMatchObject({ status: 'draft', onboardingStep: 1, isProVerified: false });
      expect(profile.slug).toMatch(/^fatou-diop(-\d+)?$/);
      expect(await api.getMe()).toMatchObject({ accountType: 'provider' });
      // Deuxième appel : le même profil.
      expect((await api.startProviderOnboarding()).id).toBe(profile.id);
      await expect(api.getMyProviderProfile()).resolves.toMatchObject({
        profile: { id: profile.id },
        offerings: [],
        media: [],
      });
    });

    it('sans session : 401', async () => {
      const error = await errorOf(h.newClient().startProviderOnboarding());
      expect(error).toMatchObject({ status: 401, code: 'unauthenticated' });
    });

    it('enregistre étape par étape ; l’adresse suit le nom du brouillon', async () => {
      const api = await newProvider();
      const name = `Délices ${Math.random().toString(36).slice(2, 7)}`;
      const saved = await api.updateMyProviderProfile({
        displayName: name,
        siret: '123 456 789 00012',
        city: 'Lyon',
        onboardingStep: 2,
      });
      expect(saved).toMatchObject({
        displayName: name,
        slug: name.toLowerCase().replace('é', 'e').replace(' ', '-'),
        siret: '12345678900012',
        city: 'Lyon',
        onboardingStep: 2,
      });
      const invalid = await errorOf(api.updateMyProviderProfile({ siret: '123' }));
      expect(invalid).toMatchObject({ status: 400, code: 'invalid_input' });
    });

    it('position de la ville : enregistrée, gardée, puis effacée si la ville change sans elle', async () => {
      const api = await newProvider();
      const paris = { lat: 48.8534, lng: 2.3488 };
      const saved = await api.updateMyProviderProfile({
        city: 'Paris',
        postalCode: '75011',
        location: paris,
      });
      expect(saved.location).toEqual(paris);
      const sameCity = await api.updateMyProviderProfile({ city: 'Paris', travelRadiusKm: 50 });
      expect(sameCity.location).toEqual(paris);
      const moved = await api.updateMyProviderProfile({ city: 'Lyon', postalCode: '69001' });
      expect(moved.location).toBeUndefined();
    });

    it('types d’événements acceptés : vides au départ, modifiables', async () => {
      const api = await newProvider();
      expect((await api.getMyProviderProfile()).profile.eventTypes).toEqual([]);
      const saved = await api.updateMyProviderProfile({ eventTypes: ['wedding', 'baptism'] });
      expect(saved.eventTypes).toEqual(['wedding', 'baptism']);
      const invalid = await errorOf(
        api.updateMyProviderProfile({ eventTypes: ['party'] as unknown as ['wedding'] }),
      );
      expect(invalid).toMatchObject({ status: 400, code: 'invalid_input' });
    });
  });

  describe('envoi en validation (règle n° 2)', () => {
    it('refusé tant que le profil est incomplet', async () => {
      const api = await newProvider();
      const error = await errorOf(api.submitMyProviderProfile());
      expect(error).toMatchObject({ status: 422, code: 'incomplete_profile' });
      expect(error.message).toContain('Choisis au moins une catégorie');
      expect(error.message).toContain('Ajoute encore 3 photos (3 minimum)');
    });

    it('profil complet → en attente de validation, puis plus de renvoi possible', async () => {
      const api = await newProvider();
      await api.updateMyProviderProfile({ categoryIds: [await aCategoryId(api)], city: 'Paris' });
      for (const n of [1, 2, 3]) await api.addMedia(photo(n));
      await api.createOffering(await offering(api));

      const submitted = await api.submitMyProviderProfile();
      expect(submitted.status).toBe('pending_review');
      const again = await errorOf(api.submitMyProviderProfile());
      expect(again).toMatchObject({ status: 409, code: 'invalid_status' });
    });
  });

  describe('pause', () => {
    it('un brouillon ne peut pas être mis en pause', async () => {
      const api = await newProvider();
      const error = await errorOf(api.setMyProviderProfilePaused(true));
      expect(error).toMatchObject({ status: 409, code: 'invalid_status' });
    });

    it('le prestataire publié se met en pause puis se réactive', async () => {
      const api = await demoProvider();
      try {
        expect((await api.setMyProviderProfilePaused(true)).status).toBe('paused');
        const twice = await errorOf(api.setMyProviderProfilePaused(true));
        expect(twice).toMatchObject({ status: 409, code: 'invalid_status' });
      } finally {
        expect((await api.setMyProviderProfilePaused(false)).status).toBe('published');
      }
    });
  });

  describe('formules', () => {
    it('le prix « à partir de » suit les formules actives', async () => {
      const api = await newProvider();
      const created = await api.createOffering(await offering(api));
      expect(created).toMatchObject({ pricingType: 'per_person', price: 450, minGuests: 20 });
      // 4,50 € × 20 invités minimum.
      expect((await api.getMyProviderProfile()).profile.priceFrom).toBe(9000);

      const updated = await api.updateOffering(created.id, {
        ...(await offering(api)),
        pricingType: 'on_quote',
        price: undefined,
        minGuests: undefined,
      });
      expect(updated.price).toBeUndefined();
      expect(updated.minGuests).toBeUndefined();
      expect((await api.getMyProviderProfile()).profile.priceFrom).toBeUndefined();

      await api.createOffering(await offering(api, { pricingType: 'fixed', price: 30_000 }));
      expect((await api.getMyProviderProfile()).profile.priceFrom).toBe(30_000);

      await api.deleteOffering(created.id);
      const { offerings } = await api.getMyProviderProfile();
      expect(offerings.map((o) => o.price)).toEqual([30_000]);
    });

    it('refuse une catégorie inconnue et une saisie invalide', async () => {
      const api = await newProvider();
      const unknown = await errorOf(
        api.createOffering({ ...(await offering(api)), categoryId: h.unknownUserId() }),
      );
      expect(unknown).toMatchObject({ status: 400, code: 'invalid_input' });
      const invalid = await errorOf(
        api.createOffering({ ...(await offering(api)), price: undefined }),
      );
      expect(invalid).toMatchObject({ status: 400, code: 'invalid_input' });
    });

    it('on ne touche pas aux formules d’un autre prestataire', async () => {
      const api = await newProvider();
      const other = await h.newClient().getProviderBySlug('saveurs-de-dakar');
      const target = other.offerings[0]!.id;
      const update = await errorOf(api.updateOffering(target, await offering(api)));
      expect(update).toMatchObject({ status: 404, code: 'offering_not_found' });
      const remove = await errorOf(api.deleteOffering(target));
      expect(remove).toMatchObject({ status: 404, code: 'offering_not_found' });
    });

    it('sans profil prestataire : 404', async () => {
      const api = await newUser();
      const error = await errorOf(api.createOffering(await offering(api)));
      expect(error).toMatchObject({ status: 404, code: 'no_provider_profile' });
    });
  });

  describe('photos', () => {
    it('la première photo sert de couverture, la suivante la remplace', async () => {
      const api = await newProvider();
      const first = await api.addMedia(photo(1));
      const second = await api.addMedia(photo(2));
      expect([first.order, second.order]).toEqual([0, 1]);
      expect((await api.getMyProviderProfile()).profile.coverUrl).toBe(first.url);

      await api.deleteMedia(first.id);
      const after = await api.getMyProviderProfile();
      expect(after.profile.coverUrl).toBe(second.url);
      expect(after.media.map((m) => m.id)).toEqual([second.id]);

      await api.deleteMedia(second.id);
      expect((await api.getMyProviderProfile()).profile.coverUrl).toBeUndefined();
      const missing = await errorOf(api.deleteMedia(second.id));
      expect(missing).toMatchObject({ status: 404, code: 'media_not_found' });
    });

    it('accepte une photo choisie sur l’appareil (fichier)', async () => {
      const api = await newProvider();
      const media = await api.addMedia({ type: 'image', url: PNG_DATA_URL });
      expect(() => new URL(media.url)).not.toThrow();
      const { media: gallery } = await api.getMyProviderProfile();
      expect(gallery.map((m) => m.url)).toEqual([media.url]);
      await api.deleteMedia(media.id);
    });

    it('20 photos maximum', async () => {
      const api = await newProvider();
      for (let n = 0; n < 20; n++) await api.addMedia(photo(n));
      const error = await errorOf(api.addMedia(photo(21)));
      expect(error).toMatchObject({ status: 409, code: 'gallery_full' });
    });
  });

  describe('agenda', () => {
    it('bloquer puis débloquer une date', async () => {
      const api = await demoProvider();
      // Loin dans le futur, pour ne pas croiser les dates du jeu de démo NI celles des tests de réservation
      // (`bookings.contract.ts` bloque des dates de 120 à 550 jours, au même prestataire, en parallèle).
      const date = addDays(today(), 600 + Math.floor(Math.random() * 60));
      const blocked = await api.blockDate(date);
      try {
        expect(blocked).toMatchObject({ date, reason: 'manual' });
        const list = await api.listMyUnavailabilities({ from: date, to: date });
        expect(list.map((u) => u.id)).toEqual([blocked.id]);
        const twice = await errorOf(api.blockDate(date));
        expect(twice).toMatchObject({ status: 409, code: 'already_blocked' });
      } finally {
        await api.unblockDate(blocked.id);
      }
      expect(await api.listMyUnavailabilities({ from: date, to: date })).toEqual([]);
    });

    it('refuse une date passée ou mal écrite', async () => {
      const api = await demoProvider();
      const past = await errorOf(api.blockDate(addDays(today(), -1)));
      expect(past).toMatchObject({ status: 422, code: 'date_in_past' });
      const invalid = await errorOf(api.blockDate('demain'));
      expect(invalid).toMatchObject({ status: 400, code: 'invalid_input' });
    });

    it('une date réservée ne se débloque pas ici', async () => {
      const api = await demoProvider();
      const list = await api.listMyUnavailabilities({ from: '2000-01-01', to: '2100-01-01' });
      const booked = list.find((u) => u.reason === 'booking')!;
      const error = await errorOf(api.unblockDate(booked.id));
      expect(error).toMatchObject({ status: 409, code: 'booked_date' });
      const unknown = await errorOf(api.unblockDate(h.unknownUserId()));
      expect(unknown).toMatchObject({ status: 404, code: 'not_found' });
    });

    it('réservé aux prestataires', async () => {
      const api = h.newClient();
      await api.signInAsDemo(h.id('user-aissatou'));
      const error = await errorOf(api.listMyUnavailabilities({ from: today(), to: today() }));
      expect(error).toMatchObject({ status: 403, code: 'not_provider' });
    });
  });
}
