import {
  formatPrice,
  subcategoryChoice,
  useCategories,
  useCulturalOrigins,
  useProviderSearch,
  type ProviderSearchFilters,
} from '@afro/common';
import {
  ArrowUpDown,
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  Globe,
  Languages,
  LayoutGrid,
  ListChecks,
  MapPin,
  PartyPopper,
  Star,
  type LucideIcon,
} from 'lucide-react-native';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Switch, View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { Button, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { languageName } from '../provider-profile/profileText';
import { draftChanges, draftFrom, type FiltersDraft } from './filterDraft';
import {
  BudgetView,
  CategoryView,
  DateView,
  EventTypesView,
  LanguagesView,
  OriginsView,
  RatingView,
  SortView,
  SubcategoriesView,
  WhereView,
} from './FilterViews';
import { useRatingText } from './useRatingText';

type SectionKey =
  | 'category'
  | 'subcategories'
  | 'eventTypes'
  | 'where'
  | 'date'
  | 'budget'
  | 'rating'
  | 'sort'
  | 'origins'
  | 'languages';

export type SearchFiltersSheetRef = {
  /** Ouvre le panneau, avec une copie des filtres en cours. */
  present(): void;
  dismiss(): void;
};

type SearchFiltersSheetProps = {
  /** Les filtres de la recherche en cours (l'adresse de l'écran : la source de vérité). */
  filters: ProviderSearchFilters;
  /** « Afficher les résultats » : les filtres du panneau, à appliquer à la recherche. */
  onApply(changes: Partial<ProviderSearchFilters>): void;
};

/**
 * Le panneau des filtres, façon Airbnb, sur le panneau réutilisable `AppBottomSheet`
 * (@gorhom/bottom-sheet : fond, poignée, glissement, en-tête, pied fixe).
 * - Une SECTION repliable par filtre (Catégorie, Prestations, Événement, Lieu, Date…), chacune avec
 *   sa valeur ; on la déplie sur place (flèche qui pivote). Les sections avec un filtre actif
 *   s'ouvrent d'office. Puis l'interrupteur « Vérifiés uniquement ».
 * - Un BROUILLON : rien n'est appliqué tant qu'on ne touche pas « Afficher … » ; fermer (croix,
 *   glisser vers le bas, fond) ne change rien.
 * - Pied fixe : le nombre de prestataires qui correspondent, en direct.
 */
export const SearchFiltersSheet = forwardRef<SearchFiltersSheetRef, SearchFiltersSheetProps>(
  function SearchFiltersSheet({ filters, onApply }, ref) {
    const { t } = useTranslation();
    const sheet = useRef<AppBottomSheetRef>(null);
    const [draft, setDraft] = useState<FiltersDraft>({});
    /** Change à chaque ouverture : les sections repartent de leur état « ouvert si actif ». */
    const [opening, setOpening] = useState(0);
    const change = useCallback(
      (changes: FiltersDraft) => setDraft((d) => ({ ...d, ...changes })),
      [],
    );

    useImperativeHandle(
      ref,
      () => ({
        present() {
          setDraft(draftFrom(filters));
          setOpening((n) => n + 1);
          sheet.current?.present();
        },
        dismiss() {
          sheet.current?.dismiss();
        },
      }),
      [filters],
    );

    // Les filtres de la recherche, avec ceux du brouillon (pour le compteur et l'histogramme).
    const current = { ...filters, ...draftChanges(draft) };
    // Le nombre de résultats avec ces filtres, en direct (une page d'un seul résultat suffit).
    const count = useProviderSearch({ ...current, page: 1, pageSize: 1 });
    const total = count.data?.total;

    const apply = () => {
      onApply(draftChanges(draft));
      sheet.current?.dismiss();
    };

    return (
      <AppBottomSheet
        ref={sheet}
        title={t('search.sheet.title')}
        closeLabel={t('search.sheet.close')}
        testID="filters-sheet"
        headerRight={
          <Pressable
            accessibilityRole="button"
            onPress={() => setDraft({})}
            hitSlop={8}
            className="h-11 justify-center px-1"
          >
            <Text size="sm" weight="semibold" tone="primary">
              {t('search.sheet.reset')}
            </Text>
          </Pressable>
        }
        footer={
          <Button variant="primary" fullWidth onPress={apply} testID="filters-apply">
            {total === undefined
              ? t('search.sheet.showResults')
              : t('search.sheet.show', { count: total })}
          </Button>
        }
      >
        <FilterList key={opening} draft={draft} change={change} filters={current} />
      </AppBottomSheet>
    );
  },
);

/**
 * Une section repliable : l'en-tête (icône, nom du filtre, sa valeur, flèche qui pivote) est un
 * bouton pleine largeur ; dessous, le réglage du filtre quand la section est ouverte.
 */
function Section({
  icon: Icon,
  label,
  value,
  active,
  initiallyOpen,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  active: boolean;
  initiallyOpen: boolean;
  children: ReactNode;
}) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <View className="border-b border-border">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        className="min-h-[68px] flex-row items-center gap-4 px-5 active:bg-muted"
      >
        <Icon size={24} color={active ? colors.primary : colors.foreground} strokeWidth={1.8} />
        <View className="flex-1">
          <Text weight="bold">{label}</Text>
          <Text
            size="sm"
            tone={active ? 'primary' : 'muted'}
            weight={active ? 'semibold' : 'regular'}
            numberOfLines={1}
          >
            {value}
          </Text>
        </View>
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <ChevronDown size={20} color={colors.foreground} />
        </View>
      </Pressable>
      {open ? <View className="px-5 pb-5">{children}</View> : null}
    </View>
  );
}

