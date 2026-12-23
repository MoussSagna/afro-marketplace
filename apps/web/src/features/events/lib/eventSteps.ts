import {
  EVENT_BUDGET_LABELS,
  EVENT_FLOW_STEPS,
  PLANNED_EVENT_TYPE_LABELS,
  draftBudgetRange,
  draftCents,
  formatPrice,
  validateEventFlowStep,
  type Category,
  type EventDraft,
  type EventFlowErrors,
  type EventFlowField,
  type PlannedEventType,
} from '@afro/common';
import { formatEventDay, plural } from './eventDisplay';

/*
 * Le parcours « Créer un événement » en 5 étapes + récapitulatif (refonte Événements, PR 2).
 * La validation est partagée (`validateEventFlowStep`, @afro/common) ; ici, ce que l'écran affiche.
 */

export const STEP_COUNT = EVENT_FLOW_STEPS;
/** Le récapitulatif : l'étape qui suit la dernière question (`?etape=6`). */
export const RECAP_STEP = STEP_COUNT + 1;

/** « Étape 2 sur 5 », ou « Récapitulatif ». */
export const stepText = (step: number) =>
  step >= RECAP_STEP ? 'Récapitulatif' : `Étape ${step} sur ${STEP_COUNT}`;

/** Le nom de chaque étape (colonne de gauche sur ordinateur, récapitulatif). */
export const EVENT_STEP_LABELS = ['Type', 'Date et lieu', 'Invités', 'Budget', 'Prestations'];

export type { EventFlowErrors, EventFlowField };

/** Valide une étape (1 à 5) : voir `validateEventFlowStep`. */
export const validateStep = (step: number, draft: EventDraft, today: string, keepDate?: string) =>
  validateEventFlowStep(step, draft, today, keepDate);

/** La première étape incomplète avant `step` (on ne la saute pas), sinon `step`. */
export function firstIncompleteStep(
  step: number,
  draft: EventDraft,
  today: string,
  keepDate?: string,
) {
  for (let s = 1; s < Math.min(step, RECAP_STEP); s++) {
    if (Object.keys(validateStep(s, draft, today, keepDate)).length) return s;
  }
  return step;
}

/** « Fourchette vue par les prestataires » : celle du montant, l'ancienne fourchette, ou « À définir ». */
export function visibleRangeLabel(draft: EventDraft): string {
  return EVENT_BUDGET_LABELS[draftBudgetRange(draft)];
}

/** Le budget en clair : « 15 000 € », « Fourchette 5 000 – 10 000 € » ou « Pas encore défini ». */
export function budgetSummary(draft: EventDraft): string {
  const cents = draftCents(draft);
  if (cents !== null) return formatPrice(cents);
  if (draft.budget && draft.budget !== 'undecided') return `Fourchette ${visibleRangeLabel(draft)}`;
  return 'Pas encore défini';
}

/** La réponse d'une étape, en une ligne (colonne de gauche, récapitulatif). */
export function stepSummary(step: number, draft: EventDraft, groups: Category[]): string {
  switch (step) {
    case 1:
      return draft.type ? PLANNED_EVENT_TYPE_LABELS[draft.type as PlannedEventType] : '';
    case 2:
      return [draft.name.trim(), draft.date && formatEventDay(draft.date), draft.city.trim()]
        .filter(Boolean)
        .join(' · ');
    case 3: {
      const count = Number(draft.guestCount);
      return count > 0 ? plural(count, 'invité') : '';
    }
    case 4:
      return budgetSummary(draft);
    case 5: {
      const names = (draft.desiredGroups ?? []).flatMap(
        (id) => groups.find((g) => g.id === id)?.name ?? [],
      );
      return names.join(', ');
    }
    default:
      return '';
  }
}
