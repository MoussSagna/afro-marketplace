import { ringGeometry, type EventChecklistSummary } from '@afro/common';
import { motion, useReducedMotion } from 'motion/react';
import { useIsPhone } from '@/hooks/useIsPhone';
import { urgencyLabel } from '../../lib/checklistDisplay';
import { formatPercent, plural } from '../../lib/eventDisplay';

/** « 8 sur 22 faites » : l'anneau de progression et ce qui presse. */
export function ChecklistProgress({ summary }: { summary: EventChecklistSummary }) {
  const { done, total, percent } = summary;
  const size = useIsPhone() ? 104 : 136;
  const strokeWidth = 14;
  const reduceMotion = useReducedMotion();
  const { center, radius, circumference, dashOffset } = ringGeometry(percent, size, strokeWidth);
  const circle = { cx: center, cy: center, r: radius, fill: 'none', strokeWidth } as const;
  return (
    <section
      aria-label="Progression de la checklist"
      className="flex items-center gap-[18px] rounded-[20px] bg-card p-[18px] shadow-card md:gap-7 md:p-6"
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
          <circle {...circle} className="stroke-muted" />
          <motion.circle
            {...circle}
            strokeDasharray={circumference}
            transform={`rotate(-90 ${center} ${center})`}
            className="stroke-success"
            initial={reduceMotion ? false : { strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.8, ease: 'easeOut' }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[23px] font-black tabular-nums md:text-[30px]">
          {formatPercent(percent)}
        </span>
      </div>
      <div>
        <p className="text-2xl leading-tight font-black md:text-[34px]">
          {done.length} sur {plural(total, 'faite')}
        </p>
        <p className="mt-1 text-[15px] text-muted-foreground">{urgencyLabel(summary)}</p>
      </div>
    </section>
  );
}
