import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Téléphone : l'action de l'onglet reste sous le pouce, comme sur les autres onglets (`EventDetailsPage`). */
export function ChecklistActionBar({ children }: { children: ReactNode }) {
  return createPortal(
    <div
      data-phone-action-bar
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
    >
      {children}
    </div>,
    document.body,
  );
}
