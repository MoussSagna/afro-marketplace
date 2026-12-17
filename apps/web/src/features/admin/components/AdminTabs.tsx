import { cn } from '@/lib/utils';

/**
 * Les onglets d'une liste du back-office (« Prestataires », « Utilisateurs »), chacun avec son nombre :
 * une rangée de pastilles qui défile sur téléphone, un bloc posé dès 640 px.
 */
export function AdminTabs<T extends string>({
  label,
  tabs,
  value,
  counts,
  onChange,
}: {
  label: string;
  tabs: readonly { value: T; label: string }[];
  value: T;
  counts?: Partial<Record<T, number>>;
  onChange(next: T): void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:w-fit sm:gap-1 sm:rounded-xl sm:border sm:bg-card sm:p-1 sm:shadow-card"
    >
      {tabs.map((t) => {
        const active = t.value === value;
        const count = counts?.[t.value];
        return (
          <button
            key={t.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t.value)}
            className={cn(
              'flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:rounded-lg sm:border-0',
              active
                ? 'border-foreground bg-foreground font-bold text-background sm:bg-title-accent/12 sm:text-primary'
                : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {t.label}
            {count !== undefined && (
              <span
                className={cn(
                  'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold',
                  active ? 'bg-accent text-accent-foreground' : 'bg-muted text-foreground',
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
