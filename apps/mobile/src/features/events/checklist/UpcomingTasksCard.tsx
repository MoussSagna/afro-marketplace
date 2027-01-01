import { summarizeEventChecklist, type EventChecklist, type PlannedEvent } from '@afro/common';
import { ListChecks } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Heading, Text } from '@/components/ui';
import { todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { ChecklistRing } from './ChecklistRing';
import { TaskRow } from './TaskRow';
import { useTaskToggle } from './useTaskToggle';

/** Combien de tâches dans la « Vue d'ensemble » (le reste : « Tout voir »). */
const OVERVIEW_TASKS = 3;

/** « À faire bientôt » (« Vue d'ensemble ») : la progression et les prochaines tâches, à cocher sur place. */
export function UpcomingTasksCard({
  event,
  checklist,
  onShowChecklist,
}: {
  event: PlannedEvent;
  checklist: EventChecklist;
  /** Ouvre l'onglet « Checklist », sur une tâche si on la donne. */
  onShowChecklist(taskId?: string): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const today = todayIso();
  const setDone = useTaskToggle(event.id);
  const summary = summarizeEventChecklist(checklist, today);
  const next = summary.todo.slice(0, OVERVIEW_TASKS);

  if (!checklist.started) {
    // Un événement passé n'a plus rien à préparer.
    if (event.date < today) return null;
    return (
      <Card className="gap-3.5 p-4" testID="upcoming-tasks">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-xl bg-muted">
            <ListChecks size={24} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Heading level={2}>{t('events.checklist.inviteTitle')}</Heading>
            <Text size="sm" tone="muted">
              {t('events.checklist.inviteHint')}
            </Text>
          </View>
        </View>
        <Button variant="outline" size="md" fullWidth onPress={() => onShowChecklist()}>
          {t('events.checklist.inviteAction')}
        </Button>
      </Card>
    );
  }
  if (summary.total === 0) return null;

  return (
    <Card className="overflow-hidden" testID="upcoming-tasks">
      <View className="flex-row items-center gap-4 p-4">
        <ChecklistRing percent={summary.percent} size={72} />
        <View className="flex-1">
          <Heading level={2}>
            {t(next.length > 0 ? 'events.checklist.soonTitle' : 'events.checklist.allDone')}
          </Heading>
          <Text size="sm" tone="muted">
            {t('events.checklist.doneOf', { done: summary.done.length, count: summary.total })}
          </Text>
        </View>
      </View>
      {next.map((item) => (
        <TaskRow
          key={item.task.id}
          item={item}
          onToggle={(done) => setDone(item, done)}
          onOpen={() => onShowChecklist(item.task.id)}
        />
      ))}
      <View className="border-t border-border px-4 py-3">
        <Button
          variant="outline"
          size="md"
          fullWidth
          accessibilityLabel={t('events.checklist.seeAll')}
          onPress={() => onShowChecklist()}
        >
          {t('events.detail.seeAll')}
        </Button>
      </View>
    </Card>
  );
}
