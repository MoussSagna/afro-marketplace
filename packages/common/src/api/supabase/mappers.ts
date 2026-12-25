import {
  bookingSchema,
  categorySchema,
  quoteSchema,
  reportSchema,
  reviewSchema,
  conversationSchema,
  messageSchema,
  publicUserSchema,
  quoteRequestSchema,
  culturalOriginSchema,
  eventGuestSchema,
  eventNeedSummarySchema,
  eventProposalSchema,
  opportunitySchema,
  eventProviderSchema,
  eventSchema,
  mediaSchema,
  moderationActionSchema,
  userWarningSchema,
  offeringSchema,
  providerCardSchema,
  providerProfileSchema,
  publicProviderProfileSchema,
  reviewWithAuthorSchema,
  unavailabilitySchema,
  userSchema,
} from '../../schemas';
import type { EventGuestStatus, ProviderCard, User } from '../../types';
import { summarize } from '../../utils/summarize';

/*
 * La base parle en snake_case (first_name), nos types en camelCase (firstName).
 * Chaque mapper convertit une ligne de la base et la valide avec le schéma Zod :
 * si la base renvoie autre chose que prévu, on le voit tout de suite.
 */

/** Les colonnes de public.profiles qu'on lit pour construire un User. */
export const PROFILE_COLUMNS =
  'id, email, first_name, last_name, phone, avatar_url, city, account_type, is_admin, auth_provider, status, notification_prefs, tutorial_pending, getting_started_pending, created_at, updated_at';

export interface ProfileRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  avatar_url: string | null;
  city: string | null;
  account_type: string;
  is_admin: boolean;
  auth_provider: string;
  status: string;
  notification_prefs: unknown;
  tutorial_pending: boolean;
  getting_started_pending: boolean;
  created_at: string;
  updated_at: string;
}

/** Postgres renvoie « 2026-12-01 12:00:00+00 » : on repasse au format ISO de nos schémas. */
const toIso = (timestamp: string) => new Date(timestamp).toISOString();

/** null (base) → absent (nos types). */
const optional = <T>(value: T | null) => value ?? undefined;

export function toUser(row: ProfileRow): User {
  return userSchema.parse({
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: optional(row.phone),
    avatarUrl: optional(row.avatar_url),
    city: optional(row.city),
    accountType: row.account_type,
    isAdmin: row.is_admin,
    authProvider: row.auth_provider,
    status: row.status,
    notificationPrefs: row.notification_prefs,
    tutorialPending: row.tutorial_pending,
    gettingStartedPending: row.getting_started_pending,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });
}

// ------------------------------------------------------------------ Catalogue (S3)

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  icon: string | null;
  position: number;
}

export const toCategory = (row: CategoryRow) =>
  categorySchema.parse({
    id: row.id,
    name: row.name,
    slug: row.slug,
    parentId: optional(row.parent_id),
    icon: optional(row.icon),
    order: row.position,
  });

export interface OriginRow {
  id: string;
  name: string;
  slug: string;
  region: string | null;
}

export const toCulturalOrigin = (row: OriginRow) =>
  culturalOriginSchema.parse({
    id: row.id,
    name: row.name,
    slug: row.slug,
    region: optional(row.region),
  });

/** Colonnes d'une carte prestataire (résultats, « à la une »). */
export const CARD_COLUMNS =
  'id, slug, display_name, cover_url, bio, city, category_ids, cultural_origin_ids, price_from, rating_average, rating_count, is_pro_verified';

export interface CardRow {
  id: string;
  slug: string;
  display_name: string;
  cover_url: string | null;
  bio: string;
  city: string;
  category_ids: string[];
  cultural_origin_ids: string[];
  price_from: number | null;
  rating_average: number | string;
  rating_count: number;
  is_pro_verified: boolean;
}

export function toProviderCard(row: CardRow): ProviderCard {
  return providerCardSchema.parse({
    id: row.id,
    slug: row.slug,
    displayName: row.display_name,
    coverUrl: optional(row.cover_url),
    summary: summarize(row.bio),
    city: row.city,
    categoryIds: row.category_ids,
    culturalOriginIds: row.cultural_origin_ids,
    priceFrom: optional(row.price_from),
    // numeric(3,2) arrive parfois en texte (« 4.80 »).
    ratingAverage: Number(row.rating_average),
    ratingCount: row.rating_count,
    isProVerified: row.is_pro_verified,
  });
}

