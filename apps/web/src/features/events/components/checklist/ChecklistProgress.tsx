import type { EventChecklistSummary } from '@afro/common';
import { useIsPhone } from '@/hooks/useIsPhone';
import { urgencyLabel } from '../../lib/checklistDisplay';
import { plural } from '../../lib/eventDisplay';
import { ChecklistRing } from './ChecklistRing';

/** « 8 sur 22 faites » : l'anneau de progression et ce qui presse. */
export function ChecklistProgress({ summary }: { summary: EventChecklistSummary }) {
  const { done, total, percent } = summary;
  return (
    <section
      aria-label="Progression de la checklist"
      className="flex items-center gap-[18px] rounded-[20px] bg-card p-[18px] shadow-card md:gap-7 md:p-6"
    >
      <ChecklistRing percent={percent} size={useIsPhone() ? 104 : 136} />
      <div>
        <p className="text-2xl leading-tight font-black md:text-[34px]">
          {done.length} sur {plural(total, 'faite')}
        </p>
        <p className="mt-1 text-[15px] text-muted-foreground">{urgencyLabel(summary)}</p>
      </div>
    </section>
  );
}
