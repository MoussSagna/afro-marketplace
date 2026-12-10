import { formatPrice, ringGeometry } from '@afro/common';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { formatPercent } from '../lib/eventDisplay';

/**
 * La jauge du budget : un anneau SVG fait main (pas de librairie de graphiques, voir `produit.md`).
 * Elle ne calcule rien : `percent`, `overBudget`, `committed` et `total` viennent de
 * `computeEventBudget`, et le dessin (circonférence, offset) de `ringGeometry`, partagés avec l'app.
 *
 * - fond : cercle couleur `muted` ; progression : `primary`, ou `destructive` en cas de dépassement ;
 * - démarre en haut (rotation de −90°), bout arrondi ;
 * - se remplit à l'arrivée (0,8 s), sauf si l'appareil demande moins d'animations.
 */
export function BudgetRing({
  percent,
  overBudget,
  committed,
  total,
  size = 160,
  strokeWidth = 14,
  className,
}: {
  /** La part engagée (peut dépasser 100) ; `null` sans budget total. */
  percent: number | null;
  overBudget: boolean;
  /** Montants en centimes, pour la phrase lue par les lecteurs d'écran. */
  committed: number;
  total: number | null;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const { center, radius, circumference, dashOffset } = ringGeometry(percent, size, strokeWidth);
  const label =
    percent === null || total === null
      ? `Budget engagé : pas encore de budget total, ${formatPrice(committed)} engagé`
      : `Budget engagé : ${formatPercent(percent)}, ${formatPrice(committed)} sur ${formatPrice(total)}${overBudget ? ', budget dépassé' : ''}`;

  return (
    <div
      role="img"
      aria-label={label}
      data-tone={overBudget ? 'over' : 'normal'}
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-muted"
        />
        {percent !== null && (
          <motion.circle
            data-testid="budget-ring-progress"
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            transform={`rotate(-90 ${center} ${center})`}
            className={overBudget ? 'stroke-destructive' : 'stroke-primary'}
            // Sans animation : directement la bonne longueur (initial={false}).
            initial={reduceMotion ? false : { strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.8, ease: 'easeOut' }}
          />
        )}
      </svg>
      <div
        aria-hidden
        className="absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <span
          className={cn(
            'font-sans leading-none font-extrabold tabular-nums',
            size >= 140 ? 'text-[28px]' : 'text-[22px]',
            overBudget && 'text-destructive',
          )}
        >
          {percent === null ? '—' : formatPercent(percent)}
        </span>
        {percent !== null && <span className="mt-1 text-xs text-muted-foreground">engagé</span>}
      </div>
    </div>
  );
}
