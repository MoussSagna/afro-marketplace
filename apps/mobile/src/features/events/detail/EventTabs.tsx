import { Euro, LayoutGrid, ListChecks, UserCheck, Users } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/** Les onglets de « Mon événement », comme sur le site. */
const TABS = [
  { id: 'apercu', label: 'events.detail.tabOverview', icon: LayoutGrid },
  { id: 'checklist', label: 'events.checklist.tab', icon: ListChecks },
  { id: 'budget', label: 'events.detail.tabBudget', icon: Euro },
  { id: 'prestataires', label: 'events.detail.tabProviders', icon: Users },
  { id: 'invites', label: 'events.detail.tabGuests', icon: UserCheck },
] as const;
export type EventTab = (typeof TABS)[number]['id'];

export function EventTabs({
  value,
  onChange,
  urgentTasks,
}: {
  value: EventTab;
  onChange(tab: EventTab): void;
  /** Les tâches en retard ou à faire dans les 7 jours : la pastille de « Checklist ». */
  urgentTasks: number;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={t('events.detail.tabs')}
      contentContainerClassName="gap-1.5 px-5"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const on = id === value;
        const badge = id === 'checklist' ? urgentTasks : 0;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={
              badge > 0 ? t('events.checklist.tabUrgent', { count: badge }) : undefined
            }
            onPress={() => onChange(id)}
            className={cn(
              'min-h-touch flex-row items-center gap-2 rounded-full px-4',
              on ? 'bg-primary' : 'active:bg-muted',
            )}
          >
            <Icon size={18} color={on ? colors['primary-foreground'] : colors.foreground} />
            <Text
              size="sm"
              weight="bold"
              className={on ? 'text-primary-foreground' : 'text-foreground'}
            >
              {t(label)}
            </Text>
            {badge > 0 ? (
              <View className="min-w-5 items-center rounded-full bg-accent px-1.5">
                <Text size="caption" weight="bold" className="text-accent-foreground">
                  {badge}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
