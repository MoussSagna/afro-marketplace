import {
  groupTodo,
  summarizeEventChecklist,
  useToggleEventTask,
  type Category,
  type ChecklistItem,
  type EventChecklist,
  type PlannedEvent,
} from '@afro/common';
import { Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, Chip, EmptyState, Heading, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { todayIso } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { ChecklistProgress } from './ChecklistProgress';
import { TaskRow } from './TaskRow';
import { TaskSheet, type ChecklistTargetTab } from './TaskSheet';
import { useChecklistText } from './useChecklistText';

/** La checklist commencée : progression, tâches à faire par échéance, tâches faites. */
export function ChecklistView({
  event,
  checklist,
  categories,
  onTab,
}: {
  event: PlannedEvent;
  checklist: EventChecklist;
  categories: Category[];
  onTab(tab: ChecklistTargetTab): void;
}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const { taskName, groupTitle } = useChecklistText();
  const summary = summarizeEventChecklist(checklist, todayIso());
  const [showDone, setShowDone] = useState(false);
  // Par son id : la fiche ouverte suit la liste quand la tâche change.
  const [openId, setOpenId] = useState<string | null>(null);
  const toggle = useToggleEventTask(event.id);
  const shown = showDone ? summary.done : summary.todo;
  const opened = [...summary.todo, ...summary.done].find((i) => i.task.id === openId);

  function setDone({ task }: ChecklistItem, done: boolean) {
    const save = (next: boolean) =>
      toggle.mutate(
        { taskId: task.id, done: next },
        {
          onError: (error) =>
            toast({
              tone: 'info',
              title: t('events.checklist.toggleError'),
              description: apiError(error),
            }),
        },
      );
    save(done);
    toast({
      title: t(done ? 'events.checklist.doneToast' : 'events.checklist.undoneToast'),
      description: taskName(task),
      action: { label: t('events.checklist.undo'), onPress: () => save(!done) },
    });
  }

  const row = (item: ChecklistItem) => (
    <TaskRow
      key={item.task.id}
      item={item}
      onToggle={(done) => setDone(item, done)}
      onOpen={() => setOpenId(item.task.id)}
    />
  );

  if (summary.total === 0) {
    return (
      <EmptyState
        title={t('events.checklist.emptyTitle')}
        description={t('events.checklist.emptyHint')}
      />
    );
  }

  return (
    <View className="gap-4">
      <ChecklistProgress summary={summary} />
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('events.checklist.filter')}
        className="flex-row gap-2"
      >
        {[
          { done: false, label: t('events.checklist.todo', { count: summary.todo.length }) },
          { done: true, label: t('events.checklist.doneTab', { count: summary.done.length }) },
        ].map(({ done, label }) => (
          <Chip
            key={String(done)}
            accessibilityRole="radio"
            accessibilityState={{ checked: showDone === done }}
            className="min-h-touch px-4"
            selected={showDone === done}
            onPress={() => setShowDone(done)}
          >
            {label}
          </Chip>
        ))}
      </View>
      {shown.length === 0 ? (
        <EmptyState
          title={t(showDone ? 'events.checklist.noneDone' : 'events.checklist.allDone')}
          description={t(
            showDone ? 'events.checklist.noneDoneHint' : 'events.checklist.allDoneHint',
          )}
        />
      ) : showDone ? (
        <Card className="overflow-hidden" testID="tasks-done">
          {shown.map(row)}
        </Card>
      ) : (
        groupTodo(shown).map((group) => (
          <Card key={group.id} className="overflow-hidden" testID={`tasks-${group.id}`}>
            <View className="flex-row items-center justify-between gap-3 px-4 py-3">
              <Heading level={3} className={group.timing === 'late' ? 'text-warning' : undefined}>
                {groupTitle(group)}
              </Heading>
              <Text size="xs" tone="muted">
                {t('events.checklist.count', { count: group.items.length })}
              </Text>
            </View>
            {group.items.map(row)}
          </Card>
        ))
      )}
      <View accessible className="flex-row gap-3 rounded-2xl bg-muted p-3.5">
        <Sparkles size={16} color={colors['muted-foreground']} />
        <Text size="sm" tone="muted" className="flex-1">
          {t('events.checklist.autoHint')}
        </Text>
      </View>

      <TaskSheet
        item={opened}
        event={event}
        categories={categories}
        onClose={() => setOpenId(null)}
        onToggle={(done) => opened && setDone(opened, done)}
        onTab={onTab}
      />
    </View>
  );
}
