import { filtersFromParams } from '@afro/common';
import { describe, expect, it } from 'vitest';
import { EVENT_SEARCH_PARAM, eventSearchUrl, withEventContext } from './eventSearch';

const wedding = { id: 'evt-mariage-aissatou', city: 'Paris', date: '2027-02-23' };

describe('eventSearchUrl (recherche « pour un événement »)', () => {
  it('le contexte, la ville et la date de l’événement', () => {
    expect(eventSearchUrl(wedding)).toBe(
      '/recherche?evenement=evt-mariage-aissatou&ville=Paris&date=2027-02-23',
    );
  });

  it('avec une famille : ?categorie=', () => {
    expect(eventSearchUrl(wedding, 'traiteur-boissons')).toBe(
      '/recherche?evenement=evt-mariage-aissatou&categorie=traiteur-boissons&ville=Paris&date=2027-02-23',
    );
    expect(eventSearchUrl(wedding, '')).toBe(eventSearchUrl(wedding));
  });

  it('les filtres sont ceux que lit la recherche (filtersFromParams) ; evenement n’en est pas un', () => {
    const url = eventSearchUrl({ ...wedding, city: 'Saint-Denis' }, 'photo-video');
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get(EVENT_SEARCH_PARAM)).toBe('evt-mariage-aissatou');
    expect(filtersFromParams(params)).toMatchObject({
      category: 'photo-video',
      city: 'Saint-Denis',
      date: '2027-02-23',
    });
  });

  it('encode les caractères spéciaux', () => {
    expect(eventSearchUrl({ id: 'evt 1', city: 'L’Haÿ-les-Roses', date: '2027-02-23' })).toBe(
      '/recherche?evenement=evt+1&ville=L%E2%80%99Ha%C3%BF-les-Roses&date=2027-02-23',
    );
  });
});

describe('withEventContext', () => {
  it('ajoute ?evenement= à une adresse, seulement s’il y a un événement', () => {
    expect(withEventContext('/prestataires/glow-by-aminata', 'evt-1')).toBe(
      '/prestataires/glow-by-aminata?evenement=evt-1',
    );
    expect(withEventContext('/prestataires/glow-by-aminata', undefined)).toBe(
      '/prestataires/glow-by-aminata',
    );
  });
});
