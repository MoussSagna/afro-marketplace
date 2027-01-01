import {
  CHECKLIST_MOMENTS,
  groupProposal,
  offsetDate,
  taskAutoReason,
  type EventChecklistFacts,
  type PlannedEvent,
} from '@afro/common';
import { CalendarClock, CircleCheck, Mail, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Button, Card, Chip, Heading, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { TASK_ICONS } from './checklistIcons';
import type { ChecklistStartState } from './useChecklistStart';
import { useChecklistText } from './useChecklistText';

/** Au départ : la liste proposée selon l'événement et ce qui est prévu, à prendre telle quelle ou à laisser. */
export function ChecklistStart({
  event,
  facts,
  start,
}: {
  event: PlannedEvent;
  facts: EventChecklistFacts;
  start: ChecklistStartState;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const { taskName, offsetLabel } = useChecklistText();
  const choices = CHECKLIST_MOMENTS[event.type];
  const steps = [
    {
      icon: CalendarClock,
      text: t('events.checklist.howDates', { date: shortDate(event.date, locale) }),
    },
    { icon: Sparkles, text: t('events.checklist.howAuto') },
    { icon: Mail, text: t('events.checklist.howMail') },
  ];

  return (
    <View className="gap-4">
      {choices.length > 0 ? (
        <Card className="gap-3 p-4">
          <View className="gap-1">
            <Heading level={2}>{t('events.checklist.momentsTitle')}</Heading>
            <Text size="sm" tone="muted">
              {t('events.checklist.momentsHint')}
            </Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {choices.map(({ id }) => {
              const checked = start.moments.includes(id);
              return (
                <Chip
                  key={id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  className="min-h-touch px-4"
                  selected={checked}
                  onPress={() => start.toggleMoment(id)}
                >
                  {t(`events.checklist.moments.${id}`)}
                </Chip>
              );
            })}
          </View>
        </Card>
      ) : null}

      <Card className="gap-4 p-4" testID="checklist-proposal">
        <View className="gap-1">
          <View className="flex-row items-center justify-between gap-3">
            <Heading level={2} className="flex-1">
              {t('events.checklist.proposal')}
            </Heading>
            <Text size="sm" weight="bold" accessibilityLiveRegion="polite">
              {t('events.checklist.count', { count: start.tasks.length })}
            </Text>
          </View>
          {choices.length === 0 ? (
            <Text size="sm" tone="muted">
              {t('events.checklist.proposalHint')}
            </Text>
          ) : null}
        </View>
        {groupProposal(start.tasks).map(({ offset, tasks }) => (
          <View key={offset ?? 'asap'} className="gap-2">
            <View className="flex-row flex-wrap items-baseline gap-x-2">
              <Heading level={3} className="text-sm text-primary">
                {offset ? offsetLabel(offset) : t('events.checklist.groups.asap')}
              </Heading>
              {offset ? (
                <Text size="xs" tone="muted">
                  {t('events.checklist.onDate', {
                    date: shortDate(offsetDate(event.date, offset), locale),
                  })}
                </Text>
              ) : null}
            </View>
            {tasks.map((task) => {
              const done = taskAutoReason(task, facts) !== null;
              const Icon = done ? CircleCheck : TASK_ICONS[task.templateKey];
              return (
                <View key={task.templateKey} accessible className="flex-row items-center gap-3">
                  <Icon size={18} color={done ? colors.success : colors.primary} />
                  <Text size="sm" className="flex-1">
                    {taskName(task)}
                  </Text>
                  {done ? (
                    <Badge variant="success">{t('events.checklist.alreadyDone')}</Badge>
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}
      </Card>

      {start.error ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {apiError(start.error)}
        </Text>
      ) : null}

      <Button
        variant="ghost"
        size="md"
        fullWidth
        disabled={start.pending}
        onPress={() => start.begin(false)}
      >
        {t('events.checklist.emptyList')}
      </Button>

      <Card className="gap-3.5 p-4">
        <Heading level={2}>{t('events.checklist.howTitle')}</Heading>
        {steps.map(({ icon: Icon, text }) => (
          <View key={text} className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-muted">
              <Icon size={20} color={colors.primary} />
            </View>
            <Text size="sm" className="flex-1">
              {text}
            </Text>
          </View>
        ))}
      </Card>
    </View>
  );
}
