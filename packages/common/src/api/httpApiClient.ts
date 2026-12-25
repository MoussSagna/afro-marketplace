import { z } from 'zod';
import {
  eventDetailsSchema,
  eventGuestImportResultSchema,
  eventGuestSchema,
  eventChecklistSchema,
  eventFinancesSchema,
  eventNeedSummarySchema,
  eventProposalSchema,
  opportunitySchema,
  receivedProposalSchema,
  idSchema,
  eventProviderSchema,
  eventSchema,
  eventSummarySchema,
  requestEventQuotesResultSchema,
  adminActivityItemSchema,
  adminOverviewSchema,
  adminProviderDetailsSchema,
  adminProviderListSchema,
  adminUserDetailsSchema,
  adminUserListSchema,
  adminReportSchema,
  apiErrorBodySchema,
  bookingSchema,
  bookingSummarySchema,
  categorySchema,
  conversationSummarySchema,
  culturalOriginSchema,
  demoAccountSchema,
  googleSignInStartSchema,
  isoDateSchema,
  mediaSchema,
  messageSchema,
  myProviderDetailsSchema,
  offeringSchema,
  providerCardSchema,
  providerDashboardSchema,
  providerDetailsSchema,
  providerProfileSchema,
  providerSearchResultSchema,
  priceHistogramSchema,
  quoteRequestDetailsSchema,
  quoteRequestSchema,
  quoteRequestSummarySchema,
  quoteSchema,
  reportSchema,
  userWarningSchema,
  reviewSchema,
  reviewWithAuthorSchema,
  sessionSchema,
  signUpResultSchema,
  unavailabilitySchema,
  userSchema,
} from '../schemas';
import type { ProviderSearchFilters } from '../types';
import { ApiError, type ApiClient } from './ApiClient';

