import {
  filterGuests,
  guestGroups,
  hasGuestFilters,
  NO_GUEST_FILTERS,
  sortGuests,
  summarizeEventGuests,
  useEventGuests,
  type EventGuest,
  type GuestFilters,
  type GuestSort,
  type PlannedEvent,
} from '@afro/common';
import { SlidersHorizontal } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SearchField } from '@/components/HeaderSearch';
import { QueryState } from '@/components/QueryState';
import { Button, EmptyState, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { GuestCard } from './GuestCard';
import { GuestFiltersSheet } from './GuestFiltersSheet';
import { GuestSheet } from './GuestSheet';
import { GuestStats } from './GuestStats';

/** Les cartes arrivent par paquets (« Voir 30 de plus »), comme sur le site au téléphone. */
const PAGE_SIZE = 30;

/** L'onglet « Invités » de « Mon événement » : les chiffres, la recherche, les cartes et la fiche d'un invité. */
export function GuestsTab({ event }: { event: PlannedEvent }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const guests = useEventGuests(event.id);
  return (
    // Cet onglet n'a pas de barre en bas : la liste s'arrête au-dessus de la zone sûre.
    <View className="gap-4" style={{ paddingBottom: insets.bottom }}>
      <QueryState
        isPending={guests.isPending}
        // Une liste déjà affichée reste à l'écran si son rechargement échoue.
        isError={guests.isError && !guests.data}
        onRetry={() => void guests.refetch()}
        loadingLabel={t('events.guestList.loading')}
      >
        {guests.data?.length ? (
          <GuestList guests={guests.data} planned={event.guestCount} />
        ) : (
          <EmptyState
            className="py-6"
            title={t('events.guestList.empty')}
            description={t('events.guestList.emptyHint')}
          />
        )}
        <Text size="xs" tone="muted" className="text-center">
          {t('events.guestList.note')}
        </Text>
      </QueryState>
    </View>
  );
}

function GuestList({ guests, planned }: { guests: EventGuest[]; planned: number }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [filters, setFilters] = useState<GuestFilters>(NO_GUEST_FILTERS);
  const [sort, setSort] = useState<GuestSort>('name');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Par son id : la fiche ouverte suit la liste quand la réponse change.
  const [openId, setOpenId] = useState<string | null>(null);

  const summary = useMemo(() => summarizeEventGuests(guests), [guests]);
  const groups = useMemo(() => guestGroups(guests), [guests]);
  const visible = useMemo(
    () => sortGuests(filterGuests(guests, filters), sort),
    [guests, filters, sort],
  );
  const cards = visible.slice(0, limit);
  const rest = visible.length - cards.length;
  const sheetActive = filters.group !== '' || sort !== 'name';

  function change(patch: Partial<GuestFilters>) {
    setFilters({ ...filters, ...patch });
    setLimit(PAGE_SIZE);
  }

  return (
    <>
      <GuestStats
        summary={summary}
        planned={planned}
        active={filters.status}
        onSelect={(status) => change({ status })}
      />

      <View className="gap-2.5">
        <View className="flex-row items-center gap-2">
          <View className="flex-1">
            <SearchField
              className="h-12"
              autoFocus={false}
              value={filters.query}
              onChange={(query) => change({ query })}
              placeholder={t('events.guestList.search')}
              clearLabel={t('events.guestList.clearSearch')}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              sheetActive
                ? 'events.guestList.sortAndFilterActive'
                : 'events.guestList.sortAndFilter',
            )}
            onPress={() => setFiltersOpen(true)}
            className="h-12 w-12 items-center justify-center rounded-full border border-input bg-card active:opacity-80"
          >
            <SlidersHorizontal size={20} color={colors.foreground} />
            {sheetActive ? (
              <View className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-cta" />
            ) : null}
          </Pressable>
        </View>
        <Text size="sm" weight="medium" tone="muted" accessibilityLiveRegion="polite">
          {[
            hasGuestFilters(filters)
              ? t('events.guestList.countOf', { count: visible.length, total: guests.length })
              : t('events.guestList.count', { count: guests.length }),
            filters.group,
            t(`events.guestList.sorts.${sort}`),
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>

        {cards.map((guest) => (
          <GuestCard key={guest.id} guest={guest} onOpen={setOpenId} />
        ))}
        {visible.length === 0 ? (
          <EmptyState
            className="py-6"
            title={t('events.guestList.noMatch')}
            description={t('events.guestList.noMatchHint')}
            action={
              <Button variant="outline" size="md" onPress={() => change(NO_GUEST_FILTERS)}>
                {t('events.guestList.clearFilters')}
              </Button>
            }
          />
        ) : null}
        {rest > 0 ? (
          <Button variant="outline" size="md" fullWidth onPress={() => setLimit(limit + PAGE_SIZE)}>
            {t('events.guestList.more', { count: Math.min(PAGE_SIZE, rest) })}
          </Button>
        ) : null}
      </View>

      <GuestFiltersSheet
        visible={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        sort={sort}
        onSortChange={setSort}
        groups={groups}
        group={filters.group}
        onGroupChange={(group) => change({ group })}
      />
      <GuestSheet
        guest={guests.find((g) => g.id === openId) ?? null}
        onClose={() => setOpenId(null)}
      />
    </>
  );
}
