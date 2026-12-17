import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';

/**
 * Téléphone : l'en-tête d'une rubrique ouverte depuis l'accueil du Profil (« Informations personnelles »,
 * « Réservations », « Ma fiche prestataire », « Avis reçus »…) : flèche de retour à gauche, titre au centre.
 * `headingId` : le titre est le h1 de la page ; sinon, la page garde son propre h1 (caché à l'œil sur téléphone)
 * et ce titre n'est qu'un repère visuel.
 */
export function PhoneSectionHeader({
  title,
  backTo,
  backLabel = 'Retour à Mon compte',
  headingId,
  className,
}: {
  title: string;
  backTo: string;
  backLabel?: string;
  headingId?: string;
  className?: string;
}) {
  const titleClass = 'truncate text-center font-sans text-lg font-extrabold';
  return (
    <div
      data-testid="phone-section-header"
      className={cn('-mx-1 grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2', className)}
    >
      <Link
        to={backTo}
        aria-label={backLabel}
        className="flex size-11 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <ArrowLeft className="size-6" strokeWidth={2.2} aria-hidden />
      </Link>
      {headingId ? (
        <h1 id={headingId} className={titleClass}>
          {title}
        </h1>
      ) : (
        <p aria-hidden className={titleClass}>
          {title}
        </p>
      )}
      <span aria-hidden />
    </div>
  );
}