export interface HttpApiClientOptions {
  /** Préfixe des routes de l'API, « /api » par défaut. */
  baseUrl?: string;
  /** Permet de remplacer fetch (tests, mobile…). */
  fetchFn?: typeof fetch;
  /** Renvoie le jeton de la session en cours (ou null si personne n'est connecté). */
  getToken?: () => string | null;
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
type Query = Record<string, string | number | boolean | string[] | undefined>;

/** Transforme { origins: ['senegal', 'mali'], page: 2 } en « ?origins=senegal,mali&page=2 ». */
export function toQueryString(query: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
      continue;
    }
    params.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** Les filtres de recherche en paramètres d'adresse ; la zone de déplacement en « lat,lng ». */
function searchQuery({ travelTo, ...filters }: ProviderSearchFilters): Query {
  return { ...filters, travelTo: travelTo && `${travelTo.lat},${travelTo.lng}` };
}

const noContent = z.unknown().transform(() => undefined);

/**
 * Implémentation de l'ApiClient qui fait de vrais appels HTTP.
 * Chaque réponse est validée avec Zod : si le serveur renvoie des données
 * inattendues, on le voit tout de suite au lieu d'avoir un bug plus loin.
 */
export function createHttpApiClient(options: HttpApiClientOptions = {}): ApiClient {
  const { baseUrl = '/api', fetchFn = (...args) => fetch(...args), getToken } = options;

  async function request<T>(
    method: Method,
    path: string,
    schema: z.ZodType<T>,
    body?: unknown,
  ): Promise<T> {
    // On construit une URL absolue : nécessaire en dehors du navigateur (tests Node, mobile).
    const url = new URL(`${baseUrl}${path}`, globalThis.location?.origin ?? 'http://localhost');
    const headers = new Headers();
    const token = getToken?.();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (body !== undefined) headers.set('Content-Type', 'application/json');

    const response = await fetchFn(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (!response.ok) {
      // Le serveur explique l'erreur avec { code, message } : on le garde pour l'afficher.
      const details = apiErrorBodySchema.safeParse(await response.json().catch(() => null));
      throw new ApiError(
        response.status,
        details.success ? details.data.message : `${method} ${path} a échoué (${response.status})`,
        details.success ? details.data.code : undefined,
      );
    }
    if (response.status === 204) return schema.parse(undefined);
    return schema.parse(await response.json());
  }

  const get = <T>(path: string, schema: z.ZodType<T>) => request('GET', path, schema);
  const id = encodeURIComponent;

  return {
    // Session et compte
    listDemoAccounts: () => get('/auth/demo-accounts', z.array(demoAccountSchema)),
    signInAsDemo: (userId) => request('POST', '/auth/demo-sign-in', sessionSchema, { userId }),
    getMe: () => get('/me', userSchema),
    updateMe: (input) => request('PATCH', '/me', userSchema, input),
    markTutorialSeen: () => request('POST', '/me/tutorial-seen', noContent),
    dismissGettingStarted: () => request('POST', '/me/getting-started-dismissed', noContent),
    deleteMe: () => request('DELETE', '/me', noContent),
    changePassword: (input) => request('POST', '/me/password', noContent, input),

    // Connexion et inscription par email
    signUp: (input) => request('POST', '/auth/sign-up', signUpResultSchema, input),
    verifyOtp: (input) =>
      request('POST', '/auth/verify-otp', sessionSchema.nullish(), input).then(
        (session) => session ?? null,
      ),
    resendOtp: (input) => request('POST', '/auth/resend-otp', noContent, input),
    signIn: (input) => request('POST', '/auth/sign-in', sessionSchema, input),
    signOut: () => request('POST', '/auth/sign-out', noContent),
    forgotPassword: (input) => request('POST', '/auth/forgot-password', noContent, input),
    resetPassword: (input) => request('POST', '/auth/reset-password', sessionSchema, input),
    startGoogleSignIn: (input) =>
      request('POST', '/auth/google/start', googleSignInStartSchema, input),
    completeGoogleSignIn: (input) => request('POST', '/auth/google/complete', sessionSchema, input),

    // Catalogue et recherche
    listCategories: () => get('/categories', z.array(categorySchema)),
    listCulturalOrigins: () => get('/cultural-origins', z.array(culturalOriginSchema)),
    listFeaturedProviders: () => get('/providers/featured', z.array(providerCardSchema)),
    searchProviders: (filters: ProviderSearchFilters) =>
      get(`/providers${toQueryString(searchQuery(filters))}`, providerSearchResultSchema),
    getPriceHistogram: (filters: ProviderSearchFilters) =>
      get(`/search/price-histogram${toQueryString(searchQuery(filters))}`, priceHistogramSchema),
    getProviderBySlug: (slug) => get(`/providers/${id(slug)}`, providerDetailsSchema),
    listUnavailableDates: (providerId, range) =>
      get(
        `/providers/${id(providerId)}/unavailable-dates${toQueryString(range)}`,
        z.array(isoDateSchema),
      ),
    listProviderReviews: (providerId) =>
      get(`/providers/${id(providerId)}/reviews`, z.array(reviewWithAuthorSchema)),

    // Demandes de devis
    createQuoteRequest: (input) => request('POST', '/quote-requests', quoteRequestSchema, input),
    listQuoteRequests: (side) =>
      get(`/quote-requests${toQueryString({ side })}`, z.array(quoteRequestSummarySchema)),
    getQuoteRequest: (requestId) =>
      get(`/quote-requests/${id(requestId)}`, quoteRequestDetailsSchema),
    declineQuoteRequest: (requestId, input) =>
      request('POST', `/quote-requests/${id(requestId)}/decline`, quoteRequestSchema, input),
    cancelQuoteRequest: (requestId) =>
      request('POST', `/quote-requests/${id(requestId)}/cancel`, quoteRequestSchema),

    // Messagerie
    listConversations: (side) =>
      get(`/conversations${toQueryString({ side })}`, z.array(conversationSummarySchema)),
    listMessages: (conversationId) =>
      get(`/conversations/${id(conversationId)}/messages`, z.array(messageSchema)),
    sendMessage: (conversationId, input) =>
      request('POST', `/conversations/${id(conversationId)}/messages`, messageSchema, input),
    markConversationRead: (conversationId) =>
      request('POST', `/conversations/${id(conversationId)}/read`, noContent),
    updateConversations: (ids, action) =>
      request('POST', '/conversations/actions', noContent, { ids, action }),
    // Pas de temps réel avec le faux serveur : les écrans redemandent régulièrement.
    subscribeToMessaging: () => null,

    // Devis et réservations
    createQuote: (input) => request('POST', '/quotes', quoteSchema, input),
    acceptQuote: (quoteId, input) =>
      request('POST', `/quotes/${id(quoteId)}/accept`, bookingSchema, input),
    declineQuote: (quoteId) => request('POST', `/quotes/${id(quoteId)}/decline`, quoteSchema),
    declineOtherQuotes: (quoteIds) =>
      request('POST', '/quotes/decline-others', noContent, { quoteIds }),
    listBookings: (side) =>
      get(`/bookings${toQueryString({ side })}`, z.array(bookingSummarySchema)),
    cancelBooking: (bookingId, input) =>
      request('POST', `/bookings/${id(bookingId)}/cancel`, bookingSchema, input),
    getProviderDashboard: () => get('/me/provider/dashboard', providerDashboardSchema),
    listMyUnavailabilities: (range) =>
      get(`/me/provider/unavailabilities${toQueryString(range)}`, z.array(unavailabilitySchema)),
    blockDate: (date) =>
      request('POST', '/me/provider/unavailabilities', unavailabilitySchema, { date }),
    unblockDate: (unavailabilityId) =>
      request('DELETE', `/me/provider/unavailabilities/${id(unavailabilityId)}`, noContent),

    // Avis
    createReview: (input) => request('POST', '/reviews', reviewSchema, input),
    replyToReview: (reviewId, input) =>
      request('POST', `/reviews/${id(reviewId)}/reply`, reviewSchema, input),
    listMyReviews: () => get('/me/provider/reviews', z.array(reviewWithAuthorSchema)),

    // Profil prestataire et onboarding
    getMyProviderProfile: () => get('/me/provider', myProviderDetailsSchema),
    startProviderOnboarding: () => request('POST', '/me/provider', providerProfileSchema),
    updateMyProviderProfile: (input) =>
      request('PATCH', '/me/provider', providerProfileSchema, input),
    submitMyProviderProfile: () => request('POST', '/me/provider/submit', providerProfileSchema),
    setMyProviderProfilePaused: (paused) =>
      request('POST', '/me/provider/pause', providerProfileSchema, { paused }),
    createOffering: (input) => request('POST', '/me/provider/offerings', offeringSchema, input),
    updateOffering: (offeringId, input) =>
      request('PUT', `/me/provider/offerings/${id(offeringId)}`, offeringSchema, input),
    deleteOffering: (offeringId) =>
      request('DELETE', `/me/provider/offerings/${id(offeringId)}`, noContent),
    addMedia: (input) => request('POST', '/me/provider/media', mediaSchema, input),
    deleteMedia: (mediaId) => request('DELETE', `/me/provider/media/${id(mediaId)}`, noContent),

    // Signalements
    createReport: (input) => request('POST', '/reports', reportSchema, input),
    listMyWarnings: () => get('/me/warnings', z.array(userWarningSchema)),
    acknowledgeWarning: (warningId) =>
      request('POST', `/me/warnings/${id(warningId)}/acknowledge`, noContent),

    // Favoris
    listFavorites: () => request('GET', '/me/favorites', z.array(idSchema)),
    addFavorite: (providerId) => request('PUT', `/me/favorites/${id(providerId)}`, noContent),
    removeFavorite: (providerId) => request('DELETE', `/me/favorites/${id(providerId)}`, noContent),

    // Notifications push
    registerPushDevice: (input) => request('POST', '/me/push-devices', noContent, input),
    unregisterPushDevice: (token) => request('DELETE', `/me/push-devices/${id(token)}`, noContent),

    // Planificateur d'événements
    listEvents: () => get('/events', z.array(eventSummarySchema)),
    getEvent: (eventId) => get(`/events/${id(eventId)}`, eventDetailsSchema),
    createEvent: (input) => request('POST', '/events', eventSchema, input),
    updateEvent: (eventId, input) => request('PUT', `/events/${id(eventId)}`, eventSchema, input),
    deleteEvent: (eventId) => request('DELETE', `/events/${id(eventId)}`, noContent),
    restoreEvent: (eventId) => request('POST', `/events/${id(eventId)}/restore`, eventSchema),
    addEventProvider: (eventId, providerId) =>
      request('POST', `/events/${id(eventId)}/providers`, eventProviderSchema, { providerId }),
    removeEventProvider: (eventId, providerId) =>
      request('DELETE', `/events/${id(eventId)}/providers/${id(providerId)}`, noContent),
    requestEventQuotes: (eventId, input) =>
      request(
        'POST',
        `/events/${id(eventId)}/quote-requests`,
        requestEventQuotesResultSchema,
        input,
      ),
    requestEventQuote: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/quote-request`, quoteRequestSchema, input),
    setEventProviderRetained: (eventId, providerId, retained) =>
      request(
        'PUT',
        `/events/${id(eventId)}/providers/${id(providerId)}/retained`,
        eventProviderSchema,
        {
          retained,
        },
      ),

    // Invités d'un événement
    listEventGuests: (eventId) => get(`/events/${id(eventId)}/guests`, z.array(eventGuestSchema)),
    addEventGuest: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/guests`, eventGuestSchema, input),
    updateEventGuest: (eventId, guestId, input) =>
      request('PUT', `/events/${id(eventId)}/guests/${id(guestId)}`, eventGuestSchema, input),
    setEventGuestsStatus: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/guests/status`, z.array(eventGuestSchema), input),
    deleteEventGuests: (eventId, guestIds) =>
      request('POST', `/events/${id(eventId)}/guests/delete`, noContent, { guestIds }),
    importEventGuests: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/guests/import`, eventGuestImportResultSchema, input),

    // Besoins publiés et propositions
    getEventFinances: (eventId) => get(`/events/${id(eventId)}/finances`, eventFinancesSchema),
    saveEventBudgetPosts: (eventId, input) =>
      request('PUT', `/events/${id(eventId)}/finances/posts`, eventFinancesSchema, input),
    addEventExpense: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/finances/expenses`, eventFinancesSchema, input),
    updateEventExpense: (eventId, expenseId, input) =>
      request(
        'PUT',
        `/events/${id(eventId)}/finances/expenses/${id(expenseId)}`,
        eventFinancesSchema,
        input,
      ),
    deleteEventExpense: (eventId, expenseId) =>
      request(
        'DELETE',
        `/events/${id(eventId)}/finances/expenses/${id(expenseId)}`,
        eventFinancesSchema,
      ),
    addEventPayment: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/finances/payments`, eventFinancesSchema, input),
    deleteEventPayment: (eventId, paymentId) =>
      request(
        'DELETE',
        `/events/${id(eventId)}/finances/payments/${id(paymentId)}`,
        eventFinancesSchema,
      ),
    getEventChecklist: (eventId) => get(`/events/${id(eventId)}/checklist`, eventChecklistSchema),
    startEventChecklist: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/checklist`, eventChecklistSchema, input),
    addEventTask: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/checklist/tasks`, eventChecklistSchema, input),
    updateEventTask: (eventId, taskId, input) =>
      request(
        'PUT',
        `/events/${id(eventId)}/checklist/tasks/${id(taskId)}`,
        eventChecklistSchema,
        input,
      ),
    setEventTaskDone: (eventId, taskId, input) =>
      request(
        'PUT',
        `/events/${id(eventId)}/checklist/tasks/${id(taskId)}/done`,
        eventChecklistSchema,
        input,
      ),
    moveEventTasks: (eventId, input) =>
      request('PUT', `/events/${id(eventId)}/checklist/dates`, eventChecklistSchema, input),
    deleteEventTask: (eventId, taskId) =>
      request(
        'DELETE',
        `/events/${id(eventId)}/checklist/tasks/${id(taskId)}`,
        eventChecklistSchema,
      ),
    listEventNeeds: (eventId) =>
      get(`/events/${id(eventId)}/needs`, z.array(eventNeedSummarySchema)),
    createEventNeed: (eventId, input) =>
      request('POST', `/events/${id(eventId)}/needs`, eventNeedSummarySchema, input),
    updateEventNeed: (eventId, needId, input) =>
      request('PUT', `/events/${id(eventId)}/needs/${id(needId)}`, eventNeedSummarySchema, input),
    closeEventNeed: (eventId, needId) =>
      request('POST', `/events/${id(eventId)}/needs/${id(needId)}/close`, eventNeedSummarySchema),
    listNeedProposals: (eventId, needId) =>
      get(`/events/${id(eventId)}/needs/${id(needId)}/proposals`, z.array(receivedProposalSchema)),
    declineEventProposal: (eventId, needId, proposalId) =>
      request(
        'POST',
        `/events/${id(eventId)}/needs/${id(needId)}/proposals/${id(proposalId)}/decline`,
        noContent,
      ),
    listOpportunities: () => get('/opportunities', z.array(opportunitySchema)),
    listMyProposals: () => get('/opportunities/mine', z.array(opportunitySchema)),
    getOpportunity: (needId) => get(`/opportunities/${id(needId)}`, opportunitySchema),
    sendEventProposal: (needId, input) =>
      request('POST', `/opportunities/${id(needId)}/proposal`, eventProposalSchema, input),
    withdrawEventProposal: (needId) =>
      request('DELETE', `/opportunities/${id(needId)}/proposal`, noContent),

    // Administration
    getAdminOverview: () => get('/admin/overview', adminOverviewSchema),
    getAdminActivity: (query = {}) =>
      get(`/admin/activity${toQueryString(query)}`, z.array(adminActivityItemSchema)),
    listProvidersToReview: () => get('/admin/providers/to-review', z.array(providerProfileSchema)),
    listAdminProviders: (query) =>
      get(`/admin/providers${toQueryString(query)}`, adminProviderListSchema),
    updateAdminProvider: (providerId, input) =>
      request('POST', `/admin/providers/${id(providerId)}/actions`, providerProfileSchema, input),
    getAdminProvider: (providerId) =>
      get(`/admin/providers/${id(providerId)}`, adminProviderDetailsSchema),
    moderateProvider: (providerId, input) =>
      request('POST', `/admin/providers/${id(providerId)}/moderate`, providerProfileSchema, input),
    listReports: (status) =>
      get(`/admin/reports${toQueryString({ status })}`, z.array(adminReportSchema)),
    resolveReport: (reportId, input) =>
      request('POST', `/admin/reports/${id(reportId)}/resolve`, reportSchema, input),
    listUsers: (query) => get(`/admin/users${toQueryString(query)}`, adminUserListSchema),
    getAdminUser: (userId) => get(`/admin/users/${id(userId)}`, adminUserDetailsSchema),
    setUserStatus: (userId, input) =>
      request('POST', `/admin/users/${id(userId)}/status`, userSchema, input),
  };
}
