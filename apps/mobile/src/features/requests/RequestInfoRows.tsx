import type { QuoteRequest } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { longDay } from '@/lib/dates';
import { useBudgetLabel } from './useBudgetLabel';

/**
 * Les informations d'une demande, une par ligne (événement, date, invités, lieu, budget),
 * dans le détail côté client (C3).
 */
export function RequestInfoRows({ request }: { request: QuoteRequest }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const budgetLabel = useBudgetLabel();
  const hasBudget = request.budgetMin !== undefined || request.budgetMax !== undefined;
  const rows = [
    { label: t('requests.event'), value: t(`eventTypes.${request.eventType}`) },
    { label: t('requests.date'), value: longDay(request.eventDate, locale) },
    request.guestCount
      ? { label: t('requests.guests'), value: String(request.guestCount) }
      : undefined,
    { label: t('requests.place'), value: `${request.eventCity} (${request.eventPostalCode})` },
    hasBudget ? { label: t('requests.budget'), value: budgetLabel(request) } : undefined,
  ].filter((row) => row !== undefined);

  return (
    <View>
      {rows.map((row) => (
        <View
          key={row.label}
          className="flex-row justify-between gap-4 border-b border-border py-2.5"
          accessible
          accessibilityLabel={`${row.label} : ${row.value}`}
        >
          <Text size="sm" tone="muted">
            {row.label}
          </Text>
          <Text size="sm" weight="semibold" className="flex-1 text-right">
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
