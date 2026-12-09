import { describe, expect, it } from 'vitest';
import { applyDraft, draftChanges, draftFrom, PANEL_DRAFT_KEYS } from './filterDraft';

const KEYS = [...PANEL_DRAFT_KEYS, 'guests'] as const;

describe('brouillon du panneau des filtres', () => {
  it('copie seulement les filtres du panneau', () => {
    expect(
      draftFrom({ q: 'dj', category: 'dj', guests: 80, minRating: 4, page: 3 }, PANEL_DRAFT_KEYS),
    ).toEqual({ category: 'dj', minRating: 4 });
    expect(draftFrom({ q: 'dj', guests: 80 }, KEYS)).toEqual({ guests: 80 });
  });

  it('appliquer : chaque filtre du panneau, présent ou retiré', () => {
    const changes = draftChanges({ city: 'Paris', budgetMin: 50_000 }, PANEL_DRAFT_KEYS);
    expect(changes).toMatchObject({ city: 'Paris', budgetMin: 50_000 });
    // Un filtre retiré dans le panneau est remis à undefined (il disparaîtra de l'adresse).
    expect(Object.keys(changes).sort()).toEqual([...PANEL_DRAFT_KEYS].sort());
    expect(changes.minRating).toBeUndefined();
  });

  it('effacer (brouillon vide) retire tous les filtres du panneau, pas le texte cherché', () => {
    const filters = { q: 'mariage', city: 'Paris', minRating: 4, sort: 'rating' as const };
    expect(applyDraft(filters, {}, PANEL_DRAFT_KEYS)).toEqual({
      q: 'mariage',
      ...Object.fromEntries(PANEL_DRAFT_KEYS.map((key) => [key, undefined])),
      page: undefined,
    });
  });

  it('fermer sans appliquer : les filtres en cours ne bougent pas', () => {
    const filters = { city: 'Paris' };
    const draft = draftFrom(filters, PANEL_DRAFT_KEYS);
    draft.city = 'Créteil';
    expect(filters).toEqual({ city: 'Paris' });
    expect(applyDraft(filters, draft, PANEL_DRAFT_KEYS).city).toBe('Créteil');
  });
});
