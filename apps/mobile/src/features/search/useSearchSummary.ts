import { useCategories, type ProviderSearchFilters } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate, shortDay } from '@/lib/dates';

/**
 * Ce que résume la recherche, pour ses deux présentations :
 * - la pilule de l'accueil : « Nourriture · Paris » et « sam. 14 déc. · 80 invités » (`title`, `hint`) ;
 * - la barre compacte pendant une recherche : « Recherche en cours » et « Traiteur · Paris · 29 nov. · 150 invités »
 *   (`compactTitle`, `compactHint`), sans critère vide ni séparateur en trop.
 */
export function useSearchSummary(filters: ProviderSearchFilters) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const categories = useCategories();
  const categoryName = useCategoryName();
  const category = categories.data?.find((c) => c.slug === filters.category);
  const what = filters.q || (category ? categoryName(category) : undefined);
  const hasSearch = Boolean(what || filters.city || filters.date || filters.guests);

  // Les critères renseignés seulement, dans l'ordre Quoi · Où · Quand · Invités. Date sans le jour de la semaine
  // (« 29 nov. ») : la barre compacte est étroite.
  const criteria = [
    what,
    filters.city,
    filters.date ? shortDate(filters.date, locale) : undefined,
    filters.guests ? t('search.guests', { count: filters.guests }) : undefined,
  ].filter((part): part is string => Boolean(part));
  const compact = {
    compactTitle: hasSearch ? t('search.compactTitleActive') : t('search.compactTitle'),
    compactHint: hasSearch ? criteria.join(' · ') : t('search.compactHintEmpty'),
  };

  if (!hasSearch) {
    return { hasSearch, title: t('search.pillTitle'), hint: t('search.pillHint'), ...compact };
  }
  return {
    hasSearch,
    title: [what ?? t('search.anything'), filters.city ?? t('search.anywhere')].join(' · '),
    hint: [
      filters.date ? shortDay(filters.date, locale) : t('search.addDate'),
      filters.guests ? t('search.guests', { count: filters.guests }) : undefined,
    ]
      .filter(Boolean)
      .join(' · '),
    ...compact,
  };
}
