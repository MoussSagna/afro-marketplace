import {
  useCategories,
  useCulturalOrigins,
  usePriceHistogram,
  type ProviderSearchFilters,
  type ProviderSort,
} from '@afro/common';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { Check, MapPin, Search, Star } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Calendar } from '@/components/Calendar';
import { Chip, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { mainCategories } from '@/lib/categories';
import { cn } from '@/lib/cn';
import { todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { BudgetSlider } from './BudgetSlider';
import { CATEGORY_ICONS } from './categoryIcons';
import { weekendDates, type FiltersDraft } from './filterDraft';
import { useRatingText } from './useRatingText';
import { useCityCounts } from './useCityCounts';

type ViewProps = { draft: FiltersDraft; change(changes: FiltersDraft): void };

/** La phrase d'aide en tête d'une section (le titre est déjà sur l'en-tête de la section). */
function Intro({ hint }: { hint: string }) {
  return (
    <Text size="sm" tone="muted" className="pb-3">
      {hint}
    </Text>
  );
}

/** Une ligne à cocher (une seule réponse) : texte, coche à droite quand elle est choisie. */
function Choice({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected: boolean;
  onPress(): void;
  icon?: ReactNode;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      className={cn(
        'min-h-[52px] flex-row items-center gap-3 rounded-2xl border px-4',
        selected ? 'border-[1.5px] border-cta bg-secondary' : 'border-border bg-card',
      )}
    >
      {icon}
      <Text weight={selected ? 'bold' : 'medium'} className="flex-1">
        {label}
      </Text>
      {selected ? <Check size={18} color={colors.primary} strokeWidth={2.6} /> : null}
    </Pressable>
  );
}

/**
 * Catégorie : les catégories principales réelles de la marketplace, en grille. Le moteur ne
 * cherche qu'UNE catégorie : toucher la catégorie choisie la retire (« Toutes »).
 */
export function CategoryView({ draft, change }: ViewProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const categories = mainCategories(useCategories().data ?? []);
  return (
    <View>
      <Intro hint={t('search.sheet.categoryHint')} />
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap justify-between gap-y-2.5">
        {categories.map((category) => {
          const selected = draft.category === category.slug;
          const icon = CATEGORY_ICONS[category.slug];
          return (
            <Pressable
              key={category.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={categoryName(category)}
              onPress={() => change({ category: selected ? undefined : category.slug })}
              className={cn(
                'h-[84px] w-[48.5%] justify-between rounded-2xl border p-3',
                selected ? 'border-[1.5px] border-cta bg-secondary' : 'border-border bg-card',
              )}
            >
              {icon ? (
                <SvgXml
                  xml={icon}
                  width={26}
                  height={26}
                  color={selected ? colors.primary : colors.foreground}
                />
              ) : null}
              <Text size="sm" weight={selected ? 'bold' : 'semibold'} numberOfLines={2}>
                {categoryName(category)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Lieu : un champ de ville, et les vraies villes des prestataires (avec leur nombre). */
export function WhereView({ draft, change }: ViewProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const cities = useCityCounts(draft.city);
  return (
    <View>
      <Intro hint={t('search.sheet.whereHint')} />
      <View className="min-h-[50px] flex-row items-center gap-2.5 rounded-2xl border border-input bg-card px-4">
        <Search size={18} color={colors['muted-foreground']} />
        <BottomSheetTextInput
          accessibilityLabel={t('search.sheet.whereTitle')}
          placeholder={t('search.sheet.wherePlaceholder')}
          placeholderTextColor={colors['muted-foreground']}
          value={draft.city ?? ''}
          onChangeText={(city) => change({ city: city || undefined })}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          style={{ flex: 1, fontSize: 16, color: colors.foreground, paddingVertical: 12 }}
        />
      </View>
      <View className="mt-3 gap-1">
        {cities.map(([city, count]) => {
          const selected = draft.city === city;
          return (
            <Pressable
              key={city}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${city}, ${t('search.results', { count })}`}
              onPress={() => change({ city: selected ? undefined : city })}
              className="flex-row items-center gap-3 rounded-xl py-1.5 active:opacity-70"
            >
              <View
                className={cn(
                  'h-11 w-11 items-center justify-center rounded-xl',
                  selected ? 'bg-cta' : 'bg-secondary',
                )}
              >
                <MapPin size={20} color={selected ? colors['cta-foreground'] : colors.primary} />
              </View>
              <View className="flex-1">
                <Text size="sm" weight="semibold">
                  {city}
                </Text>
                <Text size="xs" tone="muted">
                  {t('search.results', { count })}
                </Text>
              </View>
              {selected ? <Check size={18} color={colors.primary} strokeWidth={2.6} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Date : le calendrier de l'app, et deux raccourcis (le samedi de ce week-end, du suivant). */
export function DateView({ draft, change }: ViewProps) {
  const { t } = useTranslation();
  const { thisWeekend, nextWeekend } = weekendDates();
  const shortcuts = [
    { label: t('search.sheet.thisWeekend'), date: thisWeekend },
    { label: t('search.sheet.nextWeekend'), date: nextWeekend },
  ];
  return (
    <View>
      <Intro hint={t('search.sheet.dateHint')} />
      <View className="rounded-3xl border border-border bg-card px-2 py-3">
        <Calendar value={draft.date} onChange={(date) => change({ date })} firstDay={todayIso()} />
      </View>
      <View className="mt-4 flex-row flex-wrap gap-2">
        {shortcuts.map((shortcut) => (
          <Chip
            key={shortcut.date}
            selected={draft.date === shortcut.date}
            onPress={() => change({ date: shortcut.date })}
          >
            {shortcut.label}
          </Chip>
        ))}
        <Chip selected={!draft.date} onPress={() => change({ date: undefined })}>
          {t('search.sheet.noDate')}
        </Chip>
      </View>
    </View>
  );
}

/**
 * Budget : l'histogramme des prix et le curseur à deux poignées (minimum et maximum).
 * L'histogramme suit les AUTRES filtres en cours (catégorie, ville…), budget non compris.
 */
export function BudgetView({
  draft,
  change,
  filters,
}: ViewProps & { filters: ProviderSearchFilters }) {
  const { t } = useTranslation();
  const histogram = usePriceHistogram(filters);
  return (
    <View>
      <Intro hint={t('search.sheet.budgetHint')} />
      <BudgetSlider
        budgetMin={draft.budgetMin}
        budgetMax={draft.budgetMax}
        onChange={change}
        histogram={histogram.data}
      />
    </View>
  );
}

/**
 * Note : une ligne de 5 étoiles. La Ne étoile = « N étoiles et plus » ; retoucher l'étoile
 * choisie revient à « Toutes les notes ». (Une note de 4,5 venue de l'adresse remplit 4 étoiles.)
 */
export function RatingView({ draft, change }: ViewProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const ratingText = useRatingText();
  const value = draft.minRating;
  return (
    <View className="flex-row flex-wrap items-center gap-3">
      <View accessibilityRole="radiogroup" className="flex-row">
        {[1, 2, 3, 4, 5].map((stars) => {
          const filled = value !== undefined && stars <= value;
          return (
            <Pressable
              key={stars}
              accessibilityRole="radio"
              accessibilityState={{ checked: value === stars }}
              accessibilityLabel={t('search.sheet.ratingStars', { count: stars })}
              onPress={() => change({ minRating: value === stars ? undefined : stars })}
              hitSlop={2}
              className="h-11 w-11 items-center justify-center"
            >
              <Star
                size={30}
                color={colors.ochre}
                fill={filled ? colors.ochre : 'transparent'}
                strokeWidth={1.5}
              />
            </Pressable>
          );
        })}
      </View>
      <Text size="sm" weight="semibold" tone="muted">
        {ratingText(value)}
      </Text>
    </View>
  );
}

const SORTS: ProviderSort[] = ['relevance', 'rating', 'price_asc', 'price_desc'];

/** Tri (déjà proposé avant la refonte : on le garde). */
export function SortView({ draft, change }: ViewProps) {
  const { t } = useTranslation();
  return (
    <View>
      <View accessibilityRole="radiogroup" className="gap-2.5">
        {SORTS.map((sort) => (
          <Choice
            key={sort}
            label={t(`search.sort.${sort}`)}
            selected={(draft.sort ?? 'relevance') === sort}
            onPress={() => change({ sort: sort === 'relevance' ? undefined : sort })}
          />
        ))}
      </View>
    </View>
  );
}

/** Origines culturelles (plusieurs possibles : le moteur garde le prestataire s'il en a une). */
export function OriginsView({ draft, change }: ViewProps) {
  const origins = useCulturalOrigins();
  const toggle = (slug: string) => {
    const current = draft.origins ?? [];
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    change({ origins: next.length ? next : undefined });
  };
  return (
    <View>
      <View className="flex-row flex-wrap gap-2">
        {(origins.data ?? []).map((origin) => (
          <Chip
            key={origin.id}
            selected={draft.origins?.includes(origin.slug) ?? false}
            onPress={() => toggle(origin.slug)}
          >
            {origin.name}
          </Chip>
        ))}
      </View>
    </View>
  );
}
