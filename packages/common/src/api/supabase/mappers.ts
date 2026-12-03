import {
  categorySchema,
  culturalOriginSchema,
  mediaSchema,
  offeringSchema,
  providerCardSchema,
  providerProfileSchema,
  publicProviderProfileSchema,
  reviewWithAuthorSchema,
  unavailabilitySchema,
  userSchema,
} from '../../schemas';
import type { ProviderCard, User } from '../../types';
import { summarize } from '../../utils/summarize';

/*
 * La base parle en snake_case (first_name), nos types en camelCase (firstName).
 * Chaque mapper convertit une ligne de la base et la valide avec le schéma Zod :
 * si la base renvoie autre chose que prévu, on le voit tout de suite.
 */

/** Les colonnes de public.profiles qu'on lit pour construire un User. */
export const PROFILE_COLUMNS =
  'id, email, first_name, last_name, phone, avatar_url, city, roles, auth_provider, status, notification_prefs, created_at, updated_at';

export interface ProfileRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  avatar_url: string | null;
  city: string | null;
  roles: string[];
  auth_provider: string;
  status: string;
  notification_prefs: unknown;
  created_at: string;
  updated_at: string;
}

/** Postgres renvoie « 2026-12-01 12:00:00+00 » : on repasse au format ISO de nos schémas. */
export const toIso = (timestamp: string) => new Date(timestamp).toISOString();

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
    roles: row.roles,
    authProvider: row.auth_provider,
    status: row.status,
    notificationPrefs: row.notification_prefs,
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
