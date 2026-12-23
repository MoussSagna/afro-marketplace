import type { EventGuestSummary, GuestStatusFilter } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Pressable, View, type DimensionValue } from 'react-native';
import { Card, Text } from '@/components/ui';
import { cn } from '@/lib/cn';

/** L'ordre des cases, comme sur le site. */
const TILES: GuestStatusFilter[] = ['all', 'confirmed', 'pending', 'declined'];

/**
 * Les chiffres de l'onglet « Invités ». Trois nombres à ne pas confondre :
 * - les invités enregistrés, par réponse : quatre cases, qui filtrent aussi la liste ;
 * - les personnes attendues : celles des invités confirmés, accompagnants et enfants compris ;
 * - les invités prévus à la création de l'événement (`planned`), qui ne bougent pas.
 */
export function GuestStats({
  summary,
  planned,
  active,
  onSelect,
}: {
  summary: EventGuestSummary;
  planned: number;
  active: GuestStatusFilter;
  onSelect(filter: GuestStatusFilter): void;
}) {
  const { t } = useTranslation();
  const { expected, expectedChildren } = summary;
  const possible = summary.people.pending;
  const width = (value: number): DimensionValue =>
    planned > 0 ? `${Math.min(100, (value / planned) * 100)}%` : '0%';

  return (
    <View className="gap-3">
      <View accessibilityLabel={t('events.guestList.stats')} className="flex-row gap-2">
        {TILES.map((id) => {
          const count = id === 'all' ? summary.guests.total : summary.guests[id];
          const label =
            id === 'all' ? t('events.guestList.tileAll') : t(`events.guestList.filters.${id}`);
          const on = active === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={t('events.guestList.tileLabel', { label, count })}
              accessibilityState={{ selected: on }}
              // Toucher la case active la relâche : on revoit tout le monde.
              onPress={() => onSelect(on ? 'all' : id)}
              className={cn(
                'min-h-touch flex-1 items-center rounded-xl border-[1.5px] bg-card px-1 py-3 active:opacity-80',
                on ? 'border-primary' : 'border-border',
              )}
            >
              <Text weight="bold" className="text-[24px] leading-7">
                {count}
              </Text>
              <Text size="caption" weight="semibold" numberOfLines={1} adjustsFontSizeToFit>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Card className="gap-2.5 p-4">
        <View accessible testID="expected-people">
          <Text>
            <Text weight="bold" className="text-[22px] leading-7">
              {expected}
            </Text>{' '}
            {t('events.guestList.expected', { count: expected })}
          </Text>
          <Text size="xs" tone="muted">
            {expectedChildren > 0
              ? t('events.guestList.expectedHintChildren', { count: expectedChildren })
              : t('events.guestList.expectedHint')}
          </Text>
        </View>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('events.guestList.barLabel', { expected, possible, planned })}
          className="h-2.5 flex-row overflow-hidden rounded-full bg-muted"
        >
          <View className="h-full bg-success" style={{ width: width(expected) }} />
          <View className="h-full bg-warning/50" style={{ width: width(possible) }} />
        </View>
        <View className="gap-0.5">
          {possible > 0 ? (
            <Text size="xs" tone="muted">
              {t('events.guestList.possible', { count: possible })}
            </Text>
          ) : null}
          <Text size="xs" tone="muted">
            {t('events.guestList.planned', { count: planned })}
          </Text>
        </View>
      </Card>
    </View>
  );
}
