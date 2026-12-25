import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ApiError, type ApiClient } from '../ApiClient';
import { accountsApi } from './accounts';
import { adminApi } from './admin';
import { bookingsApi } from './bookings';
import { catalogueApi } from './catalogue';
import { eventsApi } from './events';
import { eventChecklistApi } from './eventChecklist';
import { eventFinancesApi } from './eventFinances';
import { eventGuestsApi } from './eventGuests';
import { eventNeedsApi } from './eventNeeds';
import { favoritesApi } from './favorites';
import { pushDevicesApi } from './pushDevices';
import { myProviderApi } from './myProvider';
import { requestsApi } from './requests';
import { reviewsApi } from './reviews';
import { withNotImplemented } from './withNotImplemented';

export interface SupabaseConfig {
  /** Ex. http://127.0.0.1:54321 en local, https://xxxx.supabase.co pour un vrai projet. */
  url: string;
  /** La clé PUBLIQUE (« publishable » / anon). Jamais la clé secrète dans le site ou l'app. */
  publishableKey: string;
}

/** Où garder la session : le localStorage du navigateur par défaut, AsyncStorage sur le téléphone. */
export interface SessionStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

export interface CreateSupabaseOptions {
  /** Garder la session après un rechargement (true par défaut, false dans les tests). */
  persistSession?: boolean;
  /** L'app mobile passe AsyncStorage (S11b) ; le site garde le localStorage. */
  storage?: SessionStorage;
}

/** Le client Supabase brut (supabase-js), partagé par toutes les opérations. */
export function createSupabase(
  { url, publishableKey }: SupabaseConfig,
  options: CreateSupabaseOptions = {},
): SupabaseClient {
  return createClient(url, publishableKey, {
    auth: {
      persistSession: options.persistSession ?? true,
      // PKCE : au retour de Google, l'adresse porte un code (?code=…) que l'app échange
      // contre une session (completeGoogleSignIn), au lieu d'un jeton visible dans l'adresse.
      flowType: 'pkce',
      ...(options.storage && {
        storage: options.storage,
        // Pas d'adresse de page à lire sur un téléphone (liens de connexion du navigateur).
        detectSessionInUrl: false,
      }),
    },
  });
}

/** Les opérations écrites pour Supabase, domaine par domaine (une PR S2 → S10 chacune). */
export function supabaseOperations(supabase: SupabaseClient): Partial<ApiClient> {
  return {
    ...accountsApi(supabase), // S2 : comptes et connexion
    ...catalogueApi(supabase), // S3 : catalogue et recherche (lecture)
    ...myProviderApi(supabase), // S4 : espace prestataire (profil, formules, photos, agenda)
    ...requestsApi(supabase), // S5 : demandes de devis et messagerie (temps réel)
    ...bookingsApi(supabase), // S6 : devis, réservations, tableau de bord
    ...reviewsApi(supabase), // S7 : avis et signalements
    ...eventsApi(supabase), // S8 : planificateur d'événements
    ...adminApi(supabase), // S9 : administration
    ...favoritesApi(supabase), // S10b : favoris du compte
    ...eventChecklistApi(supabase), // Checklist d'un événement (25/12/2026)
    ...eventFinancesApi(supabase), // Budget détaillé d'un événement (25/12/2026)
    ...eventGuestsApi(supabase), // Invités d'un événement (17/12/2026)
    ...eventNeedsApi(supabase), // Besoins publiés et propositions (24/12/2026)
    ...pushDevicesApi(supabase), // Téléphones prévenus par notification push (24/12/2026)
  };
}

/**
 * L'implémentation Supabase de l'ApiClient. Depuis S10, toutes les opérations sont écrites
 * (un test le vérifie) ; une opération ajoutée plus tard à l'ApiClient rejetterait avec
 * « not_implemented » tant qu'elle n'est pas branchée. Les écrans, eux, ne changent pas.
 */
export function createSupabaseApiClient(supabase: SupabaseClient): ApiClient {
  return withNotImplemented(supabaseOperations(supabase));
}

/**
 * Vérifie que le site ou l'app parle bien à la base (fonction SQL `ping`, migration du socle).
 * Rejette avec une ApiError 503 sinon.
 */
export async function pingSupabase(supabase: SupabaseClient): Promise<void> {
  const { data, error } = await supabase.rpc('ping');
  if (error || data !== 'pong') {
    throw new ApiError(
      503,
      `Supabase ne répond pas : ${error?.message ?? 'réponse inattendue'}`,
      'supabase_unreachable',
    );
  }
}
