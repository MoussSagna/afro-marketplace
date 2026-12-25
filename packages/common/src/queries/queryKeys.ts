import type { Side } from '../api';
import type {
  AdminProviderQuery,
  AdminUserQuery,
  ProviderSearchFilters,
  ReportStatus,
} from '../types';

/**
 * Les « clés de cache » de TanStack Query, rangées au même endroit.
 * Après une modification (ex. accepter un devis), on invalide une clé
 * et TanStack Query recharge tout seul les écrans concernés.
 */
export const queryKeys = {
  auth: {
    demoAccounts: ['auth', 'demo-accounts'] as const,
    me: ['auth', 'me'] as const,
    /** Les avertissements de l'équipe pas encore lus (A3 bis). */
    warnings: ['auth', 'warnings'] as const,
  },
  categories: ['categories'] as const,
  /** Autocomplétion des villes (API Géo). */
  communes: (text: string, limit: number) => ['communes', text.toLowerCase(), limit] as const,
  /** Centre d'une ville (API Géo), pour la zone de déplacement. */
  cityCenter: (city: string) => ['city-center', city.trim().toLowerCase()] as const,
  culturalOrigins: ['cultural-origins'] as const,
  providers: {
    all: ['providers'] as const,
    featured: () => [...queryKeys.providers.all, 'featured'] as const,
    search: (filters: ProviderSearchFilters) =>
      [...queryKeys.providers.all, 'search', filters] as const,
    /** La même recherche, chargée page après page (liste qui défile, sur mobile). */
    searchPages: (filters: ProviderSearchFilters) =>
      [...queryKeys.providers.all, 'search-pages', filters] as const,
    /** L'histogramme des prix (filtres SANS budget, page ni tri). */
    priceHistogram: (filters: ProviderSearchFilters) =>
      [...queryKeys.providers.all, 'price-histogram', filters] as const,
    detail: (slug: string) => [...queryKeys.providers.all, 'detail', slug] as const,
    reviews: (providerId: string) => [...queryKeys.providers.all, 'reviews', providerId] as const,
    unavailableDates: (providerId: string, range: { from: string; to: string }) =>
      [...queryKeys.providers.all, 'unavailable-dates', providerId, range] as const,
  },
  events: {
    all: ['events'] as const,
    list: () => [...queryKeys.events.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.events.all, 'detail', id] as const,
    /** Les invités d'un événement (onglet « Invités »). */
    guests: (id: string) => [...queryKeys.events.all, 'guests', id] as const,
    /** Le budget détaillé d'un événement (onglet « Budget »). */
    finances: (id: string) => [...queryKeys.events.all, 'finances', id] as const,
    /** La checklist d'un événement (onglet « Checklist »). */
    checklist: (id: string) => [...queryKeys.events.all, 'checklist', id] as const,
    /** Les besoins publiés d'un événement, et les propositions reçues pour l'un d'eux. */
    needs: (id: string) => [...queryKeys.events.all, 'needs', id] as const,
    proposals: (id: string, needId: string) =>
      [...queryKeys.events.needs(id), 'proposals', needId] as const,
  },
  /** Côté prestataire : les besoins qui le concernent et ses propositions. */
  opportunities: {
    all: ['opportunities'] as const,
    list: () => [...queryKeys.opportunities.all, 'list'] as const,
    mine: () => [...queryKeys.opportunities.all, 'mine'] as const,
    detail: (needId: string) => [...queryKeys.opportunities.all, 'detail', needId] as const,
  },
  quoteRequests: {
    all: ['quote-requests'] as const,
    list: (side: Side) => [...queryKeys.quoteRequests.all, 'list', side] as const,
    detail: (id: string) => [...queryKeys.quoteRequests.all, 'detail', id] as const,
  },
  conversations: {
    all: ['conversations'] as const,
    list: (side: Side) => [...queryKeys.conversations.all, 'list', side] as const,
    messages: (conversationId: string) =>
      [...queryKeys.conversations.all, 'messages', conversationId] as const,
  },
  bookings: {
    all: ['bookings'] as const,
    list: (side: Side) => [...queryKeys.bookings.all, 'list', side] as const,
  },
  myProvider: {
    all: ['my-provider'] as const,
    profile: () => [...queryKeys.myProvider.all, 'profile'] as const,
    dashboard: () => [...queryKeys.myProvider.all, 'dashboard'] as const,
    reviews: () => [...queryKeys.myProvider.all, 'reviews'] as const,
    unavailabilities: (range: { from: string; to: string }) =>
      [...queryKeys.myProvider.all, 'unavailabilities', range] as const,
  },
  admin: {
    all: ['admin'] as const,
    overview: () => [...queryKeys.admin.all, 'overview'] as const,
    activity: (limit: number) => [...queryKeys.admin.all, 'activity', limit] as const,
    providersToReview: () => [...queryKeys.admin.all, 'providers-to-review'] as const,
    providers: (query: AdminProviderQuery) => [...queryKeys.admin.all, 'providers', query] as const,
    provider: (id: string) => [...queryKeys.admin.all, 'provider', id] as const,
    reports: (status?: ReportStatus) =>
      [...queryKeys.admin.all, 'reports', status ?? 'all'] as const,
    users: (query: AdminUserQuery) => [...queryKeys.admin.all, 'users', query] as const,
    user: (id: string) => [...queryKeys.admin.all, 'user', id] as const,
  },
};
