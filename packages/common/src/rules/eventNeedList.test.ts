import { describe, expect, it } from 'vitest';
import type { Category, EventNeedSummary, ReceivedProposal } from '../types';
import {
  groupOfCategory,
  groupsWithoutOpenNeed,
  needState,
  sortNeeds,
  sortProposals,
} from './eventNeedList';

const TODAY = '2027-01-10';
const event = { date: '2027-03-01' };
const need = (over: Partial<EventNeedSummary>) =>
  ({
    id: 'a',
    categoryId: 'dj',
    status: 'open',
    closesOn: '2027-01-20',
    createdAt: '2027-01-01T10:00:00.000Z',
    ...over,
  }) as EventNeedSummary;
const music = { id: 'music', slug: 'musique-animation', name: 'Musique' } as Category;
const beauty = { id: 'beauty', slug: 'beaute-soins', name: 'Beauté' } as Category;
const dj = { id: 'dj', slug: 'dj', name: 'DJ', parentId: 'music' } as Category;
const categories = [music, beauty, dj];

describe('liste des besoins publiés', () => {
  it('état : ouvert jusqu’à la date limite comprise, puis dépassé ; fermé et pourvu restent', () => {
    expect(needState(need({ closesOn: TODAY }), event, TODAY)).toBe('open');
    expect(needState(need({ closesOn: '2027-01-09' }), event, TODAY)).toBe('expired');
    expect(needState(need({}), { date: '2027-01-09' }, TODAY)).toBe('expired');
    expect(needState(need({ status: 'closed' }), event, TODAY)).toBe('closed');
    expect(needState(need({ status: 'filled' }), event, TODAY)).toBe('filled');
  });

  it('tri : les ouverts d’abord, puis les plus récents', () => {
    const needs = [
      need({ id: 'closed', status: 'closed', createdAt: '2027-01-09T10:00:00.000Z' }),
      need({ id: 'old' }),
      need({ id: 'new', createdAt: '2027-01-05T10:00:00.000Z' }),
    ];
    expect(sortNeeds(needs, event, TODAY).map((n) => n.id)).toEqual(['new', 'old', 'closed']);
  });

  it('une famille dont un besoin est ouvert n’est plus « à trouver »', () => {
    expect(groupOfCategory('dj', categories)).toBe(music);
    expect(groupOfCategory('music', categories)).toBe(music);
    expect(groupOfCategory('inconnue', categories)).toBeUndefined();
    const groups = (status: EventNeedSummary['status']) =>
      groupsWithoutOpenNeed([music, beauty], [need({ status })], event, categories, TODAY);
    expect(groups('open')).toEqual([beauty]);
    expect(groups('closed')).toEqual([music, beauty]);
  });
});

it('propositions : les plus récentes, par prix (sans prix à la fin) ou par note', () => {
  const received = (id: string, day: string, ratingAverage: number, priceFrom?: number) =>
    ({
      proposal: { id, sentAt: `2027-01-${day}T10:00:00.000Z`, priceFrom },
      provider: { ratingAverage },
    }) as ReceivedProposal;
  const list = [
    received('sans-prix', '03', 4),
    received('cher', '02', 5, 50_000),
    received('doux', '01', 3, 20_000),
  ];
  const ids = (sort: Parameters<typeof sortProposals>[1]) =>
    sortProposals(list, sort).map((r) => r.proposal.id);
  expect(ids('recent')).toEqual(['sans-prix', 'cher', 'doux']);
  expect(ids('price')).toEqual(['doux', 'cher', 'sans-prix']);
  expect(ids('rating')).toEqual(['cher', 'sans-prix', 'doux']);
});
