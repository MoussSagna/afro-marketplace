import { useMoveEventTasks, type TaskShift } from '@afro/common';
import { ArrowRight, CalendarClock, Lock } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Text } from '@/components/ui';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { shortDate, shortDateWithYear } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { useChecklistText } from './useChecklistText';

/** Combien de tâches sont montrées en exemple. */
const EXAMPLES = 3;

export interface EventDateChange {
  /** L'ancienne et la nouvelle date de l'événement. */
  from: string;
  to: string;
  shift: TaskShift;
}

/** « Décaler aussi tes tâches ? » : proposé une fois la nouvelle date de l'événement enregistrée. */
export function ShiftTasksSheet({
  eventId,
  change,
  onClose,
}: {
  eventId: string;
  change: EventDateChange | null;
  /** `true` : tâches décalées (le message est déjà affiché) ; `false` : dates gardées. */
  onClose(moved: boolean): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const { taskName } = useChecklistText();
  const move = useMoveEventTasks(eventId);
  const todo = change?.shift.moves.filter((m) => !m.done) ?? [];
  const kept = change?.shift.kept ?? [];
  const others = todo.length - EXAMPLES;
  const dayLabel = (day: string | null | undefined) =>
    day ? shortDate(day, locale) : t('events.checklist.groups.asap');

  const confirm = () =>
    move.mutate(
      {
        moves: (change?.shift.moves ?? []).map(({ task, dueOn }) => ({ taskId: task.id, dueOn })),
      },
      {
        onSuccess: () => {
          toast({
            title: t('events.checklist.shifted', { count: todo.length }),
            description: t('events.checklist.shiftedHint'),
          });
          onClose(true);
        },
      },
    );

  return (
    <BottomSheet
      visible={change !== null}
      onClose={() => onClose(false)}
      locked={move.isPending}
      title={t('events.checklist.shiftTitle')}
      closeLabel={t('common.close')}
    >
      {change ? (
        <Text size="sm" tone="muted">
          {t('events.checklist.shiftSaved', {
            from: shortDate(change.from, locale),
            to: shortDateWithYear(change.to, locale),
          })}
        </Text>
      ) : null}
      <View>
        {todo.slice(0, EXAMPLES).map(({ task, dueOn }, index) => (
          <View
            key={task.id}
            accessible
            accessibilityLabel={t('events.checklist.shiftLine', {
              name: taskName(task),
              from: dayLabel(task.dueOn),
              to: dayLabel(dueOn),
            })}
            className={cn('gap-0.5 py-2.5', index > 0 && 'border-t border-border')}
          >
            <Text size="sm" weight="bold">
              {taskName(task)}
            </Text>
            <View className="flex-row flex-wrap items-center gap-2">
              <Text size="sm" tone="muted">
                {dayLabel(task.dueOn)}
              </Text>
              <ArrowRight size={15} color={colors['muted-foreground']} />
              <Text size="sm" weight="bold">
                {dayLabel(dueOn)}
              </Text>
            </View>
          </View>
        ))}
        {others > 0 ? (
          <Text size="sm" tone="muted">
            {t('events.checklist.shiftOthers', { count: others })}
          </Text>
        ) : null}
      </View>
      {kept[0] ? (
        <View accessible className="flex-row gap-3 rounded-2xl bg-muted p-3.5">
          <Lock size={16} color={colors['muted-foreground']} />
          <Text size="sm" tone="muted" className="flex-1">
            {t('events.checklist.shiftKept', { count: kept.length, name: taskName(kept[0]) })}
          </Text>
        </View>
      ) : null}
      <FormAlert message={move.isError ? apiError(move.error) : null} />
      <Button
        fullWidth
        loading={move.isPending}
        onPress={confirm}
        icon={<CalendarClock size={18} color={colors['cta-foreground']} />}
      >
        {t('events.checklist.shiftConfirm', { count: todo.length })}
      </Button>
      <Button
        variant="outline"
        size="md"
        fullWidth
        disabled={move.isPending}
        onPress={() => onClose(false)}
      >
        {t('events.checklist.shiftKeep')}
      </Button>
    </BottomSheet>
  );
}
