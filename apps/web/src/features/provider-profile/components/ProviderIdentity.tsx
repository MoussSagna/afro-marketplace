import type { Category, PublicProviderProfile } from '@afro/common';
import { BadgeCheck, Mail, MapPin, Share2 } from 'lucide-react';
import type { Ref } from 'react';
import { Link } from 'react-router';
import { Rating } from '@/components/Rating';
import { Button } from '@/components/ui/button';
import { FavoriteButton } from '@/features/search/components/FavoriteButton';
import { categoryIcon } from '../lib/categoryIcon';
import { monogram } from '../lib/profileDisplay';
import { shareProvider } from '../lib/shareProvider';

interface ProviderIdentityProps {
  profile: PublicProviderProfile;
  /** Les catégories du prestataire (sous-catégories du catalogue). */
  categories: Category[];
  /** La famille de la première catégorie (« Traiteur & boissons »), affichée sous le nom. */
  groupName?: string;
  requestUrl: string;
  /** Le h1 (nom du prestataire) : la page surveille sa visibilité pour l'en-tête du téléphone. */
  titleRef?: Ref<HTMLHeadingElement>;
  /**
   * Aperçu par le prestataire lui-même (V2-1a) : ni cœur ni « Contacter », et les catégories ne sont
   * pas des liens (les pages catégorie sont du côté client).
   */
  preview?: boolean;
}

/**
 * L'identité du prestataire, posée en bas de la couverture (texte blanc sur le dégradé sombre) :
 * monogramme, nom, badge vérifié, famille, catégories, ville, note ;
 * à droite, Partager, le cœur des favoris et « Contacter le prestataire ».
 * Partager (20/12/2026) : la feuille de partage du système si le navigateur l'a (Safari, Edge…), sinon le lien
 * est copié et un toast le dit (`shareProvider`, le même que sur téléphone).
 * Sur téléphone, ces actions sont dans l'en-tête (Partager, cœur) et le pied fixe (« Demander un devis ») de la
 * fiche : on ne les affiche pas deux fois.
 */
export function ProviderIdentity({
  profile: p,
  categories,
  groupName,
  requestUrl,
  titleRef,
  preview = false,
}: ProviderIdentityProps) {
  const MainIcon = categoryIcon(categories[0]);
  const chip =
    'inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3.5 font-medium text-secondary-foreground';

  return (
    <header className="flex flex-col gap-5 text-white lg:flex-row lg:items-end lg:justify-between">
      <div className="flex min-w-0 items-start gap-4 sm:items-center sm:gap-6">
        <span
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 border-white/90 bg-primary font-display text-2xl font-semibold text-primary-foreground shadow-pop sm:size-24 sm:text-4xl lg:size-[104px]"
        >
          {monogram(p.displayName)}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h1
            ref={titleRef}
            className="font-display text-[28px] leading-tight font-semibold text-white drop-shadow-sm sm:text-4xl lg:text-[42px]"
          >
            {p.displayName}
            {p.isProVerified && (
              <span className="ml-2 inline-flex align-[-0.1em]" title="Pro vérifié">
                <BadgeCheck
                  aria-hidden
                  className="size-6 fill-ochre text-white sm:size-8"
                  strokeWidth={2.2}
                />
                <span className="sr-only">Pro vérifié</span>
              </span>
            )}
          </h1>
          {groupName && <p className="text-white/90 sm:text-lg">{groupName}</p>}
          <ul className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:text-[15px]">
            {categories.map((category) => (
              <li key={category.id}>
                {preview ? (
                  <span className={chip}>
                    <MainIcon className="size-4 text-primary" aria-hidden />
                    {category.name}
                  </span>
                ) : (
                  <Link
                    to={`/categories/${category.slug}`}
                    className={`${chip} transition-colors outline-none hover:bg-background focus-visible:ring-[3px] focus-visible:ring-white`}
                  >
                    <MainIcon className="size-4 text-primary" aria-hidden />
                    {category.name}
                  </Link>
                )}
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden />
              {p.city}
            </li>
            <li>
              <Rating
                value={p.ratingAverage}
                count={p.ratingCount}
                variant="compact"
                className="text-white [&_.text-muted-foreground]:text-white/85"
              />
            </li>
          </ul>
        </div>
      </div>

      {!preview && (
        <div className="flex shrink-0 items-center gap-3 max-md:hidden">
          <button
            type="button"
            aria-label={`Partager la fiche de ${p.displayName}`}
            title="Partager"
            onClick={() => void shareProvider(p.displayName)}
            className="inline-flex size-12 items-center justify-center rounded-full bg-white text-primary shadow-card transition-transform outline-none hover:scale-105 focus-visible:ring-[3px] focus-visible:ring-ring active:scale-95 motion-reduce:transition-none"
          >
            <Share2 className="size-5" strokeWidth={2.2} aria-hidden />
          </button>
          <FavoriteButton
            providerId={p.id}
            providerName={p.displayName}
            className="size-12 bg-white"
          />
          <Button
            asChild
            size="lg"
            className="h-12 flex-1 rounded-full bg-secondary px-7 text-base font-semibold text-primary shadow-pop hover:bg-background has-[>svg]:px-7 sm:flex-none"
          >
            <Link to={requestUrl}>
              <Mail aria-hidden />
              Contacter le prestataire
            </Link>
          </Button>
        </div>
      )}
    </header>
  );
}
