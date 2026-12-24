import {
  EVENT_FILTERS,
  eventListView,
  useEvents,
  type EventFilter,
  type PlannedEvent,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { CalendarCheck, Plus, Search, SearchX, Sparkles, X } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppBottomSheetRef } from '@/components/AppBottomSheet';
import { TabRootHeader, useTabRootHeader } from '@/components/dynamic-header';
import { HeaderIconButton, SearchField } from '@/components/HeaderSearch';
import { AppearItem } from '@/components/AppearItem';
import { QueryState } from '@/components/QueryState';
import { Button, Heading, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { TAB_BAR_SPACE } from '../navigation/GlassTabBar';
import { useCollapseOnScroll } from '../navigation/useCollapseOnScroll';
import { DeleteEventModal } from './DeleteEventModal';
import { EventCard } from './EventCard';
import { EventOptionsSheet } from './EventOptionsSheet';

/** L'état vide illustré (maquette) : un calendrier sur un rond sable, deux éclats. */
function EmptyEvents({ onCreate }: { onCreate(): void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View className="flex-1 items-center justify-center gap-3 px-8 pb-24">
      <View className="mb-3 h-44 w-44 items-center justify-center rounded-full bg-secondary">
        <CalendarCheck size={84} color={colors['title-accent']} strokeWidth={1.3} />
        <View className="absolute right-3 top-4">
          <Sparkles size={26} color={colors.ochre} strokeWidth={1.6} />
        </View>
      </View>
      <Heading level={2} className="text-center">
        {t('events.emptyTitle')}
      </Heading>
      <Text tone="muted" className="text-center">
        {t('events.emptyHint')}
      </Text>
      <Button
        className="mt-3 self-center"
        onPress={onCreate}
        icon={<Plus size={18} color={colors['cta-foreground']} />}
      >
        {t('events.create')}
      </Button>
    </View>
  );
}

/** Le « + » rond, à droite du grand titre et dans la barre du haut. */
function CreateButton({ onPress }: { onPress(): void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('events.create')}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full bg-cta active:opacity-80"
    >
      <Plus size={22} color={colors['cta-foreground']} />
    </Pressable>
  );
}

/** Rien ne correspond à la recherche ou au filtre. */
function NoMatch({ onClear }: { onClear(): void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View className="items-center gap-2 rounded-xl border border-dashed border-border px-6 py-10">
      <SearchX size={40} color={colors['muted-foreground']} />
      <Heading level={3}>{t('events.noMatch')}</Heading>
      <Text tone="muted" className="text-center">
        {t('events.noMatchHint')}
      </Text>
      <Button variant="outline" size="md" className="mt-2" onPress={onClear}>
        {t('messages.clearSearch')}
      </Button>
    </View>
  );
}

