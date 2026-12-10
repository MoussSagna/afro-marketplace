import { useEvent } from '@afro/common';
import { Navigate, useParams, useSearchParams } from 'react-router';
import { Skeleton } from '@/components/ui/skeleton';
import { eventSearchUrl } from '../lib/eventSearch';

/**
 * L'ancienne page « Ajouter un prestataire » (`/evenements/:eventId/ajouter`, supprimée le 10/12/2026) :
 * elle redirige vers la recherche « pour cet événement », en gardant `?categorie=`. Les anciens liens et
 * les favoris du navigateur continuent de marcher.
 * Événement introuvable : la recherche simple (avec la catégorie), sans contexte.
 */
export function AddProviderRedirect() {
  const { eventId = '' } = useParams();
  const [params] = useSearchParams();
  const category = params.get('categorie')?.trim() || undefined;
  const details = useEvent(eventId);

  if (details.isPending) {
    return (
      <div role="status" aria-label="Chargement" className="flex flex-col gap-4">
        <Skeleton className="h-12 rounded-xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }
  const to = details.isSuccess
    ? eventSearchUrl(details.data.event, category)
    : `/recherche${category ? `?${new URLSearchParams({ categorie: category })}` : ''}`;
  return <Navigate to={to} replace />;
}
