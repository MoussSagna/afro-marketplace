import { describe, expect, it } from 'vitest';
import { distanceKm, travelsTo } from './distance';

const PARIS = { lat: 48.8566, lng: 2.3522 };
const BOBIGNY = { lat: 48.9077, lng: 2.4397 };
const LYON = { lat: 45.764, lng: 4.8357 };

describe('distances', () => {
  it('à vol d’oiseau, en km', () => {
    expect(distanceKm(PARIS, PARIS)).toBe(0);
    expect(distanceKm(PARIS, BOBIGNY)).toBeCloseTo(8.4, 0);
    expect(distanceKm(PARIS, LYON)).toBeGreaterThan(390);
    expect(distanceKm(PARIS, LYON)).toBeLessThan(395);
  });

  it('le rayon de déplacement du prestataire couvre-t-il le lieu ?', () => {
    expect(travelsTo({ location: BOBIGNY, travelRadiusKm: 30 }, PARIS)).toBe(true);
    expect(travelsTo({ location: BOBIGNY, travelRadiusKm: 5 }, PARIS)).toBe(false);
    expect(travelsTo({ location: BOBIGNY, travelRadiusKm: 0 }, BOBIGNY)).toBe(true);
    // Sans coordonnées, on ne peut pas savoir : non.
    expect(travelsTo({ travelRadiusKm: 1000 }, PARIS)).toBe(false);
  });
});
