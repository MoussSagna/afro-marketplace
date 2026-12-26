import {
  groupOfCategory,
  sortNeeds,
  type Category,
  type EventNeedSummary,
  type PlannedEvent,
} from '@afro/common';
import { CircleCheck, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { groupIcon } from '@/features/search/lib/searchDraft';
import { cn } from '@/lib/utils';
import { OPENED_FROM_PAGE, todayInParis } from '../../lib/eventDisplay';
import {
  isOpenToday,
  needDeadlineLabel,
  needUrl,
  proposalCountLabel,
  publishNeedUrl,
} from '../../lib/needDisplay';

/** « Mes besoins publiés » (« Mon événement ») : chaque besoin, sa date limite et ses propositions. */
export function EventNeedsSection({
  event,
  needs,
  categories,
  canPublish,
}: {
  event: PlannedEvent;
  needs: readonly EventNeedSummary[];
  categories: readonly Category[];
  /** Faux pour un événement passé : plus de bouton « Publier un besoin ». */
  canPublish: boolean;
}) {
  if (needs.length === 0) return null;
  return (
    <section
      aria-labelledby="needs-title"
      className="flex min-w-0 flex-col gap-1 rounded-[20px] bg-card px-4 pt-3 pb-1 shadow-card sm:px-5"
    >
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 id="needs-title" className="font-sans text-lg font-extrabold">
          Mes besoins publiés{' '}
          <span className="font-semibold text-muted-foreground">({needs.length})</span>
        </h2>
        {canPublish && (
          <Button asChild variant="outline" className="hidden h-11 rounded-full px-4 md:flex">
            <Link to={publishNeedUrl(event.id)} state={OPENED_FROM_PAGE}>
              <Plus aria-hidden />
              Publier un besoin
            </Link>
          </Button>
        )}
      </div>
      <ul className="divide-y">
        {sortNeeds(needs, event, todayInParis()).map((need) => {
          const Icon = groupIcon(groupOfCategory(need.categoryId, categories)?.slug ?? '');
          const open = isOpenToday(need, event);
          return (
            <li
              key={need.id}
              className={cn(
                'flex flex-wrap items-center gap-3 py-3.5',
                !open && need.status !== 'filled' && 'opacity-80',
              )}
            >
              <span
                aria-hidden
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
              >
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1 basis-40">
                <h3 className="font-sans text-base leading-snug font-bold [overflow-wrap:anywhere]">
                  {need.title}
                </h3>
                {need.status === 'filled' ? (
                  <p className="flex items-center gap-1.5 text-sm font-bold text-success">
                    <CircleCheck className="size-4 shrink-0" aria-hidden />
                    {needDeadlineLabel(need, event)}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">{needDeadlineLabel(need, event)}</p>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 max-sm:w-full">
                <span
                  className={cn(
                    'rounded-full px-3 py-1 text-[13px] font-extrabold',
                    need.proposalCount > 0 && need.status !== 'filled'
                      ? 'bg-cta text-cta-foreground'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {proposalCountLabel(need, event)}
                </span>
                <Button asChild variant="outline" className="h-11 rounded-full px-5 font-bold">
                  <Link to={needUrl(event.id, need.id)} aria-label={`Voir : ${need.title}`}>
                    Voir
                  </Link>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
