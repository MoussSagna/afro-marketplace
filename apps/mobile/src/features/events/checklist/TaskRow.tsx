import type { ChecklistItem } from '@afro/common';
import { Check, ChevronRight, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { useChecklistText } from './useChecklistText';

/** Une tâche : la case à cocher, puis son nom et sa date, qui ouvrent sa fiche. */
export function TaskRow({
  item,
  onToggle,
  onOpen,
}: {
  item: ChecklistItem;
  onToggle(done: boolean): void;
  onOpen(): void;
}) {
  const { task, done, auto, timing } = item;
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { taskName, autoReason, dateLabel } = useChecklistText();
  const name = taskName(task);
  const late = timing === 'late' && !done;
  const reason = auto ? autoReason(auto) : undefined;
  const details = [
    done ? (auto ? undefined : t('events.checklist.doneByYou')) : dateLabel(item),
    done ? undefined : task.assignee,
    task.templateKey ? undefined : t('events.checklist.addedByYou'),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View className="flex-row items-center border-t border-border pl-2">
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={name}
        onPress={() => onToggle(!done)}
        className="h-12 w-12 items-center justify-center active:opacity-70"
      >
        <View
          className={cn(
            'h-[26px] w-[26px] items-center justify-center rounded-lg border-2',
            done ? 'border-success bg-success' : 'border-muted-foreground bg-card',
          )}
        >
          {done ? <Check size={16} color={colors['primary-foreground']} strokeWidth={3} /> : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[name, reason, details].filter(Boolean).join(', ')}
        onPress={onOpen}
        className="min-h-[56px] flex-1 flex-row items-center gap-2 py-2.5 pl-1 pr-4 active:opacity-70"
      >
        <View className="flex-1 gap-0.5">
          <Text
            size="sm"
            weight="bold"
            tone={done ? 'muted' : 'default'}
            className={cn(done && 'line-through')}
          >
            {name}
          </Text>
          {reason ? (
            <View className="flex-row items-center gap-1.5">
              <Sparkles size={13} color={colors.success} />
              <Text size="xs" weight="bold" tone="success" className="flex-1">
                {reason}
              </Text>
            </View>
          ) : null}
          {details ? (
            <Text
              size="xs"
              weight={late ? 'bold' : 'regular'}
              className={late ? 'text-warning' : 'text-muted-foreground'}
            >
              {details}
            </Text>
          ) : null}
        </View>
        <ChevronRight size={18} color={colors['muted-foreground']} />
      </Pressable>
    </View>
  );
}
