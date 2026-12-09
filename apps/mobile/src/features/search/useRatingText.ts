import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/i18n/useLanguage';

/** « Toutes les notes », « 4 étoiles et plus », « 4,5 étoiles et plus », « 5 étoiles ». */
export function useRatingText() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (value: number | undefined): string => {
    if (value === undefined) return t('search.sheet.ratingAny');
    if (value >= 5) return t('search.sheet.ratingFive');
    if (Number.isInteger(value)) return t('search.sheet.ratingStars', { count: value });
    const formatted = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
    return t('search.sheet.ratingAtLeast', { value: formatted });
  };
}
