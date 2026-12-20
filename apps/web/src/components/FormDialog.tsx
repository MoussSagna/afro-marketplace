import { ApiError } from '@afro/common';
import { useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';

interface FormDialogProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  /** Le bouton qui ouvre la fenêtre. `null` : pas de bouton, la fenêtre est pilotée par `open`. */
  trigger: ReactElement | null;
  /** Fenêtre pilotée par la page (ex. le menu « ⋯ » du téléphone). Sinon, elle gère son ouverture seule. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  submitLabel: string;
  submitVariant?: ComponentProps<typeof Button>['variant'];
  /** L'appel au serveur. La fenêtre se ferme s'il réussit ; sinon son erreur s'affiche au-dessus du bouton. */
  onSubmit(values: T): Promise<unknown>;
  /** Le message affiché si l'erreur ne vient pas de l'API (réseau…). */
  errorFallback: string;
  /** Les champs du formulaire (et ce qui les accompagne : motifs suggérés, conditions d'annulation…). */
  children: ReactNode;
}

/**
 * Une fenêtre avec un petit formulaire qui envoie une action (annuler une réservation, décliner une demande,
 * accepter un devis) : titre, explication, champs, erreur du serveur, bouton de confirmation (ménage R4, 20/12/2026).
 */
export function FormDialog<T extends FieldValues>({
  form,
  trigger,
  open: controlledOpen,
  onOpenChange,
  title,
  description,
  submitLabel,
  submitVariant,
  onSubmit,
  errorFallback,
  children,
}: FormDialogProps<T>) {
  const [ownOpen, setOwnOpen] = useState(false);
  const open = controlledOpen ?? ownOpen;
  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    onOpenChange?.(next);
  };

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      setOpen(false);
    } catch (error) {
      form.setError('root', {
        message: error instanceof ApiError ? error.message : errorFallback,
      });
    }
  });
  const rootError = form.formState.errors.root;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            {children}
            {rootError && (
              <p role="alert" className="text-sm text-destructive">
                {rootError.message}
              </p>
            )}
            <DialogFooter>
              <Button type="submit" variant={submitVariant} disabled={form.formState.isSubmitting}>
                {submitLabel}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
