import type { EventChecklistSummary } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { ChecklistRing } from './ChecklistRing';
import { useChecklistText } from './useChecklistText';

/** « 8 sur 22 faites » : l'anneau de progression et ce qui presse. */
export function ChecklistProgress({ summary }: { summary: EventChecklistSummary }) {
  const { done, total, percent } = summary;
  const { t } = useTranslation();
  const { urgencyLabel } = useChecklistText();
  const percentText = t('events.detail.percent', { value: percent });
  const doneText = t('events.checklist.doneOf', { done: done.length, count: total });
  const urgency = urgencyLabel(summary);

  return (
    <Card
      accessible
      accessibilityLabel={`${t('events.checklist.progress')} : ${percentText}, ${doneText}, ${urgency}`}
      className="flex-row items-center gap-4 p-4"
      testID="checklist-progress"
    >
      <ChecklistRing percent={percent} size={104} />
      <View className="flex-1 gap-0.5">
        <Text weight="bold" className="text-h2">
          {doneText}
        </Text>
        <Text size="sm" tone="muted">
          {urgency}
        </Text>
      </View>
    </Card>
  );
}
