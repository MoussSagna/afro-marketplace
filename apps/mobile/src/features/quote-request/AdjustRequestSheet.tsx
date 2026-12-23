import {
  adjustmentFormValues,
  requestAdjustmentFormSchema,
  toRequestAdjustment,
  type PlannedEvent,
  type RequestAdjustment,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Text } from '@/components/ui';
import { FormInput } from '../auth/components/FormInput';

type AdjustRequestSheetProps = {
  event: PlannedEvent;
  value: RequestAdjustment;
  /** `{}` : revenir aux infos de l'événement. */
  onSave(value: RequestAdjustment): void;
  onClose(): void;
};

/**
 * « Ajuster pour ce prestataire » : invités et budget pour CETTE demande seulement (ex. le DJ seulement pour la
 * soirée). L'événement ne change pas. Le formulaire repart à neuf à chaque ouverture.
 */
export function AdjustRequestSheet({
  visible,
  ...props
}: AdjustRequestSheetProps & { visible: boolean }) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      visible={visible}
      onClose={props.onClose}
      title={t('quote.adjust')}
      closeLabel={t('common.close')}
    >
      <AdjustForm {...props} />
    </BottomSheet>
  );
}

function AdjustForm({ event, value, onSave, onClose }: AdjustRequestSheetProps) {
  const { t } = useTranslation();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(requestAdjustmentFormSchema),
    defaultValues: adjustmentFormValues(event.guestCount, value),
  });
  const save = (next: RequestAdjustment) => {
    onSave(next);
    onClose();
  };
  return (
    <>
      <Text size="sm" tone="muted">
        {t('quote.adjustHint')}
      </Text>
      <FormInput
        control={control}
        name="guestCount"
        label={t('quote.adjustGuests')}
        keyboardType="number-pad"
      />
      <View className="flex-row gap-3">
        <FormInput
          control={control}
          name="budgetMin"
          label={t('quote.adjustBudgetMin')}
          keyboardType="number-pad"
          placeholder="1000"
          containerClassName="flex-1"
        />
        <FormInput
          control={control}
          name="budgetMax"
          label={t('quote.adjustBudgetMax')}
          keyboardType="number-pad"
          placeholder="2500"
          containerClassName="flex-1"
        />
      </View>
      {event.budget && event.budget !== 'undecided' ? (
        <Text size="xs" tone="muted">
          {t('quote.adjustRange', { range: t(`events.budgets.${event.budget}`) })}
        </Text>
      ) : null}
      <Button
        fullWidth
        onPress={() =>
          void handleSubmit((values) => save(toRequestAdjustment(values, event.guestCount)))()
        }
      >
        {t('quote.adjustSave')}
      </Button>
      <Button variant="ghost" size="md" fullWidth onPress={() => save({})}>
        {t('quote.adjustReset')}
      </Button>
    </>
  );
}
