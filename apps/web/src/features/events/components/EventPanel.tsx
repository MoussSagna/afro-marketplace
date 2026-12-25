import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useIsPhone } from '@/hooks/useIsPhone';

/**
 * Une fenêtre des onglets « Budget » et « Checklist » : au centre de l'écran sur ordinateur, un panneau qui monte du bas sur
 * téléphone (comme les formulaires de l'onglet « Invités »).
 */
export function EventPanel({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const isPhone = useIsPhone();
  if (isPhone) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="h-auto max-h-[92dvh]">
          <div className="flex items-start justify-between gap-2 px-4 pt-2 pb-1">
            <div>
              <DrawerTitle className="text-[22px] font-black">{title}</DrawerTitle>
              <DrawerDescription className="mt-0.5">{description}</DrawerDescription>
            </div>
            <DrawerClose asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-11 shrink-0 rounded-full"
                aria-label="Fermer"
              >
                <X aria-hidden />
              </Button>
            </DrawerClose>
          </div>
          {/* `data-vaul-no-drag` : on fait défiler le formulaire sans tirer le panneau vers le bas. */}
          <div
            data-vaul-no-drag
            className="flex-1 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
          >
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] gap-5 overflow-y-auto rounded-3xl bg-card p-7">
        <div className="pr-8">
          <DialogTitle className="font-sans text-[22px] font-black">{title}</DialogTitle>
          <DialogDescription className="mt-1 text-[15px]">{description}</DialogDescription>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
