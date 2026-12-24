import { daysBetween } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { todayIso } from '@/lib/dates';

/** « aujourd'hui », « demain », « dans 185 jours », « il y a 3 jours ». */
export function useWhen() {
  const { t } = useTranslation();
  return (date: string, today = todayIso()) => {
    const days = daysBetween(today, date);
    if (days === 0) return t('events.detail.whenToday');
    if (days === 1) return t('events.detail.whenTomorrow');
    if (days === -1) return t('events.detail.whenYesterday');
    return days > 0
      ? t('events.detail.whenIn', { days })
      : t('events.detail.whenAgo', { days: -days });
  };
}
