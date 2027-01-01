import {
  comparePair,
  formatPrice,
  pickCompared,
  type CompareColumn,
  type ComparePick,
} from '@afro/common';
import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Photo, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/** Les noms des deux devis comparés. Au-delà de deux devis, toucher un nom ouvre la liste pour en changer. */
export function ComparePicker({
  columns,
  picked,
  onPick,
}: {
  columns: CompareColumn[];
  picked: ComparePick;
  onPick(picked: ComparePick): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const [open, setOpen] = useState<0 | 1 | null>(null);
  const pair = comparePair(columns, picked);
  const canPick = columns.length > 2;
  const sideLabel = (side: number) =>
    t(side === 0 ? 'events.compare.first' : 'events.compare.second');
  const current = open === null ? undefined : pair[open]?.entry.provider.id;

  return (
    // Reste sous le titre pendant le défilement : un fond opaque, et un peu d'air autour.
    <View className="flex-row gap-3 bg-background px-5 py-2">
      {pair.map(({ entry: { provider } }, side) => (
        <Pressable
          key={side}
          accessible
          accessibilityRole={canPick ? 'button' : 'header'}
          accessibilityLabel={`${sideLabel(side)} : ${provider.displayName}`}
          disabled={!canPick}
          onPress={() => setOpen(side as 0 | 1)}
          className="min-h-[52px] flex-1 flex-row items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 active:opacity-80"
        >
          <Text size="sm" weight="bold" numberOfLines={2} className="flex-1">
            {provider.displayName}
          </Text>
          {canPick ? <ChevronDown size={16} color={colors['muted-foreground']} /> : null}
        </Pressable>
      ))}
      <BottomSheet
        visible={open !== null}
        onClose={() => setOpen(null)}
        title={open === null ? '' : sideLabel(open)}
        closeLabel={t('events.compare.closePick')}
      >
        <View accessibilityRole="radiogroup" className="gap-1">
          {columns.map(({ entry: { provider }, quote, expired }) => {
            const checked = provider.id === current;
            const price = formatPrice(quote.totalAmount, locale);
            const hint = expired ? `${price} · ${t('events.compare.expiredBadge')}` : price;
            return (
              <Pressable
                key={provider.id}
                accessibilityRole="radio"
                accessibilityState={{ checked }}
                accessibilityLabel={`${provider.displayName}, ${hint}`}
                onPress={() => {
                  if (open !== null) onPick(pickCompared(pair, open, provider.id));
                  setOpen(null);
                }}
                className={cn(
                  'min-h-[60px] flex-row items-center gap-3 rounded-2xl px-3 py-2 active:bg-muted',
                  checked && 'bg-secondary',
                )}
              >
                <Photo uri={provider.coverUrl} className="h-11 w-11 rounded-xl" />
                <View className="flex-1">
                  <Text weight="bold" numberOfLines={1}>
                    {provider.displayName}
                  </Text>
                  <Text size="sm" tone="muted">
                    {hint}
                  </Text>
                </View>
                {checked ? <Check size={20} color={colors.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}
