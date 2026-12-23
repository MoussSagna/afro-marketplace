import { describe, expect, it } from 'vitest';
import { filterFromParam } from './eventFilterParam';

describe('filterFromParam', () => {
  it('lit ?filtre= ; inconnu ou absent : « Tous »', () => {
    expect(filterFromParam('a-venir')).toBe('a-venir');
    expect(filterFromParam('en-cours')).toBe('en-cours');
    expect(filterFromParam('passes')).toBe('passes');
    expect(filterFromParam(null)).toBe('tous');
    expect(filterFromParam('n-importe-quoi')).toBe('tous');
  });
});
