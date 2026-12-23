import { communeDepartment, useCommuneSearch } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useCityCounts } from './useCityCounts';

export interface CitySuggestion {
  key: string;
  city: string;
  /** Le département d'une commune et / ou le nombre de prestataires inscrits dans la ville. */
  hint: string;
}

/**
 * Les villes proposées par l'étape « Où ? » de la recherche et par le filtre « Lieu » : les communes de
 * France pendant la frappe (API Géo), avec le nombre de prestataires quand il y en a. Tant que rien n'est
 * tapé, en attendant la réponse, ou si l'API ne répond pas : les villes des prestataires (`useCityCounts`).
 */
export function useCitySuggestions(typed: string | undefined): CitySuggestion[] {
  const { t } = useTranslation();
  const counts = useCityCounts(typed);
  const { communes } = useCommuneSearch(typed ?? '', { limit: 6 });
  const results = (count: number) => t('search.results', { count });

  if (!communes.length)
    return counts.map(([city, count]) => ({ key: city, city, hint: results(count) }));

  const countOf = new Map(counts);
  return communes.map((commune) => {
    const count = countOf.get(commune.nom);
    return {
      key: commune.code,
      city: commune.nom,
      hint: [communeDepartment(commune), count && results(count)].filter(Boolean).join(' · '),
    };
  });
}
