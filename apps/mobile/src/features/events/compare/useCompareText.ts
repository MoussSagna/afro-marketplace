import type { Category } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useCategoryName } from '@/i18n/useCategoryName';

/** Les mots du comparateur : le métier au bon accord (« 3 devis de traiteur »), et les noms à la suite. */
export function useCompareText() {
  const { t } = useTranslation();
  const categoryName = useCategoryName();
  // Une sous-catégorie qui ne nomme pas des personnes (« Danse ») n'a pas de métier : on garde son nom.
  const tradeOf = ({ slug }: Category, form: 'many' | 'quote') =>
    t(`events.compare.trades.${slug}.${form}` as 'events.compare.trades.traiteurs.many', {
      defaultValue: '',
    });
  return {
    /** « Compare tes 3 devis de traiteur », « Compare tes 2 devis « Danse » ». */
    cardTitle(category: Category, count: number) {
      const trade = tradeOf(category, 'quote');
      return trade
        ? t('events.compare.card', { count, trade })
        : t('events.compare.cardOther', { count, name: categoryName(category) });
    },
    /** « Comparer les traiteurs », « Comparer : Danse ». */
    title(category: Category) {
      const trade = tradeOf(category, 'many');
      return trade
        ? t('events.compare.title', { trade })
        : t('events.compare.titleOther', { name: categoryName(category) });
    },
    /** « A », « A et B », « A, B et C » (`Intl.ListFormat` manque dans Hermes). */
    joinNames(names: string[]) {
      const last = names.at(-1) ?? '';
      return names.length < 2
        ? last
        : t('events.compare.and', { names: names.slice(0, -1).join(', '), last });
    },
  };
}
