/*
 * Le curseur de budget à deux poignées (site et app), et son petit histogramme des prix.
 * Tout est en CENTIMES, comme le reste du projet.
 *
 *   0 €  ───●━━━━━━━━━━●───  5 000 € et +
 *          min        max
 *
 * - poignée de gauche tout à gauche (0 €)    → pas de minimum (`budgetMin` absent) ;
 * - poignée de droite tout à droite (5 000 €) → pas de maximum (`budgetMax` absent), d'où « et + ».
 */

/** Le bout droit du curseur : 5 000 €. */
export const BUDGET_RANGE_MAX = 500_000;
/** Le pas du curseur : 50 €. */
export const BUDGET_RANGE_STEP = 5_000;
/** Le nombre de barres de l'histogramme : 20 barres de 250 €. */
export const PRICE_HISTOGRAM_BARS = 20;
/** La largeur d'une barre (250 €). La dernière compte aussi tout ce qui dépasse 5 000 €. */
export const PRICE_HISTOGRAM_BAR_WIDTH = BUDGET_RANGE_MAX / PRICE_HISTOGRAM_BARS;

/** Arrondit au pas de 50 € et garde entre 0 et 5 000 €. */
export function snapBudget(amount: number): number {
  const snapped = Math.round(amount / BUDGET_RANGE_STEP) * BUDGET_RANGE_STEP;
  return Math.min(BUDGET_RANGE_MAX, Math.max(0, snapped));
}

/** La barre de l'histogramme d'un prix « à partir de » (0 à 19). */
export function priceHistogramBar(price: number): number {
  return Math.min(
    PRICE_HISTOGRAM_BARS - 1,
    Math.max(0, Math.floor(price / PRICE_HISTOGRAM_BAR_WIDTH)),
  );
}

/** Compte les prix de chaque barre. Le faux serveur s'en sert ; la fonction SQL fait pareil. */
export function countPricesByBar(prices: readonly number[]): number[] {
  const counts = Array.from({ length: PRICE_HISTOGRAM_BARS }, () => 0);
  for (const price of prices) counts[priceHistogramBar(price)]! += 1;
  return counts;
}

/**
 * Les deux poignées du curseur, à partir des filtres : min absent = 0 €, max absent = 5 000 €.
 * Un budget plus grand que 5 000 € (adresse écrite à la main) se met tout à droite.
 */
export function budgetHandles(budgetMin?: number, budgetMax?: number): [number, number] {
  return [
    budgetMin === undefined ? 0 : snapBudget(budgetMin),
    budgetMax === undefined ? BUDGET_RANGE_MAX : snapBudget(budgetMax),
  ];
}

/** L'inverse : les filtres à partir des deux poignées (bouts du curseur = pas de limite). */
export function budgetFromHandles(
  min: number,
  max: number,
): {
  budgetMin: number | undefined;
  budgetMax: number | undefined;
} {
  return {
    budgetMin: min <= 0 ? undefined : min,
    budgetMax: max >= BUDGET_RANGE_MAX ? undefined : max,
  };
}

/** Une barre est colorée quand son milieu est dans la fourchette choisie. */
export function isBarInRange(index: number, min: number, max: number): boolean {
  const middle = (index + 0.5) * PRICE_HISTOGRAM_BAR_WIDTH;
  return middle >= min && (max >= BUDGET_RANGE_MAX || middle <= max);
}
