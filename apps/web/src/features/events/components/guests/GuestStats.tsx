import type { EventGuestStatus, EventGuestSummary } from '@afro/common';
import { CircleCheck, CircleX, Clock3, Users, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { plural } from '../../lib/eventDisplay';

type Filter = EventGuestStatus | 'all';

const TILES: {
  id: Filter;
  label: string;
  /** Le texte court des cases du téléphone (4 sur une ligne). */
  short?: string;
  icon: LucideIcon;
  iconClass: string;
}[] = [
  {
    id: 'all',
    label: 'Invités enregistrés',
    short: 'Invités',
    icon: Users,
    iconClass: 'bg-muted text-primary',
  },
  {
    id: 'confirmed',
    label: 'Confirmés',
    icon: CircleCheck,
    iconClass: 'bg-success-muted text-success',
  },
  { id: 'pending', label: 'En attente', icon: Clock3, iconClass: 'bg-warning-muted text-warning' },
  {
    id: 'declined',
    label: 'Déclinés',
    icon: CircleX,
    iconClass: 'bg-secondary text-muted-foreground',
  },
];

/**
 * Les indicateurs de l'onglet « Invités ». Trois nombres à ne pas confondre :
 * - les invités enregistrés (une ligne chacun), par réponse ;
 * - les personnes attendues : celles des invités confirmés (accompagnants et enfants compris) ;
 * - les invités prévus à la création de l'événement (`guestCount`), qui ne bougent pas.
 * Chaque carte filtre la liste (même effet que les filtres de la barre d'outils). Sur téléphone, les quatre
 * cases tiennent sur une ligne : le nombre et un texte court.
 */
export function GuestStats({
  summary,
  planned,
  active,
  onSelect,
}: {
  summary: EventGuestSummary;
  planned: number;
  active: Filter;
  onSelect(filter: Filter): void;
}) {
  const count = (id: Filter) => (id === 'all' ? summary.guests.total : summary.guests[id]);
  const people = (id: Filter) => (id === 'all' ? summary.people.total : summary.people[id]);
  const percent = (value: number) => `${Math.min(100, (value / planned) * 100)}%`;
  const possible = summary.people.pending;

  return (
    <section aria-label="Indicateurs des invités" className="flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-2 md:grid-cols-2 md:gap-3 xl:grid-cols-4">
        {TILES.map(({ id, label, short, icon: Icon, iconClass }) => (
          <button
            key={id}
            type="button"
            aria-pressed={active === id}
            onClick={() => onSelect(active === id && id !== 'all' ? 'all' : id)}
            className={cn(
              'flex items-center gap-3.5 rounded-[20px] border-[1.5px] border-transparent bg-card p-4 text-left shadow-card transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:justify-center max-md:rounded-[16px] max-md:px-1 max-md:py-3 max-md:text-center',
              active === id && 'border-[#5a2410]',
            )}
          >
            <span
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-[14px] max-md:hidden',
                iconClass,
              )}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[26px] leading-none font-black tabular-nums max-md:text-[24px]">
                {count(id)}
              </span>
              <span className="mt-1 block text-sm font-bold max-md:hidden">{label}</span>
              <span className="mt-1 block text-[12.5px] font-bold md:hidden">{short ?? label}</span>
              <span className="block text-[12.5px] text-muted-foreground max-md:hidden">
                {id === 'all'
                  ? `${plural(people(id), 'personne')} au total`
                  : plural(people(id), 'personne')}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-[20px] bg-card px-5 py-4 shadow-card md:flex-row md:items-center md:gap-6">
        <p className="shrink-0 text-[15px]" data-testid="expected-people">
          <b className="text-[22px] font-black tabular-nums">{summary.expected}</b>{' '}
          {summary.expected > 1 ? 'personnes attendues' : 'personne attendue'}
          <span className="block text-[13.5px] text-muted-foreground">
            confirmées
            {summary.expectedChildren > 0 && `, dont ${plural(summary.expectedChildren, 'enfant')}`}
          </span>
        </p>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div
            role="img"
            aria-label={`${summary.expected} personnes confirmées et ${possible} possibles, sur ${planned} invités prévus`}
            className="flex h-2.5 overflow-hidden rounded-full bg-muted"
          >
            <span className="h-full bg-success" style={{ width: percent(summary.expected) }} />
            <span
              className="h-full bg-[repeating-linear-gradient(135deg,#e7a64a_0_5px,#f0c477_5px_10px)]"
              style={{ width: percent(possible) }}
            />
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
            {possible > 0 && <span>+{possible} si les réponses en attente sont oui</span>}
            <span>
              <b className="text-foreground">{planned}</b> invités prévus à la création
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
