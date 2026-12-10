import type { EventSummary } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { describe, expect, it } from 'vitest';
import {
  cardBudget,
  eventListView,
  filterFromParam,
  matchesSearch,
  normalizeSearch,
  sortEvents,
} from './eventList';

const TODAY = '2027-03-10';

/** Un résumé d'événement : celui du seed, modifié. */
function summary(
  id: string,
  {
    date,
    name = id,
    city = 'Paris',
    total = null,
    committed = 0,
  }: { date: string; name?: string; city?: string; total?: number | null; committed?: number },
): EventSummary {
  const base = mockDb.data.events[0]!;
  return {
    event: { ...base, id, name, city, date },
    status: 'preparation',
    counts: { providers: 0, requested: 0, received: 0, retained: 0 },
    providerIds: [],
    budget: { total, committed },
  } as EventSummary;
}

const names = (events: EventSummary[]) => events.map((e) => e.event.id);

describe('filterFromParam', () => {
  it('lit ?filtre= ; inconnu ou absent : « Tous »', () => {
    expect(filterFromParam('a-venir')).toBe('a-venir');
    expect(filterFromParam('en-cours')).toBe('en-cours');
    expect(filterFromParam('passes')).toBe('passes');
    expect(filterFromParam(null)).toBe('tous');
    expect(filterFromParam('n-importe-quoi')).toBe('tous');
  });
});

describe('recherche', () => {
  it('sans accents ni majuscules, espaces autour ignorés', () => {
    expect(normalizeSearch('  Soirée À Évry ')).toBe('soiree a evry');
  });

  it('porte sur le nom et la ville', () => {
    const party = summary('a', { date: TODAY, name: 'Soirée entre amies', city: 'Saint-Ouen' });
    expect(matchesSearch(party, 'SOIREE')).toBe(true);
    expect(matchesSearch(party, 'ouen')).toBe(true);
    expect(matchesSearch(party, 'mariage')).toBe(false);
    expect(matchesSearch(party, '   ')).toBe(true);
  });
});

describe('sortEvents', () => {
  it('en cours, puis à venir (le plus proche d’abord), puis passés (le plus récent d’abord)', () => {
    const events = [
      summary('passe-loin', { date: '2026-01-01' }),
      summary('a-venir-loin', { date: '2027-12-01' }),
      summary('aujourdhui', { date: TODAY }),
      summary('passe-proche', { date: '2027-03-01' }),
      summary('a-venir-proche', { date: '2027-03-11' }),
    ];
    expect(names(sortEvents(events, TODAY))).toEqual([
      'aujourdhui',
      'a-venir-proche',
      'a-venir-loin',
      'passe-proche',
      'passe-loin',
    ]);
  });
});

describe('eventListView', () => {
  const events = [
    summary('mariage', { date: '2027-06-01', name: 'Mariage de Aïssatou' }),
    summary('bapteme', { date: '2027-04-01', name: 'Baptême', city: 'Créteil' }),
    summary('soiree', { date: TODAY, name: 'Soirée' }),
    summary('anniv', { date: '2027-01-01', name: 'Anniversaire', city: 'Évry' }),
  ];

  it('compte chaque filtre et garde l’ordre d’affichage', () => {
    const view = eventListView(events, { filter: 'tous', query: '', today: TODAY });
    expect(view.counts).toEqual({ tous: 4, 'a-venir': 2, 'en-cours': 1, passes: 1 });
    expect(names(view.events)).toEqual(['soiree', 'bapteme', 'mariage', 'anniv']);
  });

  it('filtre par période', () => {
    const view = (filter: 'a-venir' | 'en-cours' | 'passes') =>
      names(eventListView(events, { filter, query: '', today: TODAY }).events);
    expect(view('a-venir')).toEqual(['bapteme', 'mariage']);
    expect(view('en-cours')).toEqual(['soiree']);
    expect(view('passes')).toEqual(['anniv']);
  });

  it('les nombres des puces tiennent compte de la recherche', () => {
    const view = eventListView(events, { filter: 'a-venir', query: 'aissatou', today: TODAY });
    expect(view.counts).toEqual({ tous: 1, 'a-venir': 1, 'en-cours': 0, passes: 0 });
    expect(names(view.events)).toEqual(['mariage']);
    // Recherche sur la ville, accents ignorés.
    expect(
      names(eventListView(events, { filter: 'tous', query: 'evry', today: TODAY }).events),
    ).toEqual(['anniv']);
  });
});

describe('cardBudget', () => {
  it('barre orange en cours de route', () => {
    expect(
      cardBudget(summary('a', { date: '2027-06-01', total: 1_500_000, committed: 540_000 }), TODAY),
    ).toEqual({ kind: 'bar', total: 1_500_000, committed: 540_000, percent: 36, tone: 'progress' });
  });

  it('verte à 100 %, rouge « Dépassé » au-delà', () => {
    expect(
      cardBudget(summary('a', { date: TODAY, total: 100_000, committed: 100_000 }), TODAY),
    ).toMatchObject({ kind: 'bar', percent: 100, tone: 'full' });
    expect(
      cardBudget(summary('a', { date: TODAY, total: 100_000, committed: 120_000 }), TODAY),
    ).toMatchObject({ kind: 'bar', percent: 120, tone: 'over' });
  });

  it('sans budget : « Ajouter un budget »', () => {
    expect(cardBudget(summary('a', { date: '2027-06-01' }), TODAY)).toEqual({ kind: 'add' });
  });

  it('événement passé : pas de barre, « Budget final » s’il y a eu un engagement', () => {
    expect(
      cardBudget(summary('a', { date: '2027-01-01', total: 200_000, committed: 15_000 }), TODAY),
    ).toEqual({ kind: 'final', committed: 15_000 });
    expect(cardBudget(summary('a', { date: '2027-01-01', total: 200_000 }), TODAY)).toEqual({
      kind: 'none',
    });
    expect(cardBudget(summary('a', { date: '2027-01-01' }), TODAY)).toEqual({ kind: 'none' });
  });
});
