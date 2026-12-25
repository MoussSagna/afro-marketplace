import { daysBetween, formatBudgetSpan, type Opportunity } from '@afro/common';
import { CircleCheck, CircleSlash, FileText, type LucideIcon } from 'lucide-react';
import {
  EVENT_TYPE_ICONS,
  plural,
  todayInParis,
  type StatusTone,
} from '@/features/events/lib/eventDisplay';

/*
 * L'affichage des opportunités du prestataire (« Publier un besoin ») : adresses, délai, distance, tri, état.
 */

export const OPPORTUNITIES_PATH = '/pro/opportunites';

/** Un besoin est « Nouveau » pendant ses trois premiers jours. */
const NEW_FOR_DAYS = 3;
export const isNew = (opportunity: Opportunity) =>
  daysBetween(opportunity.createdAt.slice(0, 10), todayInParis()) < NEW_FOR_DAYS;

export const eventTypeIcon = (opportunity: Opportunity) => EVENT_TYPE_ICONS[opportunity.eventType];

/** « Paris · à 12 km » ; la ville seule si la distance n'est pas connue ou si c'est sur place. */
export const placeLabel = ({ city, distanceKm }: Opportunity) =>
  distanceKm ? `${city} · à ${distanceKm} km` : city;

export const budgetLabel = ({ budgetMin, budgetMax }: Opportunity) =>
  formatBudgetSpan(budgetMin, budgetMax) ?? 'Budget non affiché';

/** « Encore 17 jours », « Dernier jour », « Terminé », « Pourvu ». */
export function timeLeftLabel({ closesOn, isOpen, isFilled }: Opportunity): string {
  if (isFilled) return 'Pourvu';
  if (!isOpen) return 'Terminé';
  const days = daysBetween(todayInParis(), closesOn);
  return days <= 0 ? 'Dernier jour' : `Encore ${plural(days, 'jour')}`;
}

export const competitionLabel = ({ proposalCount }: Opportunity) =>
  proposalCount === 0 ? 'Sois le premier' : plural(proposalCount, 'proposition');

/** L'état de ma proposition : couleur, icône et texte. Un devis demandé passe avant l'état du besoin. */
export function proposalStateOf({
  myProposal,
  isOpen,
  isFilled,
}: Pick<Opportunity, 'myProposal' | 'isOpen' | 'isFilled'>): {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
} {
  if (myProposal?.status === 'declined')
    return { label: 'Pas retenue', tone: 'closed', icon: CircleSlash };
  if (myProposal?.quoteRequestId)
    return { label: 'Devis demandé', tone: 'success', icon: FileText };
  if (isFilled) return { label: 'Besoin pourvu', tone: 'closed', icon: CircleSlash };
  return isOpen
    ? { label: 'Envoyée', tone: 'success', icon: CircleCheck }
    : { label: 'Besoin fermé', tone: 'closed', icon: CircleSlash };
}

export const OPPORTUNITY_SORTS = [
  { id: 'recent', label: 'Les plus récents' },
  { id: 'date', label: 'Date de l’événement' },
  { id: 'distance', label: 'Les plus proches' },
] as const;
export type OpportunitySort = (typeof OPPORTUNITY_SORTS)[number]['id'];

/** Sans distance connue, une opportunité passe après les autres. */
export function sortOpportunities(items: readonly Opportunity[], sort: OpportunitySort) {
  const distance = (o: Opportunity) => o.distanceKm ?? Number.MAX_SAFE_INTEGER;
  return [...items].sort(
    (a, b) =>
      (sort === 'date' && a.eventDate.localeCompare(b.eventDate)) ||
      (sort === 'distance' && distance(a) - distance(b)) ||
      b.createdAt.localeCompare(a.createdAt),
  );
}
