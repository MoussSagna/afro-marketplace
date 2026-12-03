import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import {
  isoDateSchema,
  mediaInputSchema,
  offeringInputSchema,
  updateProviderProfileInputSchema,
} from '../../schemas';
import type { MediaInput, OfferingInput, UpdateProviderProfileInput } from '../../types';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import {
  toMedia,
  toOffering,
  toProviderProfile,
  toUnavailability,
  type MediaRow,
  type OfferingRow,
  type ProviderProfileRow,
  type UnavailabilityRow,
} from './mappers';

export type MyProviderApi = Pick<
  ApiClient,
  | 'getMyProviderProfile'
  | 'startProviderOnboarding'
  | 'updateMyProviderProfile'
  | 'submitMyProviderProfile'
  | 'setMyProviderProfilePaused'
  | 'createOffering'
  | 'updateOffering'
  | 'deleteOffering'
  | 'addMedia'
  | 'deleteMedia'
  | 'listMyUnavailabilities'
  | 'blockDate'
  | 'unblockDate'
>;

/** Le dossier de Supabase Storage où vont les photos des prestataires (public en lecture). */
export const PROVIDER_MEDIA_BUCKET = 'provider-media';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Mêmes erreurs que le faux serveur (mocks/handlers/myProvider.ts et bookings.ts).
const noProfile = () =>
  new ApiError(404, 'Pas encore de profil prestataire.', 'no_provider_profile');
const notProvider = () => new ApiError(403, 'Réservé aux prestataires.', 'not_provider');
const offeringNotFound = () => new ApiError(404, 'Formule introuvable.', 'offering_not_found');
const mediaNotFound = () => new ApiError(404, 'Photo introuvable.', 'media_not_found');
const unknownCategory = () => new ApiError(400, 'Catégorie inconnue.', 'invalid_input');

/** La photo choisie dans le formulaire arrive en « data URL » : on la transforme en fichier. */
function dataUrlToFile(dataUrl: string): { bytes: Uint8Array; contentType: string; ext: string } {
  const match = /^data:([^;,]+);base64,(.*)$/s.exec(dataUrl);
  if (!match) throw new ApiError(400, 'Photo illisible.', 'invalid_input');
  const contentType = match[1]!;
  const binary = atob(match[2]!);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const ext = contentType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'bin';
  return { bytes, contentType, ext };
}

/**
 * S4 : l'espace du prestataire connecté. Profil (onboarding, modification), envoi en
 * validation et pause (fonctions SQL), formules, photos (fichiers dans Supabase Storage)
 * et agenda. Les règles d'accès de la base garantissent qu'on ne touche qu'à SON profil.
 */
