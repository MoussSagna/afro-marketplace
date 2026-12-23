import { formatPrice, type QuoteRequest } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/i18n/useLanguage';

/** Le budget d'une demande, traduit : « 3 000 € à 4 500 € », « Jusqu'à 800 € », « Budget non précisé ». */
export function useBudgetLabel() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return ({ budgetMin, budgetMax }: Pick<QuoteRequest, 'budgetMin' | 'budgetMax'>): string => {
    const min = budgetMin === undefined ? undefined : formatPrice(budgetMin, locale);
    const max = budgetMax === undefined ? undefined : formatPrice(budgetMax, locale);
    if (min && max) return t('proRequests.budget.range', { min, max });
    if (max) return t('proRequests.budget.upTo', { max });
    if (min) return t('proRequests.budget.from', { min });
    return t('proRequests.budget.none');
  };
}
