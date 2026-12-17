import type { Booking, Media, Offering, ProviderProfile, QuoteRequest, Review } from '../types';

/*
 * Les chiffres du tableau de bord prestataire (refonte du site, sprint 1, 15/12/2026), calculés à partir des
 * listes que l'API renvoie déjà (demandes, réservations, avis, profil). Rien de nouveau côté serveur : le jour où
 * les listes deviendront trop longues, ces calculs pourront passer dans `getProviderDashboard`.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Une demande « expire bientôt » : encore à traiter, et moins de 48 h avant son expiration (règle n° 5 : 7 jours). */
export const EXPIRING_SOON_HOURS = 48;

/** Les demandes à traiter qui expirent dans moins de 48 h (et pas encore expirées). */
export function expiringSoonCount(
  requests: ReadonlyArray<Pick<QuoteRequest, 'status' | 'expiresAt'>>,
  now: Date,
): number {
  return requests.filter((r) => {
    if (r.status !== 'pending') return false;
    const left = new Date(r.expiresAt).getTime() - now.getTime();
    return left > 0 && left <= EXPIRING_SOON_HOURS * HOUR;
  }).length;
}

/** Les avis publiés qui attendent encore la réponse du prestataire. */
export function reviewsAwaitingReply(
  reviews: ReadonlyArray<Pick<Review, 'status' | 'providerReply'>>,
): number {
  return reviews.filter((r) => r.status === 'published' && !r.providerReply).length;
}

/** Les devis acceptés ce mois-ci (mois en cours, UTC) : nombre de réservations et total, en centimes. */
export function acceptedThisMonth(
  bookings: ReadonlyArray<Pick<Booking, 'status' | 'totalAmount' | 'createdAt'>>,
  now: Date,
): { count: number; total: number } {
  const month = now.toISOString().slice(0, 7);
  const kept = bookings.filter(
    (b) => b.status !== 'cancelled' && b.createdAt.slice(0, 7) === month,
  );
  return { count: kept.length, total: kept.reduce((sum, b) => sum + b.totalAmount, 0) };
}

/** L'activité des `days` derniers jours (30 par défaut) : demandes reçues, devis envoyés, réservations, réponse. */
export interface ProviderPerformance {
  received: number;
  quoted: number;
  booked: number;
  /** La part des demandes auxquelles le prestataire a répondu (devis ou refus), de 0 à 100 ; null sans demande. */
  responseRate: number | null;
}

export function providerPerformance(
  requests: ReadonlyArray<Pick<QuoteRequest, 'status' | 'createdAt'>>,
  now: Date,
  days = 30,
): ProviderPerformance {
  const since = now.getTime() - days * DAY;
  const recent = requests.filter((r) => new Date(r.createdAt).getTime() >= since);
  const quoted = recent.filter((r) => r.status === 'quoted' || r.status === 'accepted').length;
  const booked = recent.filter((r) => r.status === 'accepted').length;
  const answered = quoted + recent.filter((r) => r.status === 'declined').length;
  // Une demande annulée par le client, ou encore dans son délai, ne compte pas contre le prestataire.
  const counted = recent.filter((r) => r.status !== 'cancelled' && r.status !== 'pending').length;
  return {
    received: recent.length,
    quoted,
    booked,
    responseRate: counted === 0 ? null : Math.round((answered / counted) * 100),
  };
}

/** Un conseil pour compléter sa fiche (au-delà du minimum de la règle n° 2). */
export interface ProfileTip {
  id: 'cover' | 'bio' | 'photos' | 'offerings' | 'cultures' | 'siret';
  label: string;
}

/** « + 1 photo », « + 3 photos ». */
const plural = (n: number, word: string) => `+ ${n} ${word}${n > 1 ? 's' : ''}`;

/** Pour une fiche « complète » : ce que les clients regardent le plus. */
export const PROFILE_GOALS = { bioLength: 150, photos: 6, offerings: 2 } as const;

/**
 * Le taux de complétion de la fiche (0 à 100) et ce qu'il reste à faire, dans l'ordre d'importance. Six points
 * de même poids : couverture, présentation, photos, formules, cultures, SIRET.
 */
export function profileCompletion(
  profile: Pick<ProviderProfile, 'coverUrl' | 'bio' | 'culturalOriginIds' | 'siret'>,
  media: ReadonlyArray<Pick<Media, 'type'>>,
  offerings: ReadonlyArray<Pick<Offering, 'isActive'>>,
): { percent: number; tips: ProfileTip[] } {
  const photos = media.filter((m) => m.type === 'image').length;
  const activeOfferings = offerings.filter((o) => o.isActive).length;
  const checks: [boolean, ProfileTip][] = [
    [!!profile.coverUrl, { id: 'cover', label: 'Photo de couverture' }],
    [
      (profile.bio ?? '').trim().length >= PROFILE_GOALS.bioLength,
      { id: 'bio', label: 'Présentation détaillée' },
    ],
    [
      photos >= PROFILE_GOALS.photos,
      { id: 'photos', label: plural(PROFILE_GOALS.photos - photos, 'photo') },
    ],
    [
      activeOfferings >= PROFILE_GOALS.offerings,
      { id: 'offerings', label: plural(PROFILE_GOALS.offerings - activeOfferings, 'formule') },
    ],
    [profile.culturalOriginIds.length > 0, { id: 'cultures', label: 'Tes cultures' }],
    [!!profile.siret, { id: 'siret', label: 'SIRET (badge pro)' }],
  ];
  const done = checks.filter(([ok]) => ok).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    tips: checks.filter(([ok]) => !ok).map(([, tip]) => tip),
  };
}