/** Une ligne de la vue public_providers (profil public, sans les colonnes internes). */
export interface PublicProviderRow extends CardRow {
  user_id: string;
  legal_type: string;
  languages: string[];
  event_types: string[] | null;
  postal_code: string;
  lat: number | null;
  lng: number | null;
  travel_radius_km: number;
  max_bookings_per_day: number;
  cancellation_policy: string;
  status: string;
  response_time_hours: number | string | null;
  created_at: string;
  updated_at: string;
}

export function toPublicProviderProfile(row: PublicProviderRow) {
  return publicProviderProfileSchema.parse({
    id: row.id,
    userId: row.user_id,
    displayName: row.display_name,
    slug: row.slug,
    bio: row.bio,
    coverUrl: optional(row.cover_url),
    legalType: row.legal_type,
    isProVerified: row.is_pro_verified,
    categoryIds: row.category_ids,
    culturalOriginIds: row.cultural_origin_ids,
    languages: row.languages,
    eventTypes: row.event_types ?? [],
    city: row.city,
    postalCode: row.postal_code,
    location: row.lat !== null && row.lng !== null ? { lat: row.lat, lng: row.lng } : undefined,
    travelRadiusKm: row.travel_radius_km,
    priceFrom: optional(row.price_from),
    maxBookingsPerDay: row.max_bookings_per_day,
    cancellationPolicy: row.cancellation_policy,
    status: row.status,
    ratingAverage: Number(row.rating_average),
    ratingCount: row.rating_count,
    responseTimeHours:
      row.response_time_hours === null ? undefined : Number(row.response_time_hours),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });
}

