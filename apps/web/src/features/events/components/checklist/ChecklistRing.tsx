import { ringGeometry } from '@afro/common';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { formatPercent } from '../../lib/eventDisplay';

const STROKE = 14;

/** L'anneau de progression de la checklist, le pourcentage au centre. */
export function ChecklistRing({ percent, size }: { percent: number; size: number }) {
  const reduceMotion = useReducedMotion();
  const { center, radius, circumference, dashOffset } = ringGeometry(percent, size, STROKE);
  const circle = { cx: center, cy: center, r: radius, fill: 'none', strokeWidth: STROKE } as const;
  return (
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
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-black tabular-nums',
          size > 120 ? 'text-[30px]' : 'text-[22px]',
        )}
      >
        {formatPercent(percent)}
      </span>
    </div>
  );
}
