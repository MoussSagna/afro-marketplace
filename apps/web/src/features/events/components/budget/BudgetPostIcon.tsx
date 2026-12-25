import type { BudgetPost, Category } from '@afro/common';
import { Ellipsis, Tag } from 'lucide-react';
import { createElement } from 'react';
import { groupIcon } from '@/features/search/lib/searchDraft';
import { cn } from '@/lib/utils';

/** L'icône d'un poste : celle de sa famille, une étiquette pour un poste du client, « … » pour « Autre ». */
export function BudgetPostIcon({
  post,
  categories,
  className,
}: {
  post: Pick<BudgetPost, 'kind' | 'groupId'>;
  categories: readonly Category[];
  className?: string;
}) {
  const group = categories.find((c) => c.id === post.groupId);
  const icon = group ? groupIcon(group.slug) : post.kind === 'other' ? Ellipsis : Tag;
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary',
        className,
      )}
    >
      {createElement(icon, { className: 'size-5' })}
    </span>
  );
}
