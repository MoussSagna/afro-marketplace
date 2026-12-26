import {
  ApiError,
  expenseFormSchema,
  expensePostOptions,
  initialExpenseForm,
  type AddEventExpenseInput,
  type Category,
  type EventBudgetPost,
  type EventExpense,
  type ExpenseFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, ChevronDown, ChevronUp, Trash2 } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Calendar } from '@/components/Calendar';
import { Button, Chip, Text } from '@/components/ui';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { FormInput } from '@/features/auth/components/FormInput';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { useBudgetPostName } from './useBudgetPostName';

const PAID_CHOICES = ['none', 'part', 'full'] as const;

/**
 * Une dépense faite en dehors de Wenzee (salle, alliances…). À l'ajout, on dit aussi ce qui est déjà payé ;
 * en modification, les paiements déjà notés ne changent pas. Le poste et la date se choisissent sur place :
 * pas de deuxième panneau par-dessus celui-ci.
 */
export function ExpenseForm({
  expense,
  posts,
  categories,
  onSubmit,
  onDelete,
}: {
  /** La dépense modifiée (absente : ajout). */
  expense?: EventExpense;
  posts: readonly EventBudgetPost[];
  categories: Category[];
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: AddEventExpenseInput): Promise<void>;
  onDelete(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const postName = useBudgetPostName(categories);
  const [picking, setPicking] = useState<'post' | 'date' | null>(null);
  const { control, handleSubmit, setError, setValue, formState } = useForm<
    ExpenseFormValues,
    unknown,
    AddEventExpenseInput
  >({
    resolver: zodResolver(expenseFormSchema(todayIso())),
    defaultValues: initialExpenseForm(expense),
  });
  const [post, paid, dueOn] = useWatch({ control, name: ['post', 'paid', 'dueOn'] });
  const options = expensePostOptions(categories, posts).map(({ value, label }) => {
    const [kind, id] = value.split(':');
    return {
      value,
      label: postName({
        groupId: kind === 'group' ? id : undefined,
        label: value ? label : undefined,
      }),
    };
  });
  const dueLabel = t(
    paid === 'part' || expense ? 'events.budgetTab.restDueOn' : 'events.budgetTab.dueOn',
  );

  const submit = handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      const field = error instanceof ApiError && error.code === 'amount_below_paid';
      setError(field ? 'amount' : 'root', { message: apiError(error) });
    }
  });

  return (
    <>
      <Text size="sm" tone="muted">
        {t('events.budgetTab.expenseHint')}
      </Text>
      <FormInput
        control={control}
        name="label"
        label={t('events.budgetTab.label')}
        placeholder={t('events.budgetTab.labelPlaceholder')}
        maxLength={80}
      />
      <FormInput
        control={control}
        name="amount"
        label={t('events.budgetTab.amount')}
        keyboardType="decimal-pad"
      />

      <PickerField
        label={t('events.budgetTab.post')}
        value={options.find((o) => o.value === post)?.label ?? t('events.budgetTab.other')}
        open={picking === 'post'}
        onToggle={() => setPicking(picking === 'post' ? null : 'post')}
      >
        <View className="flex-row flex-wrap gap-2">
          {options.map(({ value, label }) => (
            <Chip
              key={value}
              className="min-h-touch"
              selected={value === post}
              onPress={() => {
                setValue('post', value);
                setPicking(null);
              }}
            >
              {label}
            </Chip>
          ))}
        </View>
      </PickerField>

      {expense ? null : (
        <View className="gap-1.5">
          <Text size="xs" weight="semibold">
            {t('events.budgetTab.alreadyPaid')}
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={t('events.budgetTab.alreadyPaid')}
            className="flex-row flex-wrap gap-2"
          >
            {PAID_CHOICES.map((value) => (
              <Chip
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: value === paid }}
                className="min-h-touch"
                selected={value === paid}
                onPress={() => setValue('paid', value, { shouldValidate: formState.isSubmitted })}
              >
                {t(`events.budgetTab.paidChoices.${value}`)}
              </Chip>
            ))}
          </View>
        </View>
      )}
      {paid === 'part' ? (
        <FormInput
          control={control}
          name="paidAmount"
          label={t('events.budgetTab.deposit')}
          keyboardType="decimal-pad"
        />
      ) : null}

      {paid === 'full' ? null : (
        <PickerField
          label={dueLabel}
          value={dueOn ? eventDay(dueOn, locale) : t('events.budgetTab.noDate')}
          icon={<CalendarDays size={18} color={colors['muted-foreground']} />}
          open={picking === 'date'}
          onToggle={() => setPicking(picking === 'date' ? null : 'date')}
        >
          <Calendar
            value={dueOn || undefined}
            onChange={(day) => {
              setValue('dueOn', day);
              setPicking(null);
            }}
          />
          {dueOn ? (
            <Button
              variant="ghost"
              size="md"
              onPress={() => {
                setValue('dueOn', '');
                setPicking(null);
              }}
            >
              {t('events.budgetTab.clearDate')}
            </Button>
          ) : null}
        </PickerField>
      )}

      <FormAlert message={formState.errors.root?.message} />
      <Button fullWidth loading={formState.isSubmitting} onPress={() => void submit()}>
        {t(expense ? 'events.budgetTab.save' : 'events.budgetTab.add')}
      </Button>
      {expense ? (
        <Pressable
          accessibilityRole="button"
          onPress={onDelete}
          className="min-h-touch flex-row items-center justify-center gap-2 active:opacity-70"
        >
          <Trash2 size={18} color={colors.destructive} />
          <Text weight="bold" tone="destructive">
            {t('events.budgetTab.deleteExpense')}
          </Text>
        </Pressable>
      ) : null}
    </>
  );
}

/** Un choix qui s'ouvre juste sous son champ. */
function PickerField({
  label,
  value,
  icon,
  open,
  onToggle,
  children,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  open: boolean;
  onToggle(): void;
  children: ReactNode;
}) {
  const colors = useThemeColors();
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <View className="gap-1.5">
      <Text size="xs" weight="semibold">
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${value}`}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        className="min-h-[48px] flex-row items-center gap-2.5 rounded-md border border-input bg-card px-3.5 active:opacity-80"
      >
        {icon}
        <Text className="flex-1">{value}</Text>
        <Chevron size={18} color={colors['muted-foreground']} />
      </Pressable>
      {open ? <View className="gap-3 pt-1">{children}</View> : null}
    </View>
  );
}
