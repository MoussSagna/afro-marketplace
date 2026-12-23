import {
  adjustmentFormValues,
  EVENT_BUDGET_LABELS,
  requestAdjustmentFormSchema,
  toRequestAdjustment,
  type PlannedEvent,
  type RequestAdjustment,
} from '@afro/common';
import { Lock } from 'lucide-react';
import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useIsPhone } from '@/hooks/useIsPhone';

const TITLE = 'Ajuster pour ce prestataire';
const DESCRIPTION = 'Seulement pour cette demande : ton événement ne change pas.';

/**
 * « Ajuster pour ce prestataire » (PR 3, 20/12/2026) : invités et budget pour cette demande seulement
 * (ex. le DJ seulement pour la soirée). Fenêtre sur ordinateur, panneau du bas sur téléphone.
 */
export function AdjustRequestSheet({
  open,
  onOpenChange,
  event,
  value,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: PlannedEvent;
  value: RequestAdjustment;
  onSave: (value: RequestAdjustment) => void;
}) {
  const isPhone = useIsPhone();
  const form = (
    <AdjustForm
      key={String(open)}
      event={event}
      value={value}
      onSave={(next) => {
        onSave(next);
        onOpenChange(false);
      }}
      onReset={() => {
        onSave({});
        onOpenChange(false);
      }}
    />
  );
  if (isPhone) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="h-auto">
          <div className="px-4 pt-2 pb-[calc(20px+env(safe-area-inset-bottom))]">
            <DrawerTitle className="text-lg font-extrabold">{TITLE}</DrawerTitle>
            <DrawerDescription className="mt-1 mb-4 text-sm text-muted-foreground">
              {DESCRIPTION}
            </DrawerDescription>
            {form}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{TITLE}</DialogTitle>
          <DialogDescription>{DESCRIPTION}</DialogDescription>
        </DialogHeader>
        {form}
      </DialogContent>
    </Dialog>
  );
}

function AdjustForm({
  event,
  value,
  onSave,
  onReset,
}: {
  event: PlannedEvent;
  value: RequestAdjustment;
  onSave: (value: RequestAdjustment) => void;
  onReset: () => void;
}) {
  const id = useId();
  const [values, setValues] = useState(() => adjustmentFormValues(event.guestCount, value));
  const set = (field: keyof typeof values) => (e: ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [field]: e.target.value }));
  const [error, setError] = useState<string>();
  const range =
    event.budget && event.budget !== 'undecided' ? EVENT_BUDGET_LABELS[event.budget] : undefined;

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = requestAdjustmentFormSchema.safeParse(values);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message);
    onSave(toRequestAdjustment(values, event.guestCount));
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-guests`}>Invités concernés</Label>
        <Input
          id={`${id}-guests`}
          inputMode="numeric"
          value={values.guestCount}
          onChange={set('guestCount')}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-min`}>Budget min (€)</Label>
          <Input
            id={`${id}-min`}
            inputMode="numeric"
            placeholder="Ex. : 1000"
            value={values.budgetMin}
            onChange={set('budgetMin')}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-max`}>Budget max (€)</Label>
          <Input
            id={`${id}-max`}
            inputMode="numeric"
            placeholder="Ex. : 2500"
            value={values.budgetMax}
            onChange={set('budgetMax')}
          />
        </div>
      </div>
      {range && (
        <p className="flex items-start gap-2 text-[13.5px] text-muted-foreground">
          <Lock className="mt-0.5 size-[15px] shrink-0" aria-hidden />
          Sans budget ici, le prestataire voit la fourchette de l’événement ({range}).
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-12 rounded-full text-base">
        Valider
      </Button>
      <button
        type="button"
        onClick={onReset}
        className="text-sm font-extrabold text-primary hover:underline"
      >
        Revenir aux infos de l’événement
      </button>
    </form>
  );
}