/** Les puces Tous / À venir / En cours / Passés, avec leur nombre (recherche comprise). */
function EventFilters({
  value,
  counts,
  onChange,
}: {
  value: EventFilter;
  counts: Record<EventFilter, number>;
  onChange(filter: EventFilter): void;
}) {
  const { t } = useTranslation();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={t('events.filtersLabel')}
      // Une ScrollView prend toute la hauteur libre par défaut : la rangée garde la sienne.
      className="grow-0"
      contentContainerClassName="gap-2 px-5 pb-2 pt-3"
      keyboardShouldPersistTaps="handled"
    >
      {EVENT_FILTERS.map((filter) => {
        const selected = filter === value;
        return (
          <Pressable
            key={filter}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(filter)}
            className={cn(
              'h-11 justify-center rounded-full px-4 active:opacity-80',
              selected ? 'bg-primary' : 'bg-muted',
            )}
          >
            <Text
              size="sm"
              weight={selected ? 'bold' : 'semibold'}
              className={selected ? 'text-primary-foreground' : 'text-foreground'}
            >
              {t('events.filterCount', {
                name: t(`events.filters.${filter}`),
                count: counts[filter],
              })}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/**
 * « Mes événements » (onglet Événements, comme la page /evenements du site) : titre, loupe et « + », puces
 * par période, puis les cartes (en cours, à venir, passés : `eventListView` de @afro/common).
 */
export function EventsListScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const events = useEvents();
  const header = useTabRootHeader(useCollapseOnScroll());
  const [filter, setFilter] = useState<EventFilter>('tous');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const options = useRef<AppBottomSheetRef>(null);
  /** L'événement du menu « ⋮ » ouvert, et celui dont on confirme la suppression. */
  const [selected, setSelected] = useState<PlannedEvent | null>(null);
  const [deleting, setDeleting] = useState<PlannedEvent | null>(null);
  const today = todayIso();
  const view = useMemo(
    () => eventListView(events.data ?? [], { filter, query, today }),
    [events.data, filter, query, today],
  );
  const create = () => router.push('/evenements/nouveau');
  const hasEvents = Boolean(events.data?.length);

  function toggleSearch() {
    // Fermer la recherche l'efface : rien de caché ne filtre la liste.
    setQuery('');
    setSearching(!searching);
  }

  function clear() {
    setQuery('');
    setFilter('tous');
  }

  /** Le grand titre (loupe, « + ») : dans la liste (il défile avec elle), ou au-dessus des autres états. */
  const title = (
    <View className="px-5 pt-2">
      <View {...header.titleProps} className="flex-row items-center justify-between">
        <Heading className="shrink">{t('events.listTitle')}</Heading>
        {hasEvents ? (
          <View className="flex-row items-center gap-2">
            <HeaderIconButton
              label={t(searching ? 'messages.closeSearch' : 'events.search')}
              active={searching}
              onPress={toggleSearch}
            >
              {searching ? (
                <X size={24} color={colors.foreground} />
              ) : (
                <Search size={24} color={colors.foreground} />
              )}
            </HeaderIconButton>
            <CreateButton onPress={create} />
          </View>
        ) : null}
      </View>
      {hasEvents && searching ? (
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder={t('events.search')}
          clearLabel={t('messages.clearSearch')}
        />
      ) : null}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {hasEvents ? null : title}

      <View className="flex-1">
        <QueryState
          isPending={events.isPending}
          isError={events.isError}
          onRetry={() => void events.refetch()}
          loadingLabel={t('events.loading')}
        >
          {hasEvents ? (
            <FlatList
              ListHeaderComponent={
                <>
                  {title}
                  <EventFilters value={filter} counts={view.counts} onChange={setFilter} />
                </>
              }
              // Le titre et les puces ont leurs propres marges, jusqu'aux bords de l'écran.
              ListHeaderComponentStyle={{ marginHorizontal: -20, marginBottom: -6 }}
              data={view.events}
              keyExtractor={(summary) => summary.event.id}
              renderItem={({ item, index }) => (
                <AppearItem index={index}>
                  <EventCard
                    summary={item}
                    today={today}
                    onOptions={() => {
                      setSelected(item.event);
                      options.current?.present();
                    }}
                  />
                </AppearItem>
              )}
              accessibilityLabel={t('events.listTitle')}
              testID="events-list"
              {...header.scrollProps}
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-3.5 px-5"
              contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
              ListEmptyComponent={<NoMatch onClear={clear} />}
            />
          ) : (
            <EmptyEvents onCreate={create} />
          )}
        </QueryState>
      </View>

      {hasEvents ? (
        <TabRootHeader
          {...header.barProps}
          title={t('events.listTitle')}
          actions={<CreateButton onPress={create} />}
        />
      ) : null}

      <EventOptionsSheet
        ref={options}
        eventId={selected?.id ?? ''}
        onDelete={() => setDeleting(selected)}
      />
      <DeleteEventModal event={deleting} onClose={() => setDeleting(null)} />
    </SafeAreaView>
  );
}
