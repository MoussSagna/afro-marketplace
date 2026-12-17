import { formatDateTime, useAcknowledgeWarning, useMyWarnings } from '@afro/common';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSessionStore } from '@/stores/session';

/**
 * A3 bis (17/12/2026) : un avertissement de l'équipe, montré à la prochaine visite de la personne
 * avertie (sur n'importe quelle page). Il reste affiché tant qu'elle n'a pas cliqué « J'ai compris » :
 * pas de croix, ni de fermeture par Échap ou par un clic à côté. S'il y en a plusieurs, ils
 * s'affichent l'un après l'autre, du plus ancien au plus récent.
 */
export function TeamWarningDialog() {
  const user = useSessionStore((state) => state.user);
  // Un admin n'est jamais averti : on ne lui pose pas la question.
  const warnings = useMyWarnings(user !== null && !user.isAdmin);
  const acknowledge = useAcknowledgeWarning();
  const warning = warnings.data?.[0];
  if (!user || !warning) return null;

  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        className="border-ochre/40 bg-[#fdf6e7]"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="flex items-center gap-2">
            <TriangleAlert className="size-5 shrink-0 text-ochre" aria-hidden />
            Un message de l’équipe Wenzee
          </DialogTitle>
          <DialogDescription className="text-base whitespace-pre-line text-foreground">
            {warning.message}
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">{formatDateTime(warning.createdAt)}</p>
        {acknowledge.isError && (
          <p role="alert" className="text-sm text-destructive">
            Impossible d’enregistrer ta réponse. Réessaie.
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            disabled={acknowledge.isPending}
            onClick={() => acknowledge.mutate(warning.id)}
          >
            J’ai compris
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
