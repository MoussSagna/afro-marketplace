import {
  initialTaskForm,
  taskFormSchema,
  type EventTask,
  type EventTaskInput,
  type TaskFormValues,
  type TaskWhen,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays } from 'lucide-react-native';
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
import { eventDay, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { useChecklistText } from './useChecklistText';

/** Ajouter une tâche, ou en modifier une (nom, date, qui s'en occupe). La date se choisit sur place. */
export function TaskForm({
  task,
  onSubmit,
}: {
  /** La tâche modifiée (absente : ajout). */
  task?: EventTask;
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: EventTaskInput): Promise<void>;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError, fieldError } = useErrorText();
  const colors = useThemeColors();
  const { taskName } = useChecklistText();
  const [picking, setPicking] = useState(false);
  const shownName = task && taskName(task);
  const { control, handleSubmit, setError, setValue, formState } = useForm<
    TaskFormValues,
    unknown,
    EventTaskInput
  >({
    resolver: zodResolver(taskFormSchema(todayIso(), task)),
    defaultValues: { ...initialTaskForm(task), label: shownName ?? '' },
  });
  const [when, dueOn] = useWatch({ control, name: ['when', 'dueOn'] });
  const choices: { value: TaskWhen; label: string }[] = [
    { value: 'week', label: t('events.checklist.whenChoices.week') },
    { value: 'month', label: t('events.checklist.whenChoices.month') },
    { value: 'date', label: t('events.checklist.whenChoices.date') },
    {
      value: 'none',
      label: t(
        task?.offset && !task.dueOn
          ? 'events.checklist.groups.asap'
          : 'events.checklist.groups.undated',
      ),
    },
  ];
  const dateError = formState.errors.dueOn?.message;

  const submit = handleSubmit(async (input) => {
    // Un nom laissé tel quel garde celui de la liste : sinon une app en anglais l'enregistrerait traduit.
    const label = task && input.label === shownName ? task.label : input.label;
    try {
      await onSubmit({ ...input, label });
    } catch (error) {
      setError('root', { message: apiError(error) });
    }
  });

  return (
    <>
      {task ? null : (
        <Text size="sm" tone="muted">
          {t('events.checklist.addHint')}
        </Text>
      )}
      <FormInput
        control={control}
        name="label"
        label={t('events.checklist.label')}
        placeholder={t('events.checklist.labelPlaceholder')}
        maxLength={120}
      />
      <View className="gap-1.5">
        <Text size="xs" weight="semibold">
          {t('events.checklist.whenQuestion')}
        </Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t('events.checklist.whenQuestion')}
          className="flex-row flex-wrap gap-2"
        >
          {choices.map(({ value, label }) => (
            <Chip
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: value === when }}
              className="min-h-touch"
              selected={value === when}
              onPress={() => {
                setValue('when', value, { shouldValidate: formState.isSubmitted });
                setPicking(value === 'date' && !dueOn);
              }}
            >
              {label}
            </Chip>
          ))}
        </View>
      </View>
      {when === 'date' ? (
        <View className="gap-1.5">
          <PickerField
            label={t('events.checklist.before')}
            value={dueOn ? eventDay(dueOn, locale) : t('events.checklist.noDate')}
            icon={<CalendarDays size={18} color={colors['muted-foreground']} />}
            open={picking}
            onToggle={() => setPicking(!picking)}
          >
            <Calendar
              value={dueOn || undefined}
              onChange={(day) => {
                setValue('dueOn', day, { shouldValidate: formState.isSubmitted });
                setPicking(false);
              }}
            />
          </PickerField>
          {dateError ? (
            <Text size="xs" tone="destructive" accessibilityRole="alert">
              {fieldError(dateError)}
            </Text>
          ) : null}
        </View>
      ) : null}
      <FormInput
        control={control}
        name="assignee"
        label={t('events.checklist.whoField')}
        placeholder={t('events.checklist.whoPlaceholder')}
        maxLength={60}
      />
      <FormAlert message={formState.errors.root?.message} />
      <Button fullWidth loading={formState.isSubmitting} onPress={() => void submit()}>
        {t(task ? 'events.checklist.save' : 'events.checklist.add')}
      </Button>
    </>
  );
}