export function myProviderApi(supabase: SupabaseClient): MyProviderApi {
  /** Le profil du connecté, ou null (pas connecté, ou pas encore prestataire). */
  async function findMine(): Promise<ProviderProfileRow | null> {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) return null;
    const { data, error } = await supabase
      .from('provider_profiles')
      .select('*')
      .eq('user_id', auth.session.user.id)
      .maybeSingle<ProviderProfileRow>();
    if (error) throw fromDbError(error);
    return data;
  }

  async function mine(): Promise<ProviderProfileRow> {
    const profile = await findMine();
    if (!profile) throw noProfile();
    return profile;
  }

  /** Les fonctions SQL renvoient la ligne du profil. */
  async function callProfileFunction(name: string, args?: Record<string, unknown>) {
    const { data, error } = await supabase.rpc(name, args).single<ProviderProfileRow>();
    if (error) throw fromDbError(error);
    return toProviderProfile(data);
  }

  /** Une formule du prestataire connecté (les règles d'accès cachent celles des autres). */
  async function myOffering(offeringId: string): Promise<OfferingRow> {
    const profile = await mine();
    if (!UUID.test(offeringId)) throw offeringNotFound();
    const { data, error } = await supabase
      .from('offerings')
      .select('*')
      .eq('id', offeringId)
      .eq('provider_id', profile.id)
      .maybeSingle<OfferingRow>();
    if (error) throw fromDbError(error);
    if (!data) throw offeringNotFound();
    return data;
  }

  /** Les colonnes d'une formule ; un champ facultatif absent est effacé (null). */
  function offeringColumns(input: OfferingInput) {
    return {
      category_id: input.categoryId,
      title: input.title,
      description: input.description,
      pricing_type: input.pricingType,
      price: input.price ?? null,
      duration_minutes: input.durationMinutes ?? null,
      min_guests: input.minGuests ?? null,
      max_guests: input.maxGuests ?? null,
      is_active: input.isActive,
    };
  }

  function offeringError(error: PostgrestError) {
    // 23503 : la catégorie n'existe pas ; 22P02 : identifiant mal formé.
    if (error.code === '23503' || error.code === '22P02') return unknownCategory();
    return fromDbError(error);
  }

  async function providerForAgenda(): Promise<ProviderProfileRow> {
    const profile = await findMine();
    if (!profile) throw notProvider();
    return profile;
  }

  /** Dépose la photo dans Storage (si c'est un fichier) et renvoie son adresse publique. */
  async function storeFile(providerId: string, url: string): Promise<string> {
    if (!url.startsWith('data:')) return url;
    const { bytes, contentType, ext } = dataUrlToFile(url);
    const path = `${providerId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from(PROVIDER_MEDIA_BUCKET)
      .upload(path, bytes, { contentType });
    if (error) throw new ApiError(400, 'L’envoi de la photo a échoué.', 'upload_failed');
    return supabase.storage.from(PROVIDER_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  /** Le chemin du fichier dans Storage, si la photo y est rangée (sinon null). */
  function storagePath(url: string): string | null {
    const marker = `/storage/v1/object/public/${PROVIDER_MEDIA_BUCKET}/`;
    const at = url.indexOf(marker);
    return at === -1 ? null : decodeURIComponent(url.slice(at + marker.length));
  }

  return {
    async getMyProviderProfile() {
      const profile = await mine();
      const [offerings, media] = await Promise.all([
        supabase
          .from('offerings')
          .select('*')
          .eq('provider_id', profile.id)
          .order('created_at')
          .order('id'),
        supabase.from('media').select('*').eq('provider_id', profile.id).order('position'),
      ]);
      if (offerings.error) throw fromDbError(offerings.error);
      if (media.error) throw fromDbError(media.error);
      return {
        profile: toProviderProfile(profile),
        offerings: (offerings.data as OfferingRow[]).map(toOffering),
        media: (media.data as MediaRow[]).map(toMedia),
      };
    },

    async startProviderOnboarding() {
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) throw unauthenticated();
      return callProfileFunction('start_provider_onboarding');
    },

    async updateMyProviderProfile(input: UpdateProviderProfileInput) {
      const profile = await mine();
      const data = parseInput(updateProviderProfileInputSchema, input);
      const columns: Record<string, unknown> = {};
      const names: Record<keyof UpdateProviderProfileInput, string> = {
        displayName: 'display_name',
        bio: 'bio',
        coverUrl: 'cover_url',
        legalType: 'legal_type',
        siret: 'siret',
        categoryIds: 'category_ids',
        culturalOriginIds: 'cultural_origin_ids',
        languages: 'languages',
        city: 'city',
        postalCode: 'postal_code',
        travelRadiusKm: 'travel_radius_km',
        maxBookingsPerDay: 'max_bookings_per_day',
        cancellationPolicy: 'cancellation_policy',
        onboardingStep: 'onboarding_step',
      };
      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined) columns[names[key as keyof UpdateProviderProfileInput]] = value;
      }
      if (Object.keys(columns).length === 0) return toProviderProfile(profile);
      const { data: row, error } = await supabase
        .from('provider_profiles')
        .update(columns)
        .eq('id', profile.id)
        .select('*')
        .single<ProviderProfileRow>();
      if (error) throw fromDbError(error);
      return toProviderProfile(row);
    },

    submitMyProviderProfile: () => callProfileFunction('submit_my_provider_profile'),

    async setMyProviderProfilePaused(paused) {
      if (typeof paused !== 'boolean') {
        throw new ApiError(400, 'Indique s’il faut mettre en pause ou réactiver.', 'invalid_input');
      }
      return callProfileFunction('set_my_provider_paused', { p_paused: paused });
    },

    async createOffering(input) {
      const profile = await mine();
      const data = parseInput(offeringInputSchema, input);
      const { data: row, error } = await supabase
        .from('offerings')
        .insert({ provider_id: profile.id, ...offeringColumns(data) })
        .select('*')
        .single<OfferingRow>();
      if (error) throw offeringError(error);
      return toOffering(row);
    },

    async updateOffering(offeringId, input) {
      const offering = await myOffering(offeringId);
      const data = parseInput(offeringInputSchema, input);
      const { data: row, error } = await supabase
        .from('offerings')
        .update(offeringColumns(data))
        .eq('id', offering.id)
        .select('*')
        .single<OfferingRow>();
      if (error) throw offeringError(error);
      return toOffering(row);
    },

    async deleteOffering(offeringId) {
      const offering = await myOffering(offeringId);
      const { error } = await supabase.from('offerings').delete().eq('id', offering.id);
      if (error) throw fromDbError(error);
    },

    async addMedia(input: MediaInput) {
      const profile = await mine();
      const data = parseInput(mediaInputSchema, input);
      const url = await storeFile(profile.id, data.url);
      const { data: row, error } = await supabase
        .from('media')
        .insert({ provider_id: profile.id, type: data.type, url, caption: data.caption ?? null })
        .select('*')
        .single<MediaRow>();
      if (error) {
        // La ligne n'a pas été créée (galerie pleine…) : on retire le fichier déposé.
        const path = storagePath(url);
        if (path && url !== data.url) {
          await supabase.storage.from(PROVIDER_MEDIA_BUCKET).remove([path]);
        }
        throw fromDbError(error);
      }
      return toMedia(row);
    },

    async deleteMedia(mediaId) {
      const profile = await mine();
      if (!UUID.test(mediaId)) throw mediaNotFound();
      const { data: row, error } = await supabase
        .from('media')
        .delete()
        .eq('id', mediaId)
        .eq('provider_id', profile.id)
        .select('*')
        .maybeSingle<MediaRow>();
      if (error) throw fromDbError(error);
      if (!row) throw mediaNotFound();
      const path = storagePath(row.url);
      if (path) await supabase.storage.from(PROVIDER_MEDIA_BUCKET).remove([path]);
    },

    async listMyUnavailabilities(range) {
      const profile = await providerForAgenda();
      const { data, error } = await supabase
        .from('unavailabilities')
        .select('*')
        .eq('provider_id', profile.id)
        .gte('date', range.from)
        .lte('date', range.to)
        .order('date')
        .order('created_at');
      if (error) throw fromDbError(error);
      return (data as UnavailabilityRow[]).map(toUnavailability);
    },

    async blockDate(date) {
      const profile = await providerForAgenda();
      if (!isoDateSchema.safeParse(date).success) {
        throw new ApiError(400, 'Date invalide.', 'invalid_input');
      }
      const { data, error } = await supabase
        .from('unavailabilities')
        .insert({ provider_id: profile.id, date, reason: 'manual' })
        .select('*')
        .single<UnavailabilityRow>();
      if (error) throw fromDbError(error);
      return toUnavailability(data);
    },

    async unblockDate(unavailabilityId) {
      const profile = await providerForAgenda();
      const notFound = new ApiError(404, 'Date introuvable.', 'not_found');
      if (!UUID.test(unavailabilityId)) throw notFound;
      const { data: target, error } = await supabase
        .from('unavailabilities')
        .select('*')
        .eq('id', unavailabilityId)
        .eq('provider_id', profile.id)
        .maybeSingle<UnavailabilityRow>();
      if (error) throw fromDbError(error);
      if (!target) throw notFound;
      // Une date prise par une réservation se libère en annulant la réservation, pas ici.
      if (target.reason !== 'manual') {
        throw new ApiError(
          409,
          'Cette date est réservée : annule la réservation pour la libérer.',
          'booked_date',
        );
      }
      const removed = await supabase.from('unavailabilities').delete().eq('id', target.id);
      if (removed.error) throw fromDbError(removed.error);
    },
  };
}
