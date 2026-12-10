import type { PlannedEvent } from '@afro/common';
import { X } from 'lucide-react';
import { Link } from 'react-router';
import { EVENT_TYPE_ICONS, formatEventDay } from '../lib/eventDisplay';

/**
 * Le bandeau de la recherche « pour un événement » (`?evenement=`) : « Pour : Mariage de Aïssatou · date »,
 * « Retour à l'événement » et une croix pour quitter ce mode (elle retire `evenement` de l'adresse).
 * Téléphone : discret, sur deux lignes sous la barre compacte. Ordinateur : une ligne sous la pilule.
 */
export function EventSearchBanner({
  event,
  onLeave,
}: {
  event: Pick<PlannedEvent, 'id' | 'name' | 'date' | 'type'>;
  onLeave: () => void;
}) {
  const Icon = EVENT_TYPE_ICONS[event.type];
  return (
    <div
      role="region"
      aria-label="Recherche pour un événement"
      data-testid="event-search-banner"
      className="flex items-center gap-3 rounded-2xl bg-secondary px-3.5 py-2.5 text-foreground ring-1 ring-border/70 sm:px-4 sm:py-3"
    >
      <span
        aria-hidden
        className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary sm:flex"
      >
        <Icon className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-4">
        <p className="truncate text-sm sm:text-[15px]">
          <span className="text-muted-foreground">Pour : </span>
          <b>{event.name}</b>
          <span className="text-muted-foreground"> · {formatEventDay(event.date)}</span>
        </p>
        <Link
          to={`/evenements/${event.id}`}
          className="w-fit shrink-0 text-[13px] font-bold text-primary hover:underline sm:ml-auto sm:text-sm"
        >
          Retour à l’événement
        </Link>
      </div>
      <button
        type="button"
        onClick={onLeave}
        aria-label="Quitter le mode événement"
        title="Quitter le mode événement"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <X className="size-[18px]" aria-hidden />
      </button>
    </div>
  );
}
