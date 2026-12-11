import { describe, expect, it } from 'vitest';
import {
  BUDGET_RANGE_MAX,
  budgetFromHandles,
  budgetHandles,
  countPricesByBar,
  isBarInRange,
  priceHistogramBar,
  snapBudget,
} from './budgetRange';

describe('curseur de budget', () => {
  it('arrondit au pas de 50 € et reste entre 0 et 5 000 €', () => {
    expect(snapBudget(12_400)).toBe(10_000);
    expect(snapBudget(12_600)).toBe(15_000);
    expect(snapBudget(-300)).toBe(0);
    expect(snapBudget(900_000)).toBe(BUDGET_RANGE_MAX);
  });

  it('les bouts du curseur veulent dire « pas de limite »', () => {
    expect(budgetHandles()).toEqual([0, BUDGET_RANGE_MAX]);
    expect(budgetHandles(50_000, 200_000)).toEqual([50_000, 200_000]);
    expect(budgetFromHandles(0, BUDGET_RANGE_MAX)).toEqual({
      budgetMin: undefined,
      budgetMax: undefined,
    });
    expect(budgetFromHandles(50_000, 200_000)).toEqual({ budgetMin: 50_000, budgetMax: 200_000 });
  });
});

describe('histogramme des prix', () => {
  it('range chaque prix dans une tranche de 250 €, la dernière prend tout ce qui dépasse', () => {
    expect(priceHistogramBar(0)).toBe(0);
    expect(priceHistogramBar(24_999)).toBe(0);
    expect(priceHistogramBar(25_000)).toBe(1);
    expect(priceHistogramBar(2_000_000)).toBe(19);
    const counts = countPricesByBar([10_000, 20_000, 30_000, 9_000_000]);
    expect(counts).toHaveLength(20);
    expect(counts[0]).toBe(2);
    expect(counts[1]).toBe(1);
    expect(counts[19]).toBe(1);
  });

  it('colore les barres dont le milieu est dans la fourchette', () => {
    // Barre 2 : 500 € à 750 €, milieu 625 €.
    expect(isBarInRange(2, 50_000, 70_000)).toBe(true);
    expect(isBarInRange(2, 65_000, 100_000)).toBe(false);
    // Poignée de droite tout à droite : « 5 000 € et + », la dernière barre est comprise.
    expect(isBarInRange(19, 0, BUDGET_RANGE_MAX)).toBe(true);
  });
});
