import type { ProviderCard } from '@afro/common';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';
import { FEED_ASPECTS, distributeInColumns, feedAspectOf } from '../lib/masonry';
import { MasonryCard } from './MasonryCard';

/** Espace vertical entre deux photos, en fraction de la largeur d'une colonne (≈ 18 px / 330 px). */
const GAP_RATIO = 0.055;

const ratioOf = (provider: ProviderCard) => FEED_ASPECTS[feedAspectOf(provider.id)].ratio;

interface MasonryFeedProps {
  items: ProviderCard[];
  /** Le filtre dont les cartes sont affichées : quand il change, le feed joue sa transition. */
  feedKey: string;
  /** Un nouveau filtre est en cours de chargement : le feed actuel s'estompe en attendant. */
  pending: boolean;
  columns: number;
  categoryNames: Map<string, string>;
  reduceMotion: boolean;
  /** Défilement infini : la suite est demandée quand le bas du feed approche. */
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

/**
 * La grille masonry du feed : des colonnes de même largeur, chaque photo posée dans la colonne la moins haute
 * (`distributeInColumns`, calculé sans mesurer le DOM : pas de saut de mise en page).
 *
 * Changement de filtre (`feedKey`), avec `AnimatePresence mode="wait"` :
 * 1. pendant le chargement, le feed actuel s'estompe (`pending`) ;
 * 2. il disparaît en fondu (180 ms, sans mouvement) ;
 * 3. la nouvelle grille est calculée et ses cartes apparaissent l'une après l'autre (`MasonryCard`).
 * Les anciennes cartes ne restent jamais mêlées aux nouvelles. Avec « réduire les animations » : remplacement direct.
 */
export function MasonryFeed({
  items,
  feedKey,
  pending,
  columns,
  categoryNames,
  reduceMotion,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: MasonryFeedProps) {
  // Recalculé seulement si la liste ou le nombre de colonnes change (pas au survol, pas aux favoris).
  const layout = useMemo(() => {
    const rank = new Map(items.map((item, index) => [item.id, index]));
    return { rank, columns: distributeInColumns(items, columns, ratioOf, GAP_RATIO) };
  }, [items, columns]);

  return (
    <div aria-busy={pending || isFetchingNextPage}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={feedKey}
          data-testid="masonry-feed"
          data-feed={feedKey}
          className="flex items-start gap-4 lg:gap-[18px]"
          animate={{ opacity: pending ? 0.4 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : pending ? 0.25 : 0.18, ease: 'easeOut' }}
        >
          {layout.columns.map((column, columnIndex) => (
            <div
              // Une colonne n'a pas d'identité propre : sa position suffit.
              key={columnIndex}
              className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-[18px]"
            >
              {column.map((provider) => (
                <MasonryCard
                  key={provider.id}
                  provider={provider}
                  categoryName={categoryNames.get(provider.categoryIds[0] ?? '')}
                  index={layout.rank.get(provider.id) ?? 0}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>

      {hasNextPage && (
        <LoadMoreSentinel loading={isFetchingNextPage} paused={pending} onVisible={onLoadMore} />
      )}
    </div>
  );
}

/**
 * Un repère invisible sous la grille : quand il approche de l'écran (800 px avant), on charge la page suivante.
 * Les pages déjà chargées sont gardées : les cartes en place ne bougent pas (elles sont seulement complétées).
 */
function LoadMoreSentinel({
  loading,
  paused,
  onVisible,
}: {
  loading: boolean;
  paused: boolean;
  onVisible: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const callback = useRef(onVisible);
  useEffect(() => {
    callback.current = onVisible;
  }, [onVisible]);

  useEffect(() => {
    const element = ref.current;
    if (!element || loading || paused) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) callback.current();
      },
      { rootMargin: '0px 0px 800px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [loading, paused]);

  return (
    <div ref={ref} className="flex h-16 items-center justify-center">
      {loading && (
        <p role="status" className="text-sm text-muted-foreground">
          Chargement de la suite…
        </p>
      )}
    </div>
  );
}
