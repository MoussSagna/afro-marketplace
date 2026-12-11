import type { EventProviderStatus, PlannedEventType } from '@afro/common';
import {
  Briefcase,
  Cake,
  CalendarCheck2,
  CircleCheck,
  CircleSlash,
  Droplet,
  Ellipsis,
  FileText,
  Gem,
  Martini,
  Plus,
  Send,
  type LucideIcon,
} from 'lucide-react';

export const EVENT_TYPE_ICONS: Record<PlannedEventType, LucideIcon> = {
  wedding: Gem,
  party: Martini,
  baptism: Droplet,
  birthday: Cake,
  conference: Briefcase,
  other: Ellipsis,
};

/** La photo d'un événement selon son type (pas de photo envoyée par le client au MVP). */
export const EVENT_TYPE_PHOTOS: Record<PlannedEventType, string> = {
  wedding: '/images/hero/mariage-900.webp',
  party: '/images/hero/soiree.webp',
  baptism: '/images/categories/decoration.webp',
  birthday: '/images/hero/celebration-900.webp',
  conference: '/images/categories/speaker.webp',
  other: '/images/categories/show.webp',
};

export type StatusTone = 'warning' | 'brand' | 'neutral' | 'success' | 'closed';

/** Statut d'un prestataire : couleur + icône + texte (jamais la couleur seule). */
export const EVENT_PROVIDER_STATUS_DISPLAY: Record<
  EventProviderStatus,
  { tone: StatusTone; icon: LucideIcon }
> = {
  added: { tone: 'neutral', icon: Plus },
  requested: { tone: 'warning', icon: Send },
  received: { tone: 'brand', icon: FileText },
  retained: { tone: 'success', icon: CircleCheck },
  booked: { tone: 'success', icon: CalendarCheck2 },
  closed: { tone: 'closed', icon: CircleSlash },
};

export const TONE_CLASSES: Record<StatusTone, string> = {
  warning: 'bg-warning-muted text-warning',
  brand: 'bg-title-accent/12 text-primary',
  neutral: 'bg-muted text-muted-foreground ring-1 ring-border ring-inset',
  success: 'bg-success-muted text-success',
  closed: 'bg-secondary text-muted-foreground',
};

// Familles conseillées (« Complétez votre événement ») : partagées avec l'app (@afro/common).
export { missingGroups, providerGroupId } from '@afro/common';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** « 2027-02-10 » → « Mer. 10 févr. 2027 » (jour calculé, pas écrit à la main). */
export function formatEventDay(isoDate: string): string {
  const text = dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** « 1 invité », « 150 invités ». */
export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count > 1 ? many : one}`;

/** « aujourd'hui », « demain », « dans 185 jours », « il y a 3 jours » (d'après un écart en jours). */
export function daysUntilLabel(days: number): string {
  if (days === 0) return 'aujourd’hui';
  if (days === 1) return 'demain';
  if (days === -1) return 'hier';
  return days > 0 ? `dans ${days} jours` : `il y a ${-days} jours`;
}

/** Le jour, à Paris comme l'affichage (l'écran peut lire l'horloge, pas les règles). */
export const todayInParis = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());

/** « 75 % » : espace insécable avant le signe, comme le veut le français. */
export const formatPercent = (percent: number) => `${percent}\u00a0%`;

/**
 * Le `state` des liens qui ouvrent le parcours depuis la page où l'on reviendra (« Mon événement », la fiche
 * prestataire) : une fois enregistré, le parcours revient d'un pas dans l'historique au lieu d'y ajouter cette
 * page une seconde fois (sinon, le retour la rouvrirait).
 */
export const OPENED_FROM_PAGE = { ouvertDepuis: 'page' } as const;
export const openedFromPage = (state: unknown) =>
  (state as { ouvertDepuis?: unknown } | null)?.ouvertDepuis === OPENED_FROM_PAGE.ouvertDepuis;

/** L'étape « Budget » du parcours de modification (« Ajouter un budget »). */
export const budgetStepHref = (eventId: string) => `/evenements/${eventId}/modifier?etape=4`;
