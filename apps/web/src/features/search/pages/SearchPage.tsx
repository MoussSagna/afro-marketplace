import { Megaphone } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { AddToEventCardButton } from '@/features/events/components/AddToEventCardButton';
import { EventSearchBanner } from '@/features/events/components/EventSearchBanner';
import { EVENT_SEARCH_PARAM, withEventContext } from '@/features/events/lib/eventSearch';
import { todayInParis } from '@/features/events/lib/eventDisplay';
import { publishNeedUrl } from '@/features/events/lib/needDisplay';
import { useEventSearchContext } from '@/features/events/lib/useEventSearchContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { STATIC_PAGE_META } from '@/lib/pageMeta';
import { SearchResults } from '../components/SearchResults';
import { useSearchFilters } from '../lib/useSearchFilters';

/**
 * P2 : la page de résultats de recherche.
 * Avec `?evenement=<id>` (recherche « pour un événement », voir `eventSearchUrl`) : un bandeau « Pour : … »,
 * un bouton « Ajouter » sur chaque carte, et la fiche ouverte depuis une carte garde le contexte.
 */
export function SearchPage() {
  const { filters, update, reset } = useSearchFilters();
  const [, setSearchParams] = useSearchParams();
  const context = useEventSearchContext();
  const meta = STATIC_PAGE_META['/recherche'];
  usePageMeta(meta.title, meta.description);

  const leaveEventMode = () =>
    setSearchParams((params) => {
      params.delete(EVENT_SEARCH_PARAM);
      return params;
    });

  return (
    <div className="mx-auto max-w-[96rem] px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-8 xl:px-12">
      {/* Titre pour les lecteurs d'écran et Google : à l'écran, la barre de recherche et
          « N prestataires trouvés » suffisent (maquette). */}
      <h1 className="sr-only">Rechercher un prestataire</h1>
      <SearchResults
        filters={filters}
        onChange={update}
        onReset={reset}
        {...(context && {
          banner: <EventSearchBanner event={context.event} onLeave={leaveEventMode} />,
          cardAction: (provider) => <AddToEventCardButton details={context} provider={provider} />,
          profileHref: (provider) =>
            withEventContext(`/prestataires/${provider.slug}`, context.event.id),
          // Personne ne correspond : les prestataires peuvent venir à l'événement (sauf s'il est passé).
          ...(context.event.date >= todayInParis() && {
            emptySuggestion: {
              description:
                'Publie ton besoin : les prestataires concernés te font une proposition. Ou élargis ta recherche : une autre date, une autre ville, moins de filtres.',
              action: (
                <Button asChild variant="cta">
                  <Link to={publishNeedUrl(context.event.id, filters.category)}>
                    <Megaphone aria-hidden />
                    Publier un besoin
                  </Link>
                </Button>
              ),
            },
          }),
        })}
      />
    </div>
  );
}
