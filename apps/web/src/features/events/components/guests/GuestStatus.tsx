import {
  EVENT_GUEST_STATUS_LABELS,
  EVENT_GUEST_STATUS_ORDER,
  type EventGuestStatus,
} from '@afro/common';
import { Check, ChevronDown, CircleCheck } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { TONE_CLASSES } from '../../lib/eventDisplay';
import { GUEST_STATUS_DISPLAY } from '../../lib/guestList';

const pill =
  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold whitespace-nowrap';

/** La pastille « En attente », « Confirmé » ou « Décliné ». */
function GuestStatusBadge({ status, className }: { status: EventGuestStatus; className?: string }) {
  const { tone, icon: Icon } = GUEST_STATUS_DISPLAY[status];
  return (
    <span className={cn(pill, TONE_CLASSES[tone], className)}>
      <Icon className="size-3.5" strokeWidth={2.2} aria-hidden />
      {EVENT_GUEST_STATUS_LABELS[status]}
    </span>
  );
}

/**
 * La pastille cliquable : un menu pour changer la réponse en un geste (« Fatou a dit oui »), le cas
 * le plus fréquent une fois la liste saisie.
 */
export function GuestStatusMenu({
  status,
  guestName,
  onChange,
  disabled,
}: {
  status: EventGuestStatus;
  guestName: string;
  onChange(status: EventGuestStatus): void;
  disabled?: boolean;
}) {
  const { tone, icon: Icon } = GUEST_STATUS_DISPLAY[status];
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        disabled={disabled}
        aria-label={`Réponse de ${guestName} : ${EVENT_GUEST_STATUS_LABELS[status]}. Changer`}
        className={cn(
          pill,
          TONE_CLASSES[tone],
          'pr-2 outline-none hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring',
        )}
      >
        <Icon className="size-3.5" strokeWidth={2.2} aria-hidden />
        {EVENT_GUEST_STATUS_LABELS[status]}
        <ChevronDown className="size-3.5 opacity-70" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52 rounded-xl p-1.5">
        <DropdownMenuLabel className="text-xs font-extrabold text-muted-foreground uppercase">
          Réponse
        </DropdownMenuLabel>
        {EVENT_GUEST_STATUS_ORDER.map((option) => (
          <DropdownMenuItem
            key={option}
            className="min-h-11"
            onSelect={() => option !== status && onChange(option)}
          >
            <GuestStatusBadge status={option} className="h-7" />
            {option === status && <Check className="ml-auto text-primary" aria-label="Actuelle" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** « Changer la réponse » de la barre d'actions groupées : la même liste de réponses. */
export function GuestBulkStatusMenu({
  onChange,
  disabled,
  triggerClassName,
  label = 'Changer la réponse',
}: {
  onChange(status: EventGuestStatus): void;
  disabled?: boolean;
  triggerClassName?: string;
  /** Le texte du bouton (« Réponse » sur téléphone, plus court). */
  label?: string;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger disabled={disabled} className={triggerClassName}>
        <CircleCheck aria-hidden />
        {label}
        <ChevronDown className="opacity-70" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52 rounded-xl p-1.5">
        <DropdownMenuLabel className="text-xs font-extrabold text-muted-foreground uppercase">
          Réponse
        </DropdownMenuLabel>
        {EVENT_GUEST_STATUS_ORDER.map((option) => (
          <DropdownMenuItem key={option} className="min-h-11" onSelect={() => onChange(option)}>
            <GuestStatusBadge status={option} className="h-7" />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
