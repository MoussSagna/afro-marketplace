import { needState, type EventNeedSummary, type PlannedEvent } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate, todayIso } from '@/lib/dates';

/** L'état d'un besoin et ses textes : « Jusqu'au 10 janv. », « Pourvu » ; « 3 propositions », « En attente… ». */
export function useNeedLabels() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (need: EventNeedSummary, event: Pick<PlannedEvent, 'date' | 'deletedAt'>) => {
    const state = needState(need, event, todayIso());
    return {
      state,
      deadline:
        state === 'open'
          ? t('events.needs.until', { date: shortDate(need.closesOn, locale) })
          : t(`events.needs.${state}`),
      proposals:
        need.proposalCount > 0
          ? t('events.needs.proposals', { count: need.proposalCount })
          : t(state === 'open' ? 'events.needs.waiting' : 'events.needs.noProposal'),
    };
  };
}
