import { needState, type EventNeedSummary, type PlannedEvent } from '@afro/common';
import { formatDayMonth } from '@/lib/dates';
import { plural, todayInParis } from './eventDisplay';

/*
 * L'affichage des besoins publiés d'un événement (« Publier un besoin ») : adresses et état (tri et familles : `rules/eventNeedList.ts` de @afro/common).
 */

/** La page d'un besoin (ses propositions). */
export const needUrl = (eventId: string, needId: string) =>
  `/evenements/${eventId}/besoins/${needId}`;

/** Le formulaire « Publier un besoin ». `prestation` : le slug d'une famille ou d'une sous-catégorie déjà choisie. */
export function publishNeedUrl(eventId: string, prestation?: string): string {
  const query = prestation ? `?${new URLSearchParams({ prestation })}` : '';
  return `/evenements/${eventId}/besoins/nouveau${query}`;
}

type NeedEvent = Pick<PlannedEvent, 'date' | 'deletedAt'>;

/** Le besoin reçoit-il encore des propositions aujourd'hui ? */
export const isOpenToday = (need: EventNeedSummary, event: NeedEvent) =>
  needState(need, event, todayInParis()) === 'open';

/** « Jusqu’au 10 janv. », « Date limite passée », « Fermé » ou « Pourvu » (devis accepté). */
export function needDeadlineLabel(need: EventNeedSummary, event: NeedEvent): string {
  const state = needState(need, event, todayInParis());
  if (state === 'filled') return 'Pourvu';
  if (state === 'closed') return 'Fermé';
  return state === 'open' ? `Jusqu’au ${formatDayMonth(need.closesOn)}` : 'Date limite passée';
}

/** « 3 propositions » ; à zéro, « En attente » tant que le besoin est ouvert. */
export function proposalCountLabel(need: EventNeedSummary, event: NeedEvent): string {
  if (need.proposalCount > 0) return plural(need.proposalCount, 'proposition');
  return isOpenToday(need, event) ? 'En attente de propositions' : 'Aucune proposition';
}
