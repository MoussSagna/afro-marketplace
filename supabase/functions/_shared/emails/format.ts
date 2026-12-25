/*
 * Mise en forme des montants et des dates dans les e-mails, comme sur le site
 * (formatPrice et formatEventDate de @afro/common : un test vérifie qu'on écrit la même chose).
 * Ce dossier est lu par Deno (Edge Functions) : aucune dépendance, imports en « .ts ».
 */

const wholeEuros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const euros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
});
const eventDate = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const dayInParis = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'Europe/Paris',
});

/** 90000 → « 900 € » ; 1250 → « 12,50 € » (montants en centimes). */
export function formatPrice(amountInCents: number): string {
  return (amountInCents % 100 === 0 ? wholeEuros : euros).format(amountInCents / 100);
}

/** « 2027-06-12 » → « samedi 12 juin 2027 ». */
export function formatEventDate(isoDate: string): string {
  return eventDate.format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`));
}

/** Un horodatage UTC → le jour à Paris, « mardi 22 décembre ». */
export function formatDayInParis(isoDateTime: string): string {
  return dayInParis.format(new Date(isoDateTime));
}

const dayMonth = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** « 2026-12-30 » → « 30 déc. ». */
export function formatDayMonth(isoDate: string): string {
  return dayMonth.format(new Date(`${isoDate}T00:00:00Z`));
}

/** De « 2026-12-28 » à « 2026-12-30 » → 2. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** Les types d'événement, comme `eventTypes` de @afro/common/i18n (vérifié par un test). */
export const EVENT_TYPE_LABELS: Record<string, string> = {
  wedding: 'Mariage',
  birthday: 'Anniversaire',
  baptism: 'Baptême',
  corporate: 'Événement d’entreprise',
  funeral: 'Funérailles',
  other: 'Autre',
};

export function eventTypeLabel(eventType: string): string {
  return EVENT_TYPE_LABELS[eventType] ?? 'Événement';
}

/** Échappe le texte venu des utilisateurs (prénom, nom du prestataire, ville) avant de le mettre dans le HTML. */
export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