export interface OfferingRow {
  id: string;
  provider_id: string;
  category_id: string;
  title: string;
  description: string;
  pricing_type: string;
  price: number | null;
  duration_minutes: number | null;
  min_guests: number | null;
  max_guests: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const toOffering = (row: OfferingRow) =>
  offeringSchema.parse({
    id: row.id,
    providerId: row.provider_id,
    categoryId: row.category_id,
    title: row.title,
    description: row.description,
    pricingType: row.pricing_type,
    price: optional(row.price),
    durationMinutes: optional(row.duration_minutes),
    minGuests: optional(row.min_guests),
    maxGuests: optional(row.max_guests),
    isActive: row.is_active,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

export interface MediaRow {
  id: string;
  provider_id: string;
  type: string;
  url: string;
  thumbnail_url: string | null;
  caption: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export const toMedia = (row: MediaRow) =>
  mediaSchema.parse({
    id: row.id,
    providerId: row.provider_id,
    type: row.type,
    url: row.url,
    thumbnailUrl: optional(row.thumbnail_url),
    caption: optional(row.caption),
    order: row.position,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

export interface PublicReviewRow {
  id: string;
  booking_id: string;
  author_id: string;
  provider_id: string;
  rating: number;
  sub_ratings: unknown;
  comment: string | null;
  photos: string[] | null;
  provider_reply: string | null;
  provider_replied_at: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  author_first_name: string;
  author_last_initial: string;
  author_avatar_url: string | null;
}

export const toReviewWithAuthor = (row: PublicReviewRow) =>
  reviewWithAuthorSchema.parse({
    id: row.id,
    bookingId: row.booking_id,
    authorId: row.author_id,
    providerId: row.provider_id,
    rating: row.rating,
    subRatings: row.sub_ratings ?? undefined,
    comment: optional(row.comment),
    photos: optional(row.photos),
    providerReply: optional(row.provider_reply),
    providerRepliedAt: row.provider_replied_at ? toIso(row.provider_replied_at) : undefined,
    status: row.status,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    author: {
      id: row.author_id,
      firstName: row.author_first_name,
      lastNameInitial: row.author_last_initial,
      avatarUrl: optional(row.author_avatar_url),
    },
  });

/** Une ligne complète de provider_profiles (lue par son propriétaire, ou renvoyée par une fonction SQL). */
export interface ProviderProfileRow extends PublicProviderRow {
  siret: string | null;
  rejection_reason: string | null;
  onboarding_step: number;
  featured_until: string | null;
  stripe_account_id: string | null;
}

/** Le profil complet, champs internes compris (onboarding, motif de refus…). */
export function toProviderProfile(row: ProviderProfileRow) {
  return providerProfileSchema.parse({
    ...toPublicProviderProfile(row),
    siret: optional(row.siret),
    rejectionReason: optional(row.rejection_reason),
    onboardingStep: row.onboarding_step,
    featuredUntil: row.featured_until ? toIso(row.featured_until) : undefined,
    stripeAccountId: optional(row.stripe_account_id),
  });
}

export interface UnavailabilityRow {
  id: string;
  provider_id: string;
  date: string;
  reason: string;
  booking_id: string | null;
  created_at: string;
  updated_at: string;
}

export const toUnavailability = (row: UnavailabilityRow) =>
  unavailabilitySchema.parse({
    id: row.id,
    providerId: row.provider_id,
    date: row.date,
    reason: row.reason,
    bookingId: optional(row.booking_id),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

// ------------------------------------------------------------ Demandes et messagerie (S5)

export interface QuoteRequestRow {
  id: string;
  client_id: string;
  provider_id: string;
  offering_id: string | null;
  client_type: string;
  event_type: string;
  event_date: string;
  event_city: string;
  event_postal_code: string;
  guest_count: number | null;
  budget_min: number | null;
  budget_max: number | null;
  message: string;
  status: string;
  decline_reason: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export const toQuoteRequest = (row: QuoteRequestRow) =>
  quoteRequestSchema.parse({
    id: row.id,
    clientId: row.client_id,
    providerId: row.provider_id,
    offeringId: optional(row.offering_id),
    clientType: row.client_type,
    eventType: row.event_type,
    eventDate: row.event_date,
    eventCity: row.event_city,
    eventPostalCode: row.event_postal_code,
    guestCount: optional(row.guest_count),
    budgetMin: optional(row.budget_min),
    budgetMax: optional(row.budget_max),
    message: row.message,
    status: row.status,
    declineReason: optional(row.decline_reason),
    expiresAt: toIso(row.expires_at),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

/** Un compte vu par les autres (fonction SQL public_user_json). */
export interface PublicUserJson {
  id: string;
  first_name: string;
  last_name_initial: string;
  avatar_url: string | null;
}

export const toPublicUser = (row: PublicUserJson) =>
  publicUserSchema.parse({
    id: row.id,
    firstName: row.first_name,
    lastNameInitial: row.last_name_initial,
    avatarUrl: optional(row.avatar_url),
  });

export interface ConversationRow {
  id: string;
  quote_request_id: string;
  client_id: string;
  provider_user_id: string;
  last_message_at: string;
  unread_count_client: number;
  unread_count_provider: number;
  created_at: string;
  updated_at: string;
}

export const toConversation = (row: ConversationRow) =>
  conversationSchema.parse({
    id: row.id,
    quoteRequestId: row.quote_request_id,
    clientId: row.client_id,
    providerUserId: row.provider_user_id,
    lastMessageAt: toIso(row.last_message_at),
    unreadCountClient: row.unread_count_client,
    unreadCountProvider: row.unread_count_provider,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

export interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  kind: string;
  body: string;
  attachments: unknown;
  has_masked_content: boolean;
  read_at: string | null;
  created_at: string;
  updated_at: string;
}

export const toMessage = (row: MessageRow) =>
  messageSchema.parse({
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    kind: row.kind,
    body: row.body,
    attachments: row.attachments ?? undefined,
    hasMaskedContent: row.has_masked_content,
    readAt: row.read_at ? toIso(row.read_at) : undefined,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

// ------------------------------------------------------------ Devis et réservations (S6)

interface QuoteLineRow {
  id: string;
  quote_id: string;
  position: number;
  label: string;
  quantity: number;
  unit_price: number;
}

/** Un devis avec ses lignes (fonction SQL quote_json, ou select avec quote_lines). */
export interface QuoteRow {
  id: string;
  quote_request_id: string;
  version: number;
  total_amount: number;
  deposit_rate: number;
  valid_until: string;
  conditions: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  lines: QuoteLineRow[];
}

export const toQuote = (row: QuoteRow) =>
  quoteSchema.parse({
    id: row.id,
    quoteRequestId: row.quote_request_id,
    version: row.version,
    lines: [...row.lines]
      .sort((a, b) => a.position - b.position)
      .map((line) => ({
        id: line.id,
        quoteId: line.quote_id,
        label: line.label,
        quantity: line.quantity,
        unitPrice: line.unit_price,
      })),
    totalAmount: row.total_amount,
    depositRate: row.deposit_rate,
    validUntil: row.valid_until,
    conditions: optional(row.conditions),
    status: row.status,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

export interface BookingRow {
  id: string;
  quote_id: string;
  quote_request_id: string;
  client_id: string;
  provider_id: string;
  event_date: string;
  event_address: string;
  total_amount: number;
  deposit_amount: number;
  payment_mode: string;
  commission_rate: number | string;
  cancellation_policy: string;
  status: string;
  cancelled_by: string | null;
  cancel_reason: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export const toBooking = (row: BookingRow) =>
  bookingSchema.parse({
    id: row.id,
    quoteId: row.quote_id,
    quoteRequestId: row.quote_request_id,
    clientId: row.client_id,
    providerId: row.provider_id,
    eventDate: row.event_date,
    eventAddress: row.event_address,
    totalAmount: row.total_amount,
    depositAmount: row.deposit_amount,
    paymentMode: row.payment_mode,
    commissionRate: Number(row.commission_rate),
    cancellationPolicy: row.cancellation_policy,
    status: row.status,
    cancelledBy: optional(row.cancelled_by),
    cancelReason: optional(row.cancel_reason),
    cancelledAt: row.cancelled_at ? toIso(row.cancelled_at) : undefined,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

/** Une ligne brute de la table reviews (sans l'auteur). */
export type ReviewRow = Omit<
  PublicReviewRow,
  'author_first_name' | 'author_last_initial' | 'author_avatar_url'
>;

export const toReview = (row: ReviewRow) =>
  reviewSchema.parse({
    id: row.id,
    bookingId: row.booking_id,
    authorId: row.author_id,
    providerId: row.provider_id,
    rating: row.rating,
    subRatings: row.sub_ratings ?? undefined,
    comment: optional(row.comment),
    photos: optional(row.photos),
    providerReply: optional(row.provider_reply),
    providerRepliedAt: row.provider_replied_at ? toIso(row.provider_replied_at) : undefined,
    status: row.status,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

export interface EventRow {
  id: string;
  client_id: string;
  type: string;
  name: string;
  date: string;
  city: string;
  postal_code: string;
  guest_count: number;
  budget: string | null;
  budget_amount: number | null;
  desired_groups: string[] | null;
  description: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export function toEvent(row: EventRow) {
  return eventSchema.parse({
    id: row.id,
    clientId: row.client_id,
    type: row.type,
    name: row.name,
    date: row.date,
    city: row.city,
    postalCode: row.postal_code,
    guestCount: row.guest_count,
    budget: optional(row.budget),
    budgetAmount: row.budget_amount ?? null,
    desiredGroups: row.desired_groups ?? [],
    description: row.description,
    deletedAt: row.deleted_at ? toIso(row.deleted_at) : undefined,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });
}

export interface EventProviderRow {
  id: string;
  event_id: string;
  provider_id: string;
  quote_request_id: string | null;
  retained: boolean;
  created_at: string;
  updated_at: string;
}

export function toEventProvider(row: EventProviderRow) {
  return eventProviderSchema.parse({
    id: row.id,
    eventId: row.event_id,
    providerId: row.provider_id,
    quoteRequestId: optional(row.quote_request_id),
    retained: row.retained,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });
}

export interface EventGuestRow {
  id: string;
  event_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  status: EventGuestStatus;
  group_name: string | null;
  companions: number;
  children: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function toEventGuest(row: EventGuestRow) {
  return eventGuestSchema.parse({
    id: row.id,
    eventId: row.event_id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: optional(row.email),
    phone: optional(row.phone),
    status: row.status,
    group: optional(row.group_name),
    companions: row.companions,
    children: row.children,
    notes: optional(row.notes),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });
}

export interface EventNeedRow {
  id: string;
  event_id: string;
  category_id: string;
  title: string;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  show_budget: boolean;
  closes_on: string;
  lat: number | null;
  lng: number | null;
  status: string;
  created_at: string;
  updated_at: string;
  event_proposals: { count: number }[];
}

export const toEventNeed = (row: EventNeedRow) =>
  eventNeedSummarySchema.parse({
    id: row.id,
    eventId: row.event_id,
    categoryId: row.category_id,
    title: row.title,
    description: row.description,
    budgetMin: optional(row.budget_min),
    budgetMax: optional(row.budget_max),
    showBudget: row.show_budget,
    closesOn: row.closes_on,
    location: row.lat !== null && row.lng !== null ? { lat: row.lat, lng: row.lng } : undefined,
    status: row.status,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    proposalCount: row.event_proposals[0]?.count ?? 0,
  });

export interface EventProposalRow {
  id: string;
  need_id: string;
  provider_id: string;
  message: string;
  price_from: number | null;
  status: string;
  quote_request_id: string | null;
  sent_at: string;
  created_at: string;
  updated_at: string;
}

export const toEventProposal = (row: EventProposalRow) =>
  eventProposalSchema.parse({
    id: row.id,
    needId: row.need_id,
    providerId: row.provider_id,
    message: row.message,
    priceFrom: optional(row.price_from),
    status: row.status,
    quoteRequestId: optional(row.quote_request_id),
    sentAt: toIso(row.sent_at),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

/** Ce que renvoie `opportunity_json` (déjà limité à ce que le prestataire a le droit de voir). */
export interface OpportunityRow {
  id: string;
  category_id: string;
  title: string;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  closes_on: string;
  event_type: string;
  event_date: string;
  city: string;
  distance_km: number | null;
  guest_range: string;
  client_name: string;
  proposal_count: number;
  is_open: boolean;
  is_filled: boolean;
  my_proposal: EventProposalRow | null;
  created_at: string;
}

export const toOpportunity = (row: OpportunityRow) =>
  opportunitySchema.parse({
    id: row.id,
    categoryId: row.category_id,
    title: row.title,
    description: row.description,
    budgetMin: optional(row.budget_min),
    budgetMax: optional(row.budget_max),
    closesOn: row.closes_on,
    eventType: row.event_type,
    eventDate: row.event_date,
    city: row.city,
    distanceKm: optional(row.distance_km),
    guestRange: row.guest_range,
    clientName: row.client_name,
    proposalCount: row.proposal_count,
    isOpen: row.is_open,
    isFilled: row.is_filled,
    myProposal: row.my_proposal ? toEventProposal(row.my_proposal) : undefined,
    createdAt: toIso(row.created_at),
  });

export interface ReportRow {
  id: string;
  reporter_id: string;
  target_type: string;
  target_id: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export const toReport = (row: ReportRow) =>
  reportSchema.parse({
    id: row.id,
    reporterId: row.reporter_id,
    targetType: row.target_type,
    targetId: row.target_id,
    reason: row.reason,
    details: optional(row.details),
    status: row.status,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });

export interface ModerationActionRow {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string;
  note: string | null;
  created_at: string;
}

export interface UserWarningRow {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
  acknowledged_at: string | null;
}

export const toUserWarning = (row: UserWarningRow) =>
  userWarningSchema.parse({
    id: row.id,
    userId: row.user_id,
    message: row.message,
    createdAt: toIso(row.created_at),
    acknowledgedAt: row.acknowledged_at ? toIso(row.acknowledged_at) : undefined,
  });

export const toModerationAction = (row: ModerationActionRow) =>
  moderationActionSchema.parse({
    id: row.id,
    adminId: row.admin_id,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    note: optional(row.note),
    createdAt: toIso(row.created_at),
  });
