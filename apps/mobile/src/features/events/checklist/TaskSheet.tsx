import {
  taskTarget,
  type Category,
  type ChecklistItem,
  type PlannedEvent,
  type TaskTarget,
} from '@afro/common';
import { useRouter, type Href } from 'expo-router';
import {
  CalendarDays,
  Check,
  Megaphone,
  Search,
  Sparkles,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { publishNeedHref } from '../needs/needHref';
import { useChecklistText } from './useChecklistText';

/** Les onglets de l'événement où se font certaines tâches. */
export type ChecklistTargetTab = 'invites' | 'budget';

/** La fiche d'une tâche, dans le panneau du bas : agir (chercher, publier un besoin…), puis « C'est fait ». */
export function TaskSheet({
  item,
  event,
  categories,
  onClose,
  onToggle,
  onTab,
}: {
  item: ChecklistItem | undefined;
  event: PlannedEvent;
  categories: Category[];
  onClose(): void;
  onToggle(done: boolean): void;
  onTab(tab: ChecklistTargetTab): void;
}) {
  const { t } = useTranslation();
  const { taskName } = useChecklistText();
  return (
    <BottomSheet
      visible={!!item}
      onClose={onClose}
      title={item ? taskName(item.task) : ''}
      closeLabel={t('events.checklist.close')}
    >
      {item ? (
        <TaskDetails
          item={item}
          event={event}
          target={taskTarget(item.task, event.date, categories, todayIso())}
          onClose={onClose}
          onToggle={onToggle}
          onTab={onTab}
        />
      ) : null}
    </BottomSheet>
  );
}

function TaskDetails({
  item,
  event,
  target,
  onClose,
  onToggle,
  onTab,
}: {
  item: ChecklistItem;
  event: PlannedEvent;
  target: TaskTarget | null;
  onClose(): void;
  onToggle(done: boolean): void;
  onTab(tab: ChecklistTargetTab): void;
}) {
  const { task, done } = item;
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const { statusLabel, offsetLabel, whoFor, autoTickHint } = useChecklistText();
  const hint = done ? null : autoTickHint(task);
  const when = task.dueOn
    ? shortDate(task.dueOn, locale)
    : t(task.offset ? 'events.checklist.groups.asap' : 'events.checklist.groups.undated');

  /** Le panneau resterait par-dessus l'écran suivant : on le ferme d'abord. */
  function go(href: Href) {
    onClose();
    router.push(href);
  }

  return (
    <>
      <Text size="sm" tone="muted">
        {statusLabel(item)}
      </Text>
      {target && !done ? (
        target.kind === 'find' ? (
          <View className="gap-2">
            <Button
              variant="primary"
              fullWidth
              icon={<Search size={18} color={colors['primary-foreground']} />}
              onPress={() =>
                go({
                  pathname: '/evenements/[eventId]/ajouter',
                  params: {
                    eventId: event.id,
                    categorie: target.groupSlug ?? target.categorySlugs[0]!,
                  },
                })
              }
            >
              {t('events.checklist.find', { who: whoFor(task) })}
            </Button>
            <Button
              variant="outline"
              fullWidth
              icon={<Megaphone size={18} color={colors.primary} />}
              onPress={() => go(publishNeedHref(event.id, target.categorySlugs[0]))}
            >
              {t('events.needs.publish')}
            </Button>
          </View>
        ) : target.kind === 'budget' ? (
          <Button
            variant="primary"
            fullWidth
            onPress={() =>
              go({
                pathname: '/evenements/[eventId]/modifier',
                params: { eventId: event.id, etape: '4' },
              })
            }
          >
            {t('events.checklist.openBudget')}
          </Button>
        ) : (
          <Button
            variant="primary"
            fullWidth
            onPress={() => {
              onClose();
              onTab(target.kind === 'guests' ? 'invites' : 'budget');
            }}
          >
            {t(
              target.kind === 'guests'
                ? 'events.checklist.openGuests'
                : 'events.checklist.openExpenses',
            )}
          </Button>
        )
      ) : null}

      <View className="gap-3">
        <Detail
          icon={CalendarDays}
          label={t(task.dueOn ? 'events.checklist.dueLabel' : 'events.checklist.when')}
          value={[when, task.offset && offsetLabel(task.offset)].filter(Boolean).join(' · ')}
        />
        <Detail
          icon={UserRound}
          label={t('events.checklist.assignee')}
          value={task.assignee ?? t('events.checklist.nobody')}
        />
      </View>

      {hint ? (
        <View accessible className="flex-row gap-3 rounded-2xl bg-muted p-3.5">
          <Sparkles size={16} color={colors['muted-foreground']} />
          <Text size="sm" tone="muted" className="flex-1">
            {hint}
          </Text>
        </View>
      ) : null}

      <Button
        variant={done ? 'outline' : 'cta'}
        fullWidth
        icon={done ? undefined : <Check size={18} color={colors['cta-foreground']} />}
        onPress={() => {
          onClose();
          onToggle(!done);
        }}
      >
        {t(done ? 'events.checklist.markUndone' : 'events.checklist.markDone')}
      </Button>
    </>
  );
}

function Detail({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  const colors = useThemeColors();
  return (
    <View accessible className="flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-muted">
        <Icon size={20} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text size="xs" tone="muted">
          {label}
        </Text>
        <Text size="sm" weight="bold">
          {value}
        </Text>
      </View>
    </View>
  );
}
