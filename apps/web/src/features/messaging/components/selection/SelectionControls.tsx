import {
  selectionActions,
  selectionText,
  selectionTitle,
  type ConversationAction,
} from '@afro/common';
import {
  Archive,
  ArchiveRestore,
  Check,
  EllipsisVertical,
  Mail,
  MailOpen,
  SquareCheckBig,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

/*
 * Les pièces du mode sélection de la messagerie (maquette « Messages (liste) », 10/12/2026), communes au
 * téléphone et à l'ordinateur. Tous les textes viennent de `@afro/common` : les mêmes que l'app.
 */

const FOCUS = 'outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

/**
 * Le bouton rond « ⋮ » (Options) et son menu : « Choisir des discussions ». Radix gère `aria-haspopup`,
 * `aria-expanded`, les flèches, et Échap qui ferme le menu en rendant le focus au bouton.
 */
export function MessagesOptionsMenu({
  onChoose,
  className,
}: {
  onChoose(): void;
  className?: string;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={selectionText('options')}
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-secondary',
          FOCUS,
          className,
        )}
      >
        <EllipsisVertical className="size-5" strokeWidth={2.4} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        aria-label={selectionText('menu')}
        className="w-64 rounded-2xl border-0 p-1.5 shadow-[0_12px_32px_rgba(43,26,18,0.2)]"
      >
        <DropdownMenuItem
          onSelect={onChoose}
          className="h-12 gap-2.5 rounded-xl px-3 text-[15px] font-bold [&_svg:not([class*='text-'])]:text-foreground"
        >
          <SquareCheckBig className="size-5" strokeWidth={2.2} aria-hidden />
          {selectionText('choose')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** L'en-tête du mode sélection : « Annuler », « N sélectionnée(s) », « Toutes » / « Aucune ». */
export function SelectionHeader({
  count,
  allSelected,
  canSelect,
  onCancel,
  onToggleAll,
  headingLevel = 'h1',
  compact = false,
  className,
}: {
  count: number;
  allSelected: boolean;
  /** Faux quand aucune conversation n'est affichée : « Toutes » n'a rien à cocher. */
  canSelect: boolean;
  onCancel(): void;
  onToggleAll(): void;
  headingLevel?: 'h1' | 'h2';
  /** Ordinateur : plus petit, pour tenir dans la colonne de gauche. */
  compact?: boolean;
  className?: string;
}) {
  const Heading = headingLevel;
  const textButton = cn(
    'h-11 shrink-0 rounded-md font-extrabold text-primary disabled:text-muted-foreground',
    compact ? 'px-1.5 text-sm' : 'px-2 text-[15px]',
    FOCUS,
  );
  return (
    <div data-testid="selection-header" className={cn('flex items-center gap-2', className)}>
      <button type="button" onClick={onCancel} className={textButton}>
        {selectionText('cancel')}
      </button>
      <Heading
        aria-live="polite"
        className={cn(
          'min-w-0 flex-1 truncate text-center font-sans font-extrabold',
          compact ? 'text-[15px]' : 'text-lg',
        )}
      >
        {selectionTitle(count)}
      </Heading>
      <button type="button" onClick={onToggleAll} disabled={!canSelect} className={textButton}>
        {selectionText(allSelected ? 'none' : 'all')}
      </button>
    </div>
  );
}

/** La case ronde à gauche d'une ligne (purement visuelle : la ligne entière est la case à cocher). */
export function SelectCircle({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-primary-foreground transition-colors',
        checked ? 'border-primary bg-primary' : 'border-[#b9987a] bg-card',
      )}
    >
      {checked && <Check className="size-3.5" strokeWidth={3.5} />}
    </span>
  );
}

const ACTION_ICONS: Record<ConversationAction, LucideIcon> = {
  read: MailOpen,
  unread: Mail,
  archive: Archive,
  unarchive: ArchiveRestore,
  delete: Trash2,
};

/**
 * La barre d'actions : Lu, Non lu, Archiver (Désarchiver dans « Archivées »), Supprimer. Grisée tant que
 * rien n'est coché. Sur téléphone, elle remplace la barre d'onglets en bas de l'écran ; sur ordinateur,
 * elle se pose sous la liste.
 */
export function SelectionActionBar({
  archivedView,
  disabled,
  onAction,
  placement,
}: {
  archivedView: boolean;
  disabled: boolean;
  onAction(action: ConversationAction): void;
  placement: 'phone' | 'desktop';
}) {
  return (
    <div
      role="toolbar"
      aria-label={selectionText('actions')}
      data-testid="selection-actions"
      className={cn(
        'grid grid-cols-4 gap-1 border-t border-border bg-card px-2',
        placement === 'phone'
          ? 'fixed inset-x-0 bottom-0 z-40 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(43,26,18,0.08)]'
          : 'shrink-0 py-1.5',
      )}
    >
      {selectionActions(archivedView).map((action) => {
        const Icon = ACTION_ICONS[action];
        return (
          <button
            key={action}
            type="button"
            disabled={disabled}
            onClick={() => onAction(action)}
            className={cn(
              'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-extrabold transition-colors hover:bg-muted disabled:cursor-default disabled:text-muted-foreground disabled:opacity-60 disabled:hover:bg-transparent',
              action === 'delete' && !disabled ? 'text-destructive' : 'text-foreground',
              FOCUS,
            )}
          >
            <Icon className="size-5" strokeWidth={2.2} aria-hidden />
            {selectionText(action)}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Confirmer la suppression : panneau qui monte du bas sur téléphone, fenêtre au centre sur ordinateur,
 * bouton rouge « Supprimer ».
 */
export function DeleteConversationsDialog({
  count,
  open,
  onOpenChange,
  onConfirm,
  pending,
}: {
  count: number;
  open: boolean;
  onOpenChange(open: boolean): void;
  onConfirm(): void;
  pending: boolean;
}) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={Trash2}
      title={selectionText('deleteTitle', { count })}
      description={selectionText('deleteHint', { count })}
      confirmLabel={selectionText('deleteConfirm')}
      onConfirm={onConfirm}
      pending={pending}
      sheetOnPhone
    />
  );
}
