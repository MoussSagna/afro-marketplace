import {
  budgetPostName,
  formatPrice,
  type Category,
  type EventFinancesSummary,
} from '@afro/common';
import { TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { overPostsLabel } from '../../lib/budgetDisplay';
import { OPENED_FROM_PAGE, budgetStepHref } from '../../lib/eventDisplay';

/** L'engagé dépasse le budget total : de combien, quels postes, et le moyen d'augmenter le budget. */
export function OverBudgetAlert({
  summary,
  eventId,
  categories,
}: {
  summary: EventFinancesSummary;
  eventId: string;
  categories: Category[];
}) {
  if (summary.remaining === null || summary.remaining >= 0) return null;
  const names = summary.posts.filter((p) => p.over).map((p) => budgetPostName(p, categories));
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3.5 rounded-[18px] bg-red-50 px-[18px] py-4 text-destructive"
    >
      <div className="flex flex-1 basis-72 gap-3">
        <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div>
          <p className="font-extrabold">
            Tu dépasses ton budget de {formatPrice(-summary.remaining)}.
          </p>
          {names.length > 0 && <p className="text-[15px]">{overPostsLabel(names)}</p>}
        </div>
      </div>
      <Button
        asChild
        variant="outline"
        className="h-11 rounded-full px-5 font-bold text-foreground max-md:w-full"
      >
        <Link to={budgetStepHref(eventId)} state={OPENED_FROM_PAGE}>
          Augmenter mon budget
        </Link>
      </Button>
    </div>
  );
}
