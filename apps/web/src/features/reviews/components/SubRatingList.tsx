import type { Review } from '@afro/common';

const SUB_RATINGS = [
  { key: 'quality', label: 'Qualité' },
  { key: 'punctuality', label: 'Ponctualité' },
  { key: 'value', label: 'Rapport qualité-prix' },
] as const;

/** Les trois sous-notes d'un avis (« Qualité : 5/5 »), sur une ligne. */
export function SubRatingList({ subRatings }: { subRatings: NonNullable<Review['subRatings']> }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {SUB_RATINGS.map(({ key, label }) => (
        <li key={key}>
          {label} : <span className="font-medium text-foreground">{subRatings[key]}/5</span>
        </li>
      ))}
    </ul>
  );
}
