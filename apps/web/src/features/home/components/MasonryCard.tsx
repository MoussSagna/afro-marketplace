import { usePrefetchProvider, type ProviderCard } from '@afro/common';
import { Star } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link, useViewTransitionState } from 'react-router';
import { FavoriteButton } from '@/features/search/components/FavoriteButton';
import { useSessionStore } from '@/stores/session';
import { PROVIDER_COVER_TRANSITION } from '@/lib/viewTransitions';
import { FEED_ASPECTS, feedAspectOf } from '../lib/masonry';

/** Les premières cartes d'un feed apparaissent l'une après l'autre ; au-delà, chacune à son arrivée à l'écran. */
const STAGGERED_CARDS = 12;
const STAGGER_SECONDS = 0.05;
/** Courbe « ease-out » douce : arrive vite, se pose sans rebond. */
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MasonryCardProps {
  provider: ProviderCard;
  categoryName?: string;
  /** Rang de la carte dans le feed (0 = la première) : règle le décalage de son apparition. */
  index: number;
  /** « Réduire les animations » : la carte s'affiche telle quelle. */
  reduceMotion: boolean;
}

/**
 * Une photo du feed de l'accueil, coins arrondis. Un voile discret en bas de la photo donne toujours le nom,
 * la catégorie, la ville et la note ; au survol, la photo zoome légèrement. Toute la carte est un lien vers la fiche.
 * Le cœur (en haut à droite, au-dessus du lien) n'apparaît qu'une fois connecté : il ajoute ou retire des favoris
 * sans ouvrir la fiche.
 *
 * Clic : transition de page (View Transitions du navigateur, via React Router) : la photo de la carte s'agrandit
 * jusqu'à la couverture de la fiche. La fiche est préchargée dès le survol ou le focus, pour être prête à temps.
 * Navigateur sans View Transitions : navigation normale.
 *
 * Apparition (sauf « réduire les animations ») : fondu + montée de 18 px + léger agrandissement,
 * seulement quand la carte entre à l'écran (`whileInView`) : rien n'est animé hors de l'écran.
 */
export function MasonryCard({ provider, categoryName, index, reduceMotion }: MasonryCardProps) {
  const aspect = FEED_ASPECTS[feedAspectOf(provider.id)];
  // Photo absente ou cassée : un dégradé aux couleurs Wenzee avec l'initiale (pas d'image cassée).
  const [coverFailed, setCoverFailed] = useState(false);
  const showCover = provider.coverUrl !== undefined && !coverFailed;
  const details = [categoryName, provider.city].filter(Boolean).join(' · ');
  const rated = provider.ratingCount > 0;
  const signedIn = useSessionStore((state) => state.user !== null);
  const to = `/prestataires/${provider.slug}`;
  // Vrai seulement pendant la transition vers CETTE fiche : un seul élément porte le nom partagé.
  const transitioning = useViewTransitionState(to);
  const prefetchProvider = usePrefetchProvider();
  const prefetch = () => prefetchProvider(provider.slug);

  return (
    <motion.article
      data-testid="feed-card"
      data-aspect={aspect.css}
      className="group relative isolate overflow-hidden rounded-xl bg-muted"
      style={{ aspectRatio: aspect.css }}
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -24px 0px' }}
      transition={{
        duration: 0.34,
        ease: EASE_OUT,
        delay: index < STAGGERED_CARDS ? index * STAGGER_SECONDS : 0,
      }}
    >
      {showCover ? (
        <img
          src={provider.coverUrl}
          alt=""
          loading={index < STAGGERED_CARDS ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setCoverFailed(true)}
          style={transitioning ? { viewTransitionName: PROVIDER_COVER_TRANSITION } : undefined}
          className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-focus-within:scale-[1.04] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-ochre via-primary to-foreground font-display text-6xl font-bold text-white/90"
        >
          {provider.displayName.charAt(0)}
        </span>
      )}

      {/* Le voile d'informations, toujours visible : dégradé sombre en bas pour que le texte reste lisible. */}
      <div
        aria-hidden
        data-testid="feed-card-overlay"
        className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-linear-to-t from-foreground/75 via-foreground/35 to-transparent px-4 pt-14 pb-4 text-white"
      >
        <p className="truncate font-display text-base leading-tight font-bold">
          {provider.displayName}
        </p>
        <p className="flex items-center gap-2 text-[13px] text-white/85">
          <span className="truncate">{details}</span>
          {rated && (
            <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-white">
              <Star className="size-3.5 fill-ochre text-ochre" aria-hidden />
              {provider.ratingAverage.toFixed(1).replace('.', ',')}
            </span>
          )}
        </p>
      </div>

      <Link
        to={to}
        viewTransition
        onPointerEnter={prefetch}
        onFocus={prefetch}
        onPointerDown={prefetch}
        aria-label={[provider.displayName, details].filter(Boolean).join(', ')}
        className="absolute inset-0 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset"
      />

      {signedIn && (
        <FavoriteButton
          providerId={provider.id}
          providerName={provider.displayName}
          className="absolute top-3 right-3 size-9 bg-background/70 shadow-none backdrop-blur-md hover:bg-background/90 [&_svg]:size-[18px]"
        />
      )}
    </motion.article>
  );
}
