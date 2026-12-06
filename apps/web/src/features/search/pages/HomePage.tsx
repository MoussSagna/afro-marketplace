import { useReducedMotion } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { FeedCategoryFilters } from '@/features/home/components/FeedCategoryFilters';
import { MasonryFeed } from '@/features/home/components/MasonryFeed';
import {
  DEFAULT_FEED_FILTER,
  FEED_FILTER_PARAM,
  feedFilterFromParam,
  type FeedFilterId,
} from '@/features/home/lib/feedFilters';
import { FEED_ASPECTS, distributeInColumns, feedAspectOf } from '@/features/home/lib/masonry';
import { useFeedColumns } from '@/features/home/lib/useFeedColumns';
import { useHomeFeed } from '@/features/home/lib/useHomeFeed';
import { SearchBar } from '@/features/search/components/SearchBar';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';

/**
 * P1 : l'accueil (V2, 06/12/2026), un feed de découverte façon Pinterest / Behance.
 * Quatre zones, de haut en bas : la navbar (gabarit), la recherche guidée « Quoi ? / Où ? / Quand ? »
 * (`SearchBar`, inchangée), les filtres (collants sous la navbar)
 * et la grille masonry des photos des prestataires. Pas de hero : on arrive directement sur les photos.
 * Le filtre choisi est gardé dans l'adresse (`/?filtre=mariage`) : « Retour » depuis une fiche le retrouve.
 */
export function HomePage() {
  usePageMeta(
    'Prestataires afro pour vos événements',
    'Traiteurs, décorateurs, DJ, coiffeuses, photographes… Découvrez les réalisations des prestataires afro en Île-de-France et demandez un devis gratuit.',
  );
  // Après la suppression du compte (C8), on confirme ici que c'est fait.
  const accountDeleted = (useLocation().state as { accountDeleted?: boolean } | null)
    ?.accountDeleted;

  const [params, setParams] = useSearchParams();
  const active = feedFilterFromParam(params.get(FEED_FILTER_PARAM)).id;
  const feed = useHomeFeed(active);
  const columns = useFeedColumns();
  const reduceMotion = useReducedMotion() ?? false;
  const feedRef = useRef<HTMLDivElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);

  const selectFilter = (id: FeedFilterId) => {
    if (id === active) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (id === DEFAULT_FEED_FILTER) next.delete(FEED_FILTER_PARAM);
        else next.set(FEED_FILTER_PARAM, id);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
    // Déjà loin dans le feed : on remonte en douceur à son début (juste sous les filtres collants),
    // pour voir les nouvelles cartes arriver, au lieu d'un saut quand la page raccourcit.
    // En remontant, la navbar réapparaît et les filtres se recalent dessous : on compte les deux hauteurs
    // (la navbar compte 0 sur téléphone, où elle n'est pas affichée).
    const feedTop = feedRef.current?.getBoundingClientRect().top;
    const navbarHeight =
      document.querySelector('header[data-hidden]')?.getBoundingClientRect().height ?? 0;
    const stuckHeight = navbarHeight + (filtersRef.current?.offsetHeight ?? 0);
    if (feedTop !== undefined && feedTop < stuckHeight) {
      window.scrollTo({
        top: window.scrollY + feedTop - stuckHeight - 8,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1760px] px-4 pb-16 sm:px-6 lg:px-10">
      <h1 className="sr-only">Inspirations et prestataires afro pour vos événements</h1>

      {accountDeleted && (
        <p
          role="status"
          className="mx-auto mt-6 w-fit rounded-full bg-muted px-4 py-2 text-sm text-foreground"
        >
          Ton compte a bien été supprimé. Merci d’avoir utilisé Wenzee.
        </p>
      )}

      {/*
        Au-dessus des filtres collants (z-30) mais sous la navbar (z-40) : les panneaux de la recherche
        (« Quoi ? », « Où ? », calendrier) s'ouvrent par-dessus les pilules de filtre.
      */}
      <SearchBar className="relative z-[35] mt-4 md:mt-6" />

      {/*
        Les filtres restent collés en haut au défilement : sous la navbar quand elle est là,
        tout en haut quand elle se cache (en descendant) et sur téléphone (pas de barre en haut).
      */}
      <div
        ref={filtersRef}
        data-testid="feed-filters"
        className={cn(
          'sticky z-30 -mx-4 mt-3 bg-background/95 px-4 py-2.5 backdrop-blur-md',
          // Grand écran : le fond déborde jusqu'aux bords de la fenêtre (ombre pleine, sans créer de défilement).
          'shadow-[0_0_0_100vmax_color-mix(in_srgb,var(--background)_95%,transparent)] [clip-path:inset(0_-100vmax)] transition-[top] duration-300 ease-out sm:-mx-6 sm:px-6 md:mt-4 lg:-mx-10 lg:px-10 motion-reduce:transition-none',
          'top-0 md:top-16 lg:top-[72px] [header[data-hidden=true]~main_&]:top-0',
        )}
      >
        <FeedCategoryFilters active={active} onChange={selectFilter} />
      </div>

      <div ref={feedRef} className="mt-3 md:mt-4">
        {feed.isLoading ? (
          <FeedSkeleton columns={columns} />
        ) : feed.isError ? (
          <FeedMessage
            title="Impossible de charger les inspirations"
            text="Vérifie ta connexion, puis réessaie."
            action={
              <Button type="button" onClick={() => void feed.refetch()}>
                Réessayer
              </Button>
            }
          />
        ) : feed.items.length === 0 && !feed.pending ? (
          <FeedMessage
            title="Pas encore d’inspiration ici"
            text="Aucun prestataire ne correspond à ce filtre pour le moment."
            action={
              <Button type="button" variant="outline" onClick={() => selectFilter('tout')}>
                Voir toutes les inspirations
              </Button>
            }
          />
        ) : (
          <MasonryFeed
            items={feed.items}
            feedKey={feed.shownFilterId}
            pending={feed.pending}
            columns={columns}
            categoryNames={feed.categoryNames}
            reduceMotion={reduceMotion}
            hasNextPage={feed.hasNextPage}
            isFetchingNextPage={feed.isFetchingNextPage}
            onLoadMore={() => void feed.fetchNextPage()}
          />
        )}
      </div>
    </div>
  );
}

/** Le premier chargement : des tuiles vides aux formats du feed (même grille, donc pas de saut à l'arrivée). */
function FeedSkeleton({ columns }: { columns: number }) {
  const tiles = Array.from({ length: columns * 3 }, (_, index) => `skeleton-${index}`);
  const layout = distributeInColumns(tiles, columns, (id) => FEED_ASPECTS[feedAspectOf(id)].ratio);
  return (
    <div className="flex items-start gap-4 lg:gap-[18px]" aria-busy>
      <p role="status" className="sr-only">
        Chargement des inspirations…
      </p>
      {layout.map((column, index) => (
        <div key={index} className="flex flex-1 flex-col gap-4 lg:gap-[18px]">
          {column.map((id) => (
            <div
              key={id}
              className="animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
              style={{ aspectRatio: FEED_ASPECTS[feedAspectOf(id)].css }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function FeedMessage({ title, text, action }: { title: string; text: string; action: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <p className="text-muted-foreground">{text}</p>
      <div className="mt-2">{action}</div>
    </div>
  );
}
