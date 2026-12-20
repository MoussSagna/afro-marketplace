import {
  EVENT_GUEST_STATUS_LABELS,
  EVENT_GUEST_STATUS_ORDER,
  guestFullName,
  type EventGuest,
  type EventGuestInput,
  type EventGuestStatus,
} from '@afro/common';
import {
  ChevronRight,
  Download,
  FileSpreadsheet,
  Mail,
  Pencil,
  Phone,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import { NativeSelect } from '@/components/ui/native-select';
import { formatInstantDayMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { TONE_CLASSES } from '../../lib/eventDisplay';
import {
  GUEST_SORTS,
  GUEST_STATUS_DISPLAY,
  guestPartyLabel,
  type GuestSort,
} from '../../lib/guestList';
import { GuestAvatar } from './GuestAvatar';
import { GuestForm } from './GuestForm';

/*
 * Les panneaux du bas de l'onglet « Invités » sur téléphone (maquette `m-actions`, `m-ajout`) : la fiche
 * d'un invité (réponse, modifier, supprimer), le formulaire d'ajout ou de modification, le tri et le groupe,
 * « Importer » (maquette `m-importer`, sans « Depuis mes contacts » : choix de Mouss du 18/12/2026).
 */

const ROW =
  'flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-1 text-left text-[16px] font-extrabold outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring';

/** La fiche d'un invité : ses coordonnées, sa réponse (en un geste), « Modifier » et « Supprimer ». */
export function GuestSheet({
  guest,
  onOpenChange,
  onStatusChange,
  statusPending,
  onEdit,
  onDelete,
}: {
  /** L'invité affiché (`null` : fermé). */
  guest: EventGuest | null;
  onOpenChange(open: boolean): void;
  onStatusChange(guest: EventGuest, status: EventGuestStatus): void;
  statusPending: boolean;
  onEdit(guest: EventGuest): void;
  onDelete(guest: EventGuest): void;
}) {
  const party = guest ? guestPartyLabel(guest) : '';
  return (
    <Drawer open={!!guest} onOpenChange={onOpenChange}>
      <DrawerContent className="h-auto max-h-[92dvh]">
        {guest && (
          <div className="flex flex-col gap-4 overflow-y-auto px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-3.5">
              <GuestAvatar guest={guest} className="size-14 text-base" />
              <div className="min-w-0">
                <DrawerTitle
                  className={cn(
                    'text-[22px] leading-tight font-black',
                    guest.status === 'declined' && 'text-muted-foreground line-through',
                  )}
                >
                  {guestFullName(guest)}
                </DrawerTitle>
                <DrawerDescription className="text-[14px]">
                  {[guest.group, party, `ajouté le ${formatInstantDayMonth(guest.createdAt)}`]
                    .filter(Boolean)
                    .join(' · ')}
                </DrawerDescription>
              </div>
            </div>

            {(guest.email || guest.phone || guest.notes) && (
              <ul className="flex flex-col gap-2 text-[15px]">
                {guest.email && (
                  <li>
                    <a
                      href={`mailto:${guest.email}`}
                      className="flex items-center gap-3 [overflow-wrap:anywhere] underline-offset-2 hover:underline"
                    >
                      <Mail className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                      {guest.email}
                    </a>
                  </li>
                )}
                {guest.phone && (
                  <li>
                    <a
                      href={`tel:${guest.phone.replace(/[^\d+]/g, '')}`}
                      className="flex items-center gap-3 tabular-nums underline-offset-2 hover:underline"
                    >
                      <Phone className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                      {guest.phone}
                    </a>
                  </li>
                )}
                {guest.notes && (
                  <li className="flex items-center gap-3">
                    <Utensils className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    {guest.notes}
                  </li>
                )}
              </ul>
            )}

            <div role="group" aria-labelledby="guest-sheet-status">
              <p
                id="guest-sheet-status"
                className="mb-2 text-xs font-extrabold tracking-wide text-muted-foreground uppercase"
              >
                Réponse
              </p>
              <div className="grid grid-cols-3 gap-2">
                {EVENT_GUEST_STATUS_ORDER.map((status) => {
                  const { tone, icon: Icon } = GUEST_STATUS_DISPLAY[status];
                  const active = guest.status === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={active}
                      disabled={statusPending}
                      onClick={() => !active && onStatusChange(guest, status)}
                      className={cn(
                        'flex h-12 items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] bg-card px-1 text-[14px] font-extrabold outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-60',
                        active && [TONE_CLASSES[tone], 'border-current'],
                      )}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden />
                      {EVENT_GUEST_STATUS_LABELS[status]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col divide-y">
              <button type="button" className={ROW} onClick={() => onEdit(guest)}>
                <span className="flex size-11 items-center justify-center rounded-[14px] bg-muted">
                  <Pencil className="size-5" aria-hidden />
                </span>
                Modifier les informations
              </button>
              <button
                type="button"
                className={cn(ROW, 'text-destructive')}
                onClick={() => onDelete(guest)}
              >
                <span className="flex size-11 items-center justify-center rounded-[14px] bg-red-50">
                  <Trash2 className="size-5" aria-hidden />
                </span>
                Supprimer l’invité
              </button>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}

/** Ajouter un invité ou modifier celui choisi, dans un grand panneau du bas. */
export function GuestFormSheet({
  open,
  onOpenChange,
  guest,
  guests,
  groups,
  onSubmit,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** L'invité modifié (absent : ajout). */
  guest?: EventGuest;
  guests: readonly EventGuest[];
  groups: readonly string[];
  onSubmit(input: EventGuestInput): Promise<unknown>;
}) {
  const title = guest ? 'Modifier l’invité' : 'Ajouter un invité';
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="flex items-center justify-between gap-2 px-4 pt-2 pb-1">
          <DrawerTitle className="text-[22px] font-black">{title}</DrawerTitle>
          <DrawerClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 rounded-full"
              aria-label="Fermer"
            >
              <X aria-hidden />
            </Button>
          </DrawerClose>
        </div>
        <DrawerDescription className="sr-only">
          {guest
            ? `Les informations de ${guestFullName(guest)}.`
            : 'Prénom et nom suffisent ; le reste est facultatif.'}
        </DrawerDescription>
        {/* `data-vaul-no-drag` : on fait défiler le formulaire sans tirer le panneau vers le bas. */}
        <div
          data-vaul-no-drag
          className="flex-1 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          {open && (
            <GuestForm
              key={guest?.id ?? 'add'}
              guest={guest}
              guests={guests}
              groups={groups}
              submitLabel={guest ? 'Enregistrer' : 'Ajouter l’invité'}
              onSubmit={onSubmit}
            />
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** « Trier et filtrer » : le groupe et l'ordre de la liste (les réponses sont en pastilles sous la recherche). */
export function GuestFiltersSheet({
  open,
  onOpenChange,
  groups,
  group,
  onGroupChange,
  sort,
  onSortChange,
  footer,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  groups: readonly string[];
  group: string;
  onGroupChange(group: string): void;
  sort: GuestSort;
  onSortChange(sort: GuestSort): void;
  footer?: ReactNode;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-auto">
        <div className="flex flex-col gap-4 px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DrawerTitle className="text-[22px] font-black">Trier et filtrer</DrawerTitle>
          <DrawerDescription className="sr-only">
            Le groupe des invités affichés et l’ordre de la liste.
          </DrawerDescription>
          <label className="flex flex-col gap-1.5 text-sm font-extrabold">
            Trier par
            <NativeSelect
              value={sort}
              onChange={(e) => onSortChange(e.target.value as GuestSort)}
              className="h-12 rounded-xl text-base"
            >
              {GUEST_SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </NativeSelect>
          </label>
          {groups.length > 0 && (
            <label className="flex flex-col gap-1.5 text-sm font-extrabold">
              Groupe
              <NativeSelect
                value={group}
                onChange={(e) => onGroupChange(e.target.value)}
                className="h-12 rounded-xl text-base"
              >
                <option value="">Tous les groupes</option>
                {groups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </NativeSelect>
            </label>
          )}
          {footer}
          <DrawerClose asChild>
            <Button className="h-12 rounded-full font-bold">Voir la liste</Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** « Importer des invités » : un fichier CSV (la fenêtre d'import) ou le modèle à remplir. */
export function GuestImportSheet({
  open,
  onOpenChange,
  onChooseFile,
  onDownloadTemplate,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onChooseFile(): void;
  onDownloadTemplate(): void;
}) {
  const choice = (
    icon: ReactNode,
    title: string,
    hint: string,
    onClick: () => void,
    tone: string,
  ) => (
    <button type="button" onClick={onClick} className={cn(ROW, 'py-2')}>
      <span
        className={cn('flex size-12 shrink-0 items-center justify-center rounded-[14px]', tone)}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block">{title}</span>
        <span className="block text-sm font-normal text-muted-foreground">{hint}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-primary" aria-hidden />
    </button>
  );
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-auto">
        <div className="flex flex-col gap-2 px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DrawerTitle className="text-[22px] font-black">Importer des invités</DrawerTitle>
          <DrawerDescription className="sr-only">
            Depuis un fichier CSV, ou en remplissant notre modèle.
          </DrawerDescription>
          <div className="flex flex-col divide-y">
            {choice(
              <FileSpreadsheet className="size-5" aria-hidden />,
              'Un fichier CSV',
              'Excel, Google Sheets, export de contacts',
              onChooseFile,
              'bg-muted text-primary',
            )}
            {choice(
              <Download className="size-5" aria-hidden />,
              'Télécharger le modèle CSV',
              'À remplir puis à importer',
              onDownloadTemplate,
              'bg-secondary text-[#5a2410]',
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
