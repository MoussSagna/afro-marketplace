import {
  initialPaymentForm,
  paymentFormSchema,
  type AddEventPaymentInput,
  type BudgetLine,
  type PaymentFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, Check } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Calendar } from '@/components/Calendar';
import { PickerField } from '@/components/PickerField';
import { Button, Chip, Text } from '@/components/ui';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { FormInput } from '@/features/auth/components/FormInput';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDateWithYear, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';

const METHODS = ['transfer', 'card', 'cash', 'other'] as const;
/** Jusqu'où on remonte pour dater un paiement : un événement se prépare rarement plus de deux ans avant. */
const YEARS_BACK = 2;

/** Noter un paiement fait hors de Wenzee : déjà rempli (la somme attendue, aujourd'hui), il n'y a qu'à valider. */
export function PaymentForm({
  line,
  onSubmit,
  onCancel,
}: {
  line: BudgetLine;
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: AddEventPaymentInput): Promise<void>;
  onCancel(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError, fieldError } = useErrorText();
  const colors = useThemeColors();
  const today = todayIso();
  const [pickingDate, setPickingDate] = useState(false);
  const { control, handleSubmit, setError, setValue, formState } = useForm<
    PaymentFormValues,
    unknown,
    AddEventPaymentInput
  >({
    resolver: zodResolver(paymentFormSchema(line, today)),
    defaultValues: initialPaymentForm(line, today),
  });
  const [paidOn, method] = useWatch({ control, name: ['paidOn', 'method'] });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      setError('root', { message: apiError(error) });
    }
  });

  return (
    <View className="gap-4 border-t border-border pt-4">
      <FormInput
        control={control}
        name="amount"
        label={t('events.budgetTab.paidAmount')}
        keyboardType="decimal-pad"
      />
      <PickerField
        label={t('events.budgetTab.paidOn')}
        value={shortDateWithYear(paidOn, locale)}
        icon={<CalendarDays size={18} color={colors['muted-foreground']} />}
        open={pickingDate}
        onToggle={() => setPickingDate(!pickingDate)}
      >
        <Calendar
          value={paidOn}
          firstDay={`${Number(today.slice(0, 4)) - YEARS_BACK}-01-01`}
          lastDay={today}
          onChange={(day) => {
            setValue('paidOn', day, { shouldValidate: true });
            setPickingDate(false);
          }}
        />
      </PickerField>
      <View className="gap-1.5">
        <Text size="xs" weight="semibold">
          {t('events.budgetTab.method')}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {METHODS.map((value) => (
            <Chip
              key={value}
              className="min-h-touch"
              selected={value === method}
              // Toucher encore le moyen choisi l'efface : il est facultatif.
              onPress={() => setValue('method', value === method ? '' : value)}
            >
              {t(`events.budgetTab.methods.${value}`)}
            </Chip>
          ))}
        </View>
      </View>
      <FormAlert message={errors.root?.message ?? fieldError(errors.paidOn?.message)} />
      <Button
        fullWidth
        loading={isSubmitting}
        onPress={() => void submit()}
        icon={<Check size={18} color={colors['cta-foreground']} />}
      >
        {t('events.budgetTab.savePayment')}
      </Button>
      <Button variant="outline" fullWidth disabled={isSubmitting} onPress={onCancel}>
        {t('common.cancel')}
      </Button>
    </View>
  );
}
