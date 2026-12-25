import { formatPrice, ringGeometry, type BudgetLevel } from '@afro/common';
import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/lib/utils';
import { formatPercent } from '../lib/eventDisplay';

/** Vert, orange dès 80 % du budget, rouge au-delà (`budgetLevel`). Le pourcentage est toujours écrit au centre. */
const LEVEL_STROKES: Record<BudgetLevel, string> = {
  ok: 'stroke-success',
  warning: 'stroke-title-accent',
  over: 'stroke-destructive',
};

/**
 * La jauge du budget : un anneau SVG fait main (pas de librairie de graphiques, voir `produit.md`).
 * Elle ne calcule rien : les montants, `percent` et `level` viennent de `@afro/common`, et le dessin
 * (circonférence, offset) de `ringGeometry`, partagés avec l'app.
 *
 * - fond : cercle couleur `muted` ; progression selon `level` ; devis reçus : hachurés, à la suite ;
 * - démarre en haut (rotation de −90°) ;
 * - se remplit à l'arrivée (0,8 s), sauf si l'appareil demande moins d'animations.
 */
export function BudgetRing({
  percent,
  level,
  committed,
  total,
  quoted = 0,
  size = 160,
  strokeWidth = 14,
  className,
}: {
  /** La part engagée (peut dépasser 100) ; `null` sans budget total. */
  percent: number | null;
  level: BudgetLevel;
  /** Montants en centimes, pour la phrase lue par les lecteurs d'écran. */
  committed: number;
  total: number | null;
  /** Les devis reçus, en centimes : dessinés en hachures, jamais comptés dans le pourcentage. */
  quoted?: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const maskId = useId();
  const reduceMotion = useReducedMotion();
  const { center, radius, circumference, dashOffset } = ringGeometry(percent, size, strokeWidth);
  // Le bout des devis reçus : un second arc, dessiné sous l'arc engagé.
  const quotedOffset =
    quoted > 0 && total
      ? ringGeometry(((committed + quoted) / total) * 100, size, strokeWidth)
      : null;
  const label =
    percent === null || total === null
      ? `Budget engagé : pas encore de budget total, ${formatPrice(committed)} engagé`
      : `Budget engagé : ${formatPercent(percent)}, ${formatPrice(committed)} sur ${formatPrice(total)}${level === 'over' ? ', budget dépassé' : ''}`;
  const circle = { cx: center, cy: center, r: radius, fill: 'none', strokeWidth } as const;
  const start = `rotate(-90 ${center} ${center})`;

  return (
    <div
      role="img"
      aria-label={quoted > 0 ? `${label}, ${formatPrice(quoted)} en devis reçus` : label}
      data-tone={level}
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle {...circle} className="stroke-muted" />
        {quotedOffset && (
          <>
            {/* Pas de rotation ici : le masque suit déjà celle du cercle qui l'utilise. */}
            <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={size} height={size}>
              <circle
                {...circle}
                stroke="white"
                strokeDasharray={circumference}
                strokeDashoffset={quotedOffset.dashOffset}
              />
            </mask>
            <circle
              {...circle}
              data-testid="budget-ring-quoted"
              strokeDasharray="3 4"
              transform={start}
              mask={`url(#${maskId})`}
              className="stroke-muted-foreground/60"
            />
          </>
        )}
        {percent !== null && (
          <motion.circle
            data-testid="budget-ring-progress"
            {...circle}
            strokeLinecap={quotedOffset ? 'butt' : 'round'}
            strokeDasharray={circumference}
            transform={start}
            className={LEVEL_STROKES[level]}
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
            level === 'over' && 'text-destructive',
          )}
        >
          {percent === null ? '—' : formatPercent(percent)}
        </span>
        {percent !== null && <span className="mt-1 text-xs text-muted-foreground">engagé</span>}
      </div>
    </div>
  );
}
