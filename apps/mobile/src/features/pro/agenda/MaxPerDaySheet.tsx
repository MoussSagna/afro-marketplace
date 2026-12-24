import { useUpdateMyProviderProfile } from '@afro/common';
import { Minus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { RoundIconButton } from '@/components/RoundIconButton';
import { Button, Heading, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';

const MIN = 1;
const MAX = 20;

/** « N max. par jour » (règle n° 3) : le nombre d'événements accepté le même jour, dans le panneau du bas. */
export function MaxPerDaySheet({
  current = MIN,
  visible,
  onClose,
}: {
  current?: number;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('agenda.perDay')}
      closeLabel={t('agenda.close')}
    >
      <MaxPerDayForm current={current} onSaved={onClose} />
    </BottomSheet>
  );
}

function MaxPerDayForm({ current, onSaved }: { current: number; onSaved(): void }) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const update = useUpdateMyProviderProfile();
  const [draft, setDraft] = useState<number>();
  const value = draft ?? current;

  return (
    <View className="gap-4">
      <Text size="sm" tone="muted">
        {t('agenda.perDayHint')}
      </Text>
      <View className="flex-row items-center justify-center gap-6 py-2">
        <RoundIconButton
          size="lg"
          icon={Minus}
          label={t('agenda.perDayLess')}
          disabled={value <= MIN}
          onPress={() => setDraft(value - 1)}
        />
        <Heading
          className="min-w-14 text-center"
          accessibilityRole="text"
          accessibilityLabel={`${t('agenda.perDay')} : ${value}`}
          accessibilityLiveRegion="polite"
        >
          {value}
        </Heading>
        <RoundIconButton
          size="lg"
          icon={Plus}
          label={t('agenda.perDayMore')}
          disabled={value >= MAX}
          onPress={() => setDraft(value + 1)}
        />
      </View>
      {update.isError ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {apiError(update.error)}
        </Text>
      ) : null}
      <Button
        fullWidth
        disabled={value === current}
        loading={update.isPending}
        onPress={() => update.mutate({ maxBookingsPerDay: value }, { onSuccess: onSaved })}
      >
        {t('agenda.save')}
      </Button>
    </View>
  );
}
