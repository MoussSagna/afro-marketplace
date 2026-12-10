import { ApiError, useAddEventProvider, type EventDetails } from '@afro/common';
import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from '@/stores/toasts';

/**
 * Le bouton « Ajouter » (un clic) d'un prestataire dans la recherche ou sur sa fiche « pour un événement ».
 * Il ajoute le prestataire sans quitter la page, puis devient « Ajouté » ; un toast propose « Voir l'événement ».
 * Un prestataire déjà dans l'événement affiche directement « Ajouté ».
 */
export function AddToEventCardButton({
  details,
  provider,
  label = 'Ajouter',
  addedLabel = 'Ajouté',
  className,
}: {
  details: EventDetails;
  provider: { id: string; displayName: string };
  /** Le texte du bouton (fiche prestataire : « Ajouter à Mariage de Aïssatou »). */
  label?: string;
  /** Le texte une fois ajouté (fiche prestataire : « Ajouté à Mariage de Aïssatou »). */
  addedLabel?: string;
  className?: string;
}) {
  const { event } = details;
  const add = useAddEventProvider();
  const navigate = useNavigate();
  // Affiché tout de suite après le clic, sans attendre le rechargement de l'événement.
  const [added, setAdded] = useState(false);
  const already = added || details.providers.some((p) => p.provider.id === provider.id);

  if (already) {
    return (
      <Button
        disabled
        aria-label={`${provider.displayName} est dans ${event.name}`}
        className={cn(
          'h-11 w-full rounded-full bg-success-muted text-success disabled:opacity-100 has-[>svg]:px-4',
          className,
        )}
      >
        <Check aria-hidden />
        {addedLabel}
      </Button>
    );
  }

  return (
    <Button
      variant="cta"
      aria-label={`Ajouter ${provider.displayName} à ${event.name}`}
      disabled={add.isPending}
      className={cn('h-11 w-full rounded-full has-[>svg]:px-4', className)}
      onClick={() =>
        add.mutate(
          { eventId: event.id, providerId: provider.id },
          {
            onSuccess: () => {
              setAdded(true);
              toast({
                title: `Ajouté à ${event.name}`,
                description: `« ${provider.displayName} » est dans ton événement.`,
                action: {
                  label: 'Voir l’événement',
                  onClick: () => void navigate(`/evenements/${event.id}`),
                },
              });
            },
            onError: (error) =>
              toast({
                tone: 'info',
                title: 'Ajout impossible',
                description:
                  error instanceof ApiError ? error.message : 'Réessaie dans un instant.',
              }),
          },
        )
      }
    >
      <Plus aria-hidden />
      {label}
    </Button>
  );
}
