import type { EventGuestStatus } from '@afro/common';
import { Download, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { plural } from '../../lib/eventDisplay';
import { GuestBulkStatusMenu } from './GuestStatus';

const action =
  'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 disabled:opacity-60';

/**
 * La barre d'actions groupées : elle remplace la barre de recherche dès qu'un invité est coché.
 * Changer la réponse de tous, exporter la sélection en CSV, supprimer, ou tout décocher.
 */
export function GuestBulkBar({
  count,
  selectableCount,
  onSelectAll,
  onStatusChange,
  onExport,
  onDelete,
  onClear,
  pending,
}: {
  count: number;
  /** Le nombre d'invités de la liste filtrée : « Sélectionner les N » s'ils ne sont pas tous cochés. */
  selectableCount: number;
  onSelectAll(): void;
  onStatusChange(status: EventGuestStatus): void;
  onExport(): void;
  onDelete(): void;
  onClear(): void;
  pending: boolean;
}) {
  return (
    <div
      role="toolbar"
      aria-label="Actions sur les invités sélectionnés"
      className="flex flex-wrap items-center gap-2 bg-[#5a2410] px-[18px] py-3 text-primary-foreground"
    >
      <div className="mr-auto flex flex-col items-start">
        <p aria-live="polite" className="font-extrabold">
          {count > 1 ? `${count} invités sélectionnés` : '1 invité sélectionné'}
        </p>
        {count < selectableCount && (
          <button
            type="button"
            onClick={onSelectAll}
            className="text-[13px] font-bold text-[#f8c98f] underline-offset-2 hover:underline"
          >
            Sélectionner les {plural(selectableCount, 'invité')}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <GuestBulkStatusMenu
          disabled={pending}
          onChange={onStatusChange}
          triggerClassName={`${action} bg-white/12 hover:bg-white/20`}
        />
        <button
          type="button"
          onClick={onExport}
          className={`${action} bg-white/12 hover:bg-white/20`}
        >
          <Download aria-hidden />
          Exporter la sélection
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={pending}
          className={`${action} bg-[#fde8e4] text-destructive hover:bg-white`}
        >
          <Trash2 aria-hidden />
          Supprimer
        </button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Annuler la sélection"
          onClick={onClear}
          className="size-10 rounded-full text-primary-foreground hover:bg-white/20 hover:text-primary-foreground"
        >
          <X aria-hidden />
        </Button>
      </div>
    </div>
  );
}