/** La liste des sections, chacune avec la valeur du brouillon. */
function FilterList({
  draft,
  change,
  filters,
}: {
  draft: FiltersDraft;
  change(changes: FiltersDraft): void;
  /** La recherche avec le brouillon appliqué (pour l'histogramme des prix). */
  filters: ProviderSearchFilters;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const ratingText = useRatingText();
  const categories = useCategories().data ?? [];
  const origins = useCulturalOrigins().data ?? [];
  const category = categories.find((c) => c.slug === draft.category);
  const originNames = (draft.origins ?? [])
    .map((slug) => origins.find((o) => o.slug === slug)?.name ?? slug)
    .join(', ');
  const subcategories = subcategoryChoice(categories, draft);
  const subcategoryNames = subcategories?.options
    .filter((c) => subcategories.selected.includes(c.slug))
    .map(categoryName)
    .join(', ');
  const eventTypeNames = (draft.eventTypes ?? []).map((type) => t(`eventTypes.${type}`)).join(', ');
  const languageNames = (draft.languages ?? []).map(languageName).join(', ');
  const place = draft.travelTo
    ? draft.city
      ? t('search.sheet.whereTravel', { city: draft.city })
      : t('search.sheet.aroundPlace')
    : (draft.city ?? t('search.sheet.anywhere'));
  const price = (amount: number) => formatPrice(amount, locale);
  const hasBudget = draft.budgetMin !== undefined || draft.budgetMax !== undefined;
  const budgetValue =
    draft.budgetMin !== undefined && draft.budgetMax !== undefined
      ? t('search.sheet.budgetRange', { min: price(draft.budgetMin), max: price(draft.budgetMax) })
      : draft.budgetMin !== undefined
        ? t('search.sheet.budgetFrom', { price: price(draft.budgetMin) })
        : draft.budgetMax !== undefined
          ? t('search.sheet.budgetUpTo', { price: price(draft.budgetMax) })
          : t('search.sheet.budgetAny');
  const sorted = !!draft.sort && draft.sort !== 'relevance';

  // Ouvertes d'office : les sections dont le filtre est actif (à l'ouverture du panneau).
  const [initiallyOpen] = useState<Record<SectionKey, boolean>>(() => ({
    category: !!draft.category,
    subcategories: !!draft.subcategories?.length,
    eventTypes: !!draft.eventTypes?.length,
    where: !!draft.city || !!draft.travelTo,
    date: !!draft.date,
    budget: hasBudget,
    rating: draft.minRating !== undefined,
    sort: sorted,
    origins: !!draft.origins?.length,
    languages: !!draft.languages?.length,
  }));

  return (
    <View>
      <Section
        icon={LayoutGrid}
        label={t('search.sheet.category')}
        value={category ? categoryName(category) : t('search.sheet.categoryAll')}
        active={!!category}
        initiallyOpen={initiallyOpen.category}
      >
        <CategoryView draft={draft} change={change} />
      </Section>
      {subcategories ? (
        // La clé suit le groupe : changer de catégorie referme la section sur la nouvelle liste.
        <Section
          key={subcategories.group.id}
          icon={ListChecks}
          label={t('search.sheet.subcategories')}
          value={subcategoryNames || t('search.sheet.subcategoriesAll')}
          active={!!subcategoryNames}
          initiallyOpen={initiallyOpen.subcategories}
        >
          <SubcategoriesView choice={subcategories} change={change} />
        </Section>
      ) : null}
      <Section
        icon={PartyPopper}
        label={t('search.sheet.eventTypes')}
        value={eventTypeNames || t('search.sheet.eventTypesAll')}
        active={!!eventTypeNames}
        initiallyOpen={initiallyOpen.eventTypes}
      >
        <EventTypesView draft={draft} change={change} />
      </Section>
      <Section
        icon={MapPin}
        label={t('search.sheet.where')}
        value={place}
        active={!!draft.city || !!draft.travelTo}
        initiallyOpen={initiallyOpen.where}
      >
        <WhereView draft={draft} change={change} />
      </Section>
      <Section
        icon={CalendarDays}
        label={t('search.sheet.date')}
        value={draft.date ? eventDay(draft.date, locale) : t('search.sheet.dateAny')}
        active={!!draft.date}
        initiallyOpen={initiallyOpen.date}
      >
        <DateView draft={draft} change={change} />
      </Section>
      <Section
        icon={CircleDollarSign}
        label={t('search.sheet.budget')}
        value={budgetValue}
        active={hasBudget}
        initiallyOpen={initiallyOpen.budget}
      >
        <BudgetView draft={draft} change={change} filters={filters} />
      </Section>
      <Section
        icon={Star}
        label={t('search.sheet.rating')}
        value={ratingText(draft.minRating)}
        active={draft.minRating !== undefined}
        initiallyOpen={initiallyOpen.rating}
      >
        <RatingView draft={draft} change={change} />
      </Section>
      <Section
        icon={ArrowUpDown}
        label={t('search.sheet.sort')}
        value={t(`search.sort.${draft.sort ?? 'relevance'}`)}
        active={sorted}
        initiallyOpen={initiallyOpen.sort}
      >
        <SortView draft={draft} change={change} />
      </Section>
      <Section
        icon={Globe}
        label={t('search.sheet.origins')}
        value={originNames || t('search.sheet.originsAny')}
        active={!!originNames}
        initiallyOpen={initiallyOpen.origins}
      >
        <OriginsView draft={draft} change={change} />
      </Section>
      <Section
        icon={Languages}
        label={t('search.sheet.languages')}
        value={languageNames || t('search.sheet.languagesAll')}
        active={!!languageNames}
        initiallyOpen={initiallyOpen.languages}
      >
        <LanguagesView draft={draft} change={change} />
      </Section>
      <View className="min-h-[76px] flex-row items-center gap-4 px-5 py-3">
        <BadgeCheck
          size={24}
          color={draft.verifiedOnly ? colors.primary : colors.foreground}
          strokeWidth={1.8}
        />
        <View className="flex-1">
          <Text weight="bold">{t('search.sheet.verified')}</Text>
          <Text size="sm" tone="muted">
            {t('search.sheet.verifiedHint')}
          </Text>
        </View>
        <Switch
          accessibilityLabel={t('search.sheet.verified')}
          value={draft.verifiedOnly ?? false}
          onValueChange={(on) => change({ verifiedOnly: on || undefined })}
          trackColor={{ true: colors.cta, false: colors.input }}
          thumbColor="#FFFFFF"
        />
      </View>
    </View>
  );
}
