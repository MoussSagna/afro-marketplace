import {
  EVENT_FLOW_STEPS,
  draftBudgetRange,
  draftCents,
  formatPrice,
  type Category,
  type EventDraft,
  type PlannedEventType,
} from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';

/*
 * Le parcours « Créer un événement » en 5 étapes + récapitulatif, comme sur le site
 * (features/events/lib/eventSteps.ts). La validation est partagée (`validateEventFlowStep`,
 * @afro/common) ; ici, ce que l'écran affiche.
 */

/** Le récapitulatif : l'étape qui suit la dernière question. */
export const RECAP_STEP = EVENT_FLOW_STEPS + 1;

/** Le nom de chaque étape, dans l'ordre (textes `events.form.steps`). */
export const STEP_KEYS = ['type', 'place', 'guests', 'budget', 'groups'] as const;

/** L'ombre légère des cartes du parcours. */
export const CARD_SHADOW = { boxShadow: '0 8px 24px rgba(43, 26, 18, 0.08)' };

/** Une modification du brouillon : seulement les champs qui changent. */
export type PatchDraft = (changes: Partial<EventDraft>) => void;

/** Les mêmes prestations, sans tenir compte de l'ordre. */
export const sameGroups = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/** La réponse donnée à une étape, en une ligne (récapitulatif). */
export function useStepSummary() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const categoryName = useCategoryName();

  return (step: number, draft: EventDraft, groups: Category[]): string => {
    switch (step) {
      case 1:
        return draft.type ? t(`events.types.${draft.type as PlannedEventType}`) : '';
      case 2:
        return [draft.name.trim(), draft.date && eventDay(draft.date, locale), draft.city.trim()]
          .filter(Boolean)
          .join(' · ');
      case 3: {
        const count = Number(draft.guestCount);
        return count > 0 ? t('events.guests', { count }) : '';
      }
      case 4: {
        const cents = draftCents(draft);
        if (cents !== null) return formatPrice(cents, locale);
        const range = draftBudgetRange(draft);
        return range === 'undecided'
          ? t('events.form.budgetNone')
          : t('events.form.budgetRange', { range: t(`events.budgets.${range}`) });
      }
      case 5:
        return groups
          .filter((g) => draft.desiredGroups?.includes(g.id))
          .map(categoryName)
          .join(', ');
      default:
        return '';
    }
  };
}
