import { formatPrice, type Category, type cancellationDeadlines } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate } from '@/lib/dates';

/** Les mots du comparateur : le métier au bon accord (« 3 devis de traiteur »), et les noms à la suite. */
export function useCompareText() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const categoryName = useCategoryName();
  // Une sous-catégorie qui ne nomme pas des personnes (« Danse ») n'a pas de métier : on garde son nom.
  const tradeOf = ({ slug }: Category, form: 'one' | 'many' | 'quote') =>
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
    /** « Prévenir les 2 autres traiteurs ? » */
    warnQuestion(category: Category, count: number) {
      return t('events.compare.warnQuestion', {
        count,
        one: tradeOf(category, 'one') || t('events.compare.provider'),
        many: tradeOf(category, 'many') || t('events.compare.providers'),
      });
    },
    /** « 200 € de marge », « 450 € de trop », « Pile le montant prévu ». */
    margin(cents: number) {
      if (cents === 0) return t('events.budgetTab.effectExact');
      return t(cents < 0 ? 'events.budgetTab.tooMuch' : 'events.budgetTab.effectMargin', {
        amount: formatPrice(Math.abs(cents), locale),
      });
    },
    /** « Remboursé en entier jusqu'au 8 févr., à moitié jusqu'au 24 févr. » (échéances encore à venir). */
    refund(deadlines: ReturnType<typeof cancellationDeadlines>) {
      if (deadlines.length === 0) return t('events.compare.noRefund');
      const parts = deadlines.map(({ refundPercent, until }) => {
        const date = shortDate(until, locale);
        if (refundPercent === 100) return t('events.compare.refundFull', { date });
        if (refundPercent === 50) return t('events.compare.refundHalf', { date });
        return t('events.compare.refundPart', { percent: refundPercent, date });
      });
      return t('events.compare.refund', { parts: parts.join(', ') });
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
