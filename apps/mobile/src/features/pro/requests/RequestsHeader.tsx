import {
  PROVIDER_REQUEST_TABS,
  type ProviderRequestTab,
  type QuoteRequestSummary,
} from '@afro/common';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SearchField } from '@/components/HeaderSearch';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { useTabBarStore } from '../../navigation/tabBarStore';

/** La ligne de recherche (44) et l'écart sous elle (12) : ce qui sort de l'écran quand l'en-tête se réduit. */
const SEARCH_ROW = 56;
/** La place à laisser en haut de la liste : marges (8 + 12), recherche, onglets (44). */
export const REQUESTS_HEADER_HEIGHT = 8 + SEARCH_ROW + 44 + 12;

/**
 * L'en-tête posé sur la liste : la recherche et le bouton des filtres, puis les 5 onglets en pastilles. Il se
 * réduit avec la barre du bas : il glisse vers le haut (sa hauteur ne change pas, la liste ne saute donc pas) et
 * la recherche devient une icône à côté des onglets. Une recherche en cours reste visible.
 */
export function RequestsHeader({
  tab,
  counts,
  onTabChange,
  query,
  onQueryChange,
  filtersActive,
  onOpenFilters,
}: {
  tab: ProviderRequestTab;
  counts: Record<ProviderRequestTab, readonly QuoteRequestSummary[]>;
  onTabChange(tab: ProviderRequestTab): void;
  query: string;
  onQueryChange(query: string): void;
  filtersActive: boolean;
  onOpenFilters(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const scrolledDown = useTabBarStore((s) => s.collapsed);
  const collapsed = scrolledDown && query.trim() === '';
  // Toucher la loupe remonte un champ neuf, qui prend le clavier en apparaissant.
  const [focusCount, setFocusCount] = useState(0);
  const shift = useSharedValue(0);
  useEffect(() => {
    shift.value = withTiming(collapsed ? -SEARCH_ROW : 0, { duration: 200 });
  }, [collapsed, shift]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: shift.value }] }));

  const filtersButton = (
    <RoundButton
      label={t(filtersActive ? 'proRequests.filtersActive' : 'proRequests.filters')}
      onPress={onOpenFilters}
    >
      <SlidersHorizontal size={20} color={colors.foreground} />
      {filtersActive ? (
        <View className="absolute right-2 top-2 h-2 w-2 rounded-full bg-cta" />
      ) : null}
    </RoundButton>
  );

  return (
    <Animated.View
      testID="requests-header"
      className="absolute left-0 right-0 top-0 border-b border-border bg-background pb-3 pt-2"
      style={slide}
    >
      <View
        className="mb-3 h-11 flex-row items-center gap-2 px-5"
        accessibilityElementsHidden={collapsed}
        importantForAccessibility={collapsed ? 'no-hide-descendants' : 'auto'}
      >
        <SearchField
          key={focusCount}
          value={query}
          onChange={onQueryChange}
          placeholder={t('proRequests.search')}
          clearLabel={t('proRequests.clearSearch')}
          autoFocus={focusCount > 0}
          className="h-11 flex-1"
        />
        {collapsed ? null : filtersButton}
      </View>
      <View className="h-11 flex-row items-center gap-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="tablist"
          accessibilityLabel={t('requests.tabs')}
          contentContainerClassName="gap-2 px-5"
          keyboardShouldPersistTaps="handled"
          className="flex-1"
        >
          {PROVIDER_REQUEST_TABS.map((id) => (
            <TabPill
              key={id}
              id={id}
              count={counts[id].length}
              selected={id === tab}
              onPress={() => onTabChange(id)}
            />
          ))}
        </ScrollView>
        {collapsed ? (
          <View className="flex-row gap-2 pr-5">
            <RoundButton
              label={t('proRequests.openSearch')}
              onPress={() => {
                setFocusCount((n) => n + 1);
                useTabBarStore.getState().expand();
              }}
            >
              <Search size={20} color={colors.foreground} />
            </RoundButton>
            {filtersButton}
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

function TabPill({
  id,
  count,
  selected,
  onPress,
}: {
  id: ProviderRequestTab;
  count: number;
  selected: boolean;
  onPress(): void;
}) {
  const { t } = useTranslation();
  const name = t(`proRequests.tabNames.${id}`);
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={t('proRequests.tabLabel', { name, count })}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        'h-11 flex-row items-center gap-1.5 rounded-full border px-4 active:opacity-80',
        selected ? 'border-sidebar bg-sidebar' : 'border-border bg-card',
      )}
    >
      <Text size="sm" weight="bold" className={selected ? 'text-sidebar-foreground' : undefined}>
        {name}
      </Text>
      {count > 0 ? (
        <View
          className={cn(
            'min-w-5 items-center rounded-full px-1.5',
            id === 'toHandle' ? 'bg-accent' : 'bg-muted',
          )}
        >
          <Text
            size="caption"
            weight="bold"
            className={id === 'toHandle' ? 'text-accent-foreground' : 'text-muted-foreground'}
          >
            {count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function RoundButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress(): void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card active:opacity-80"
    >
      {children}
    </Pressable>
  );
}
