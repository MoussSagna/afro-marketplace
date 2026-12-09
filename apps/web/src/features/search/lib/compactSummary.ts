import type { ProviderSearchFilters } from '@afro/common';

const dayMonth = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** « 2099-11-29 » → « 29 nov. » : sans le jour de la semaine, la barre compacte est étroite. */
export function formatDayMonth(day: string) {
  return dayMonth.format(new Date(`${day}T00:00:00Z`));
}

/**
 * Les deux lignes de la barre compacte du téléphone pendant une recherche (comme l'app mobile) :
 * - sans critère : « Rechercher » et une invitation ;
 * - sinon : « Recherche en cours » et les critères renseignés seulement, dans l'ordre
 *   quoi · où · quand · invités (« Traiteurs · Paris · 29 nov. · 150 invités »).
 * `categoryName` : le nom de la catégorie choisie (les catégories viennent de l'API).
 */
export function compactSummary(
  filters: Pick<ProviderSearchFilters, 'q' | 'city' | 'date' | 'guests'>,
  categoryName?: string,
) {
  const what = filters.q?.trim() || categoryName;
  const criteria = [
    what,
    filters.city?.trim(),
    filters.date ? formatDayMonth(filters.date) : undefined,
    filters.guests ? `${filters.guests} invité${filters.guests > 1 ? 's' : ''}` : undefined,
  ].filter((part): part is string => Boolean(part));

  if (criteria.length === 0) {
    return { title: 'Rechercher', hint: 'Une inspiration, un prestataire…' };
  }
  return { title: 'Recherche en cours', hint: criteria.join(' · ') };
}
