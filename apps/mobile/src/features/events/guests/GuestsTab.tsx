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
import { SearchField } from '@/components/HeaderSearch';
import { QueryState } from '@/components/QueryState';
import { Button, EmptyState, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { GuestCard } from './GuestCard';
import { GuestFiltersSheet } from './GuestFiltersSheet';
import { GuestSheet } from './GuestSheet';
import { GuestStats } from './GuestStats';
import { useExportGuests } from './useExportGuests';
import type { GuestSelection } from './useGuestSelection';

/** Les cartes arrivent par paquets (« Voir 30 de plus »), comme sur le site au téléphone. */
const PAGE_SIZE = 30;
const NO_GUESTS: EventGuest[] = [];

/**
 * L'onglet « Invités » de « Mon événement » : les chiffres, la recherche, les cartes, et le panneau du bas (fiche,
 * ajout, modification). `adding` vient de l'écran : le bouton « Ajouter un invité » est dans sa barre du bas.
 */
export function GuestsTab({
  event,
  adding,
  onAddingChange,
  selection,
}: {
  event: PlannedEvent;
  adding: boolean;
  onAddingChange(adding: boolean): void;
  /** Les invités cochés ; les actions sont dans la barre du bas de l'écran. */
  selection: GuestSelection;
}) {
  const { t } = useTranslation();
  const guests = useEventGuests(event.id);
  const list = guests.data ?? NO_GUESTS;
  const groups = useMemo(() => guestGroups(list), [list]);
  // Par son id : la fiche ouverte suit la liste quand l'invité change.
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <View className="gap-4">
      <QueryState
        isPending={guests.isPending}
        // Une liste déjà affichée reste à l'écran si son rechargement échoue.
        isError={guests.isError && !guests.data}
        onRetry={() => void guests.refetch()}
        loadingLabel={t('events.guestList.loading')}
      >
        {list.length > 0 ? (
          <GuestList
            event={event}
            guests={list}
            groups={groups}
            selection={selection}
            onOpen={setOpenId}
          />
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
      <GuestSheet
        eventId={event.id}
        guest={list.find((g) => g.id === openId) ?? null}
        adding={adding}
        guests={list}
        groups={groups}
        onClose={() => {
          setOpenId(null);
          onAddingChange(false);
        }}
      />
    </View>
  );
}

function GuestList({
  event,
  guests,
  groups,
  selection,
  onOpen,
}: {
  event: PlannedEvent;
  guests: EventGuest[];
  groups: string[];
  selection: GuestSelection;
  onOpen(id: string): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [filters, setFilters] = useState<GuestFilters>(NO_GUEST_FILTERS);
  const [sort, setSort] = useState<GuestSort>('name');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { exportGuests, exporting, failed: exportFailed } = useExportGuests(event);

  const summary = useMemo(() => summarizeEventGuests(guests), [guests]);
  const visible = useMemo(
    () => sortGuests(filterGuests(guests, filters), sort),
    [guests, filters, sort],
  );
  const cards = visible.slice(0, limit);
  const rest = visible.length - cards.length;
  const allSelected = visible.length > 0 && visible.every((g) => selection.ids.has(g.id));
  const sheetActive = filters.group !== '' || sort !== 'name';

  function change(patch: Partial<GuestFilters>) {
    setFilters({ ...filters, ...patch });
    setLimit(PAGE_SIZE);
    // Tout se décoche : on n'agit jamais sur des invités qu'on ne voit plus.
    selection.select([]);
  }

  return (
    <>
      <GuestStats
        summary={summary}
        planned={event.guestCount}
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
        <View className="flex-row items-center gap-3">
          <Text
            size="sm"
            weight="medium"
            tone="muted"
            className="flex-1"
            accessibilityLiveRegion="polite"
          >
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
          {visible.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (!selection.active) selection.start();
                else selection.select(allSelected ? [] : visible.map((g) => g.id));
              }}
              className="min-h-touch justify-center active:opacity-70"
            >
              <Text size="sm" weight="bold" tone="primary">
                {t(
                  !selection.active
                    ? 'events.guestList.select'
                    : allSelected
                      ? 'events.guestList.selectNone'
                      : 'events.guestList.selectAll',
                )}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {cards.map((guest) => (
          <GuestCard
            key={guest.id}
            guest={guest}
            selected={selection.active ? selection.ids.has(guest.id) : undefined}
            onPress={selection.active ? selection.toggle : onOpen}
          />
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
        exportLabel={
          visible.length > 0 ? t('events.guestList.exportAll', { count: visible.length }) : null
        }
        exporting={exporting}
        exportFailed={exportFailed}
        onExport={() => void exportGuests(visible)}
      />
    </>
  );
}
