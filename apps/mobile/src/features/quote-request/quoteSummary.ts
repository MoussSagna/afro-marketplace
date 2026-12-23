import {
  formatPrice,
  type PlannedEvent,
  type QuoteRequestFormValues,
  type RequestAdjustment,
} from '@afro/common';
import { localeOf } from '@afro/common/i18n';
import i18n from 'i18next';
import { currentLanguage } from '@/i18n/currentLanguage';
import { shortDay } from '@/lib/dates';

export interface QuoteSummary {
  title: string;
  detail: string;
}

/** « budget 2 000 € à 3 000 € », « budget jusqu'à 3 000 € », « budget dès 2 000 € » (centimes). */
export function budgetText(min?: number, max?: number): string | undefined {
  const price = (cents: number) => formatPrice(cents, localeOf(currentLanguage()));
  if (min !== undefined && max !== undefined)
    return i18n.t('quote.budgetRange', { min: price(min), max: price(max) });
  if (max !== undefined) return i18n.t('quote.budgetUpTo', { max: price(max) });
  return min === undefined ? undefined : i18n.t('quote.budgetFrom', { min: price(min) });
}

/** Pour un événement : « Mariage de Aïssatou » puis « sam. 14 déc. · Paris · 120 invités ». */
export function eventQuoteSummary(
  event: PlannedEvent,
  adjusted: RequestAdjustment = {},
): QuoteSummary {
  return {
    title: event.name,
    detail: [
      shortDay(event.date, localeOf(currentLanguage())),
      event.city,
      i18n.t('search.guests', { count: adjusted.guestCount ?? event.guestCount }),
      budgetText(adjusted.budgetMin, adjusted.budgetMax),
    ]
      .filter(Boolean)
      .join(' · '),
  };
}

/**
 * Le récapitulatif d'une demande, en deux lignes (écran « Demande envoyée », maquette C1) :
 * « Mariage · sam. 14 déc. · 120 invités » puis « Saint-Denis · budget 2 000 € à 3 000 € ».
 */
export function quoteSummary(values: QuoteRequestFormValues): QuoteSummary {
  const locale = localeOf(currentLanguage());
  const guests = values.guestCount.trim();
  const title = [
    values.eventType ? i18n.t(`eventTypes.${values.eventType}`) : undefined,
    values.eventDate ? shortDay(values.eventDate, locale) : undefined,
    guests ? i18n.t('search.guests', { count: Number(guests) }) : undefined,
  ].filter(Boolean);

  const cents = (value: string) => (value.trim() ? Number(value) * 100 : undefined);
  const budget = budgetText(cents(values.budgetMin), cents(values.budgetMax));
  const detail = [values.eventCity.trim(), budget].filter(Boolean);
  return { title: title.join(' · '), detail: detail.join(' · ') };
}
