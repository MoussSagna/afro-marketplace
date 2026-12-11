import { cn } from '@/lib/utils';
import type { ConversationFilter } from '../lib/conversationFilters';

/**
 * Les pastilles de filtre de la liste (Toutes, Non lus, Devis, Réservations, Archivées), qui défilent à
 * l'horizontale. Sur ordinateur (`compact`), un peu plus petites pour tenir dans la colonne de gauche.
 */
export function ConversationFilterPills({
  filters,
  filter,
  unread,
  onPick,
  compact = false,
  className,
}: {
  filters: readonly { id: ConversationFilter; label: string }[];
  filter: ConversationFilter;
  unread: number;
  onPick(id: ConversationFilter): void;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label="Filtrer les conversations"
      className={cn('flex gap-2 overflow-x-auto [scrollbar-width:none]', className)}
    >
      {filters.map(({ id, label }) => {
        const selected = id === filter;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls="messages-list"
            onClick={() => onPick(id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full font-extrabold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
              compact ? 'h-9 px-3 text-[13px]' : 'h-11 px-4 text-sm',
              selected
                ? 'bg-[#4a2412] text-background'
                : 'bg-muted text-foreground hover:bg-secondary',
            )}
          >
            {label}
            {id === 'non-lus' && unread > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] text-accent-foreground">
                {unread}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
