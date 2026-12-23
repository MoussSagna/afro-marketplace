import { Euro, LayoutGrid, UserCheck, Users } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/** Les onglets de « Mon événement », comme sur le site. */
const TABS = [
  { id: 'apercu', label: 'events.detail.tabOverview', icon: LayoutGrid },
  { id: 'budget', label: 'events.detail.tabBudget', icon: Euro },
  { id: 'prestataires', label: 'events.detail.tabProviders', icon: Users },
  { id: 'invites', label: 'events.detail.tabGuests', icon: UserCheck },
] as const;
export type EventTab = (typeof TABS)[number]['id'];

export function EventTabs({ value, onChange }: { value: EventTab; onChange(tab: EventTab): void }) {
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
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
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
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
