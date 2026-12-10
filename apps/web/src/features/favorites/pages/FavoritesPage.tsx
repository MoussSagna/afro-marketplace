import { useCulturalOrigins } from '@afro/common';
import { FileText, Heart, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { useTabRootHeader } from '@/components/layout/useTabRootHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AddToEventButton } from '@/features/events/components/AddToEventButton';
import { ProviderCard } from '@/features/search/components/ProviderCard';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { useFavoriteProviders } from '../lib/useFavoriteProviders';

const GRID_CLASS = 'grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-[1.375rem]';

/**
 * La page Favoris (lien « Favoris » de la navbar) : les prestataires gardés d'un cœur
 * dans la recherche ou sur leur fiche. Calquée sur l'écran Favoris de l'app mobile :
 * - la même carte que les résultats de recherche (cliquer la carte ouvre la fiche ;
 *   cliquer le cœur retire le favori, la carte disparaît aussitôt) ;
 * - un compteur, et des pastilles par catégorie quand il y en a plusieurs ;
 * - sous chaque carte : « Demander un devis » et « Ajouter à un événement » ;
 * - sans favori : un état vide qui ramène à la recherche.
 * Pas besoin d'être connecté : les favoris sont gardés dans le navigateur (`useFavoritesStore`).
 */
export function FavoritesPage() {
  usePageMeta('Favoris', 'Retrouve ici les prestataires que tu as mis de côté.');
  // Téléphone : la barre « Favoris » apparaît quand le grand titre sort de l'écran (page racine d'un onglet).
  const { header, titleRef } = useTabRootHeader({ title: 'Favoris' });
  const [selected, setSelected] = useState<string | null>(null);
  const favorites = useFavoriteProviders(selected);
  const origins = useCulturalOrigins();
  const originNames = (originIds: string[]) =>
    originIds.flatMap((id) => origins.data?.find((origin) => origin.id === id)?.name ?? []);
  const categoryName = (categoryId: string | undefined) =>
    favorites.categories?.find((category) => category.id === categoryId)?.name;

  const loading = favorites.hasFavorites && favorites.cards.isPending;
  const empty = !favorites.hasFavorites || (favorites.cards.isSuccess && favorites.total === 0);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {header}
      <header className="flex flex-col gap-2">
        <h1 ref={titleRef} className="font-display text-3xl font-bold md:text-4xl">
          Favoris
        </h1>
        {favorites.total > 0 && (
          <p className="text-muted-foreground">
            {favorites.total} prestataire{favorites.total > 1 ? 's' : ''} mis de côté
          </p>
        )}
      </header>

      {loading && (
        <div className={GRID_CLASS} role="status" aria-label="Chargement des favoris">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-[36rem] rounded-[1.375rem]" />
          ))}
        </div>
      )}

      {favorites.cards.isError && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-destructive">
          Tes favoris n’ont pas pu être chargés. Réessaie dans un instant.
        </p>
      )}

      {empty && (
        <EmptyState
          icon={Heart}
          title="Aucun favori pour l’instant"
          description="Touche le cœur d’un prestataire dans la recherche ou sur sa fiche : il t’attendra ici."
          action={
            <Button asChild variant="cta" className="mt-2">
              <Link to="/recherche">
                <Search aria-hidden />
                Explorer les prestataires
              </Link>
            </Button>
          }
        />
      )}

      {!loading && favorites.total > 0 && (
        <>
          {favorites.chips.length > 1 && (
            <div role="group" aria-label="Filtrer par catégorie" className="flex flex-wrap gap-2">
              <FilterChip
                label={`Tous (${favorites.total})`}
                active={favorites.selectedId === null}
                onClick={() => setSelected(null)}
              />
              {favorites.chips.map(({ category, count }) => (
                <FilterChip
                  key={category.id}
                  label={`${category.name} (${count})`}
                  active={favorites.selectedId === category.id}
                  onClick={() => setSelected(category.id)}
                />
              ))}
            </div>
          )}

          <ul className={GRID_CLASS} aria-label="Mes favoris">
            {favorites.items.map((provider) => (
              <li key={provider.id} className="flex flex-col gap-3">
                <ProviderCard
                  provider={provider}
                  categoryName={categoryName(provider.categoryIds[0])}
                  tags={originNames(provider.culturalOriginIds)}
                  className="h-auto flex-1"
                />
                <Button asChild variant="cta" size="lg" className="h-12 w-full text-base">
                  <Link
                    to={`/prestataires/${provider.slug}/demande`}
                    aria-label={`Demander un devis à ${provider.displayName}`}
                  >
                    <FileText aria-hidden />
                    Demander un devis
                  </Link>
                </Button>
                <AddToEventButton providerId={provider.id} providerName={provider.displayName} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** Une pastille de filtre (bouton bascule) : « Tous (4) », « Traiteur & boissons (2) »… */
function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'h-10 rounded-full border px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
        active
          ? 'border-foreground bg-foreground text-background'
          : 'border-input bg-card text-foreground hover:bg-muted',
      )}
    >
      {label}
    </button>
  );
}
