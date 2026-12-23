import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import type { QuoteRequestSummary } from '../types';
import {
  defaultRequestSort,
  groupProviderRequests,
  matchesRequestDate,
  matchesRequestSearch,
  pendingRequestFlag,
  providerRequestTab,
  requestBudgetLabel,
  sortRequests,
} from './providerRequests';

const now = new Date('2026-12-15T12:00:00Z');
const inHours = (h: number) => new Date(now.getTime() + h * 3_600_000).toISOString();

describe('demandes reçues : les onglets', () => {
  it('range chaque statut dans son onglet, et les réservations passées dans « Terminées »', () => {
    const tab = (status: QuoteRequestSummary['request']['status'], eventDate = '2027-01-10') =>
      providerRequestTab({ status, eventDate }, now);
    expect(tab('pending')).toBe('toHandle');
    expect(tab('quoted')).toBe('quoted');
    expect(tab('accepted')).toBe('accepted');
    expect(tab('accepted', '2026-12-15')).toBe('accepted');
    expect(tab('accepted', '2026-12-14')).toBe('done');
    expect(tab('declined')).toBe('closed');
    expect(tab('expired')).toBe('closed');
    expect(tab('cancelled')).toBe('closed');
  });

  it('range une liste par onglet, avec un tri par défaut pour chacun', () => {
    const item = (id: string, status: string, eventDate = '2027-01-10') =>
      ({ request: { id, status, eventDate } }) as unknown as QuoteRequestSummary;
    const groups = groupProviderRequests(
      [item('a', 'pending'), item('b', 'expired'), item('c', 'accepted', '2026-12-01')],
      now,
    );
    expect(groups.toHandle.map((s) => s.request.id)).toEqual(['a']);
    expect(groups.done.map((s) => s.request.id)).toEqual(['c']);
    expect(groups.closed.map((s) => s.request.id)).toEqual(['b']);
    expect(groups.quoted).toEqual([]);
    expect(defaultRequestSort('toHandle')).toBe('deadline');
    expect(defaultRequestSort('closed')).toBe('recent');
    expect(defaultRequestSort('quoted')).toBe('eventDate');
  });
});

describe('demandes reçues : la pastille d’une demande à traiter', () => {
  const pending = (expiresIn: number, receivedHoursAgo: number) =>
    pendingRequestFlag(
      { status: 'pending', expiresAt: inHours(expiresIn), createdAt: inHours(-receivedHoursAgo) },
      now,
    );

  it('annonce l’expiration à moins de 48 h, en jours ou en heures', () => {
    expect(pending(47, 100)).toEqual({
      kind: 'expiring',
      label: 'Expire dans 1 j',
      unit: 'day',
      count: 1,
    });
    expect(pending(5, 100)).toEqual({
      kind: 'expiring',
      label: 'Expire dans 5 h',
      unit: 'hour',
      count: 5,
    });
  });

  it('signale une demande reçue il y a moins de 48 h, sinon rien', () => {
    expect(pending(150, 3)).toEqual({ kind: 'new', label: 'Nouvelle' });
    expect(pending(100, 60)).toBeNull();
    expect(
      pendingRequestFlag({ status: 'quoted', expiresAt: inHours(5), createdAt: inHours(-1) }, now),
    ).toBeNull();
  });
});

describe('demandes reçues : budget, recherche, date, tri', () => {
  it('écrit le budget', () => {
    expect(requestBudgetLabel({ budgetMin: 300_000, budgetMax: 450_000 })).toBe(
      '3 000 € à 4 500 €',
    );
    expect(requestBudgetLabel({ budgetMax: 80_000 })).toBe('Jusqu’à 800 €');
    expect(requestBudgetLabel({})).toBe('Non précisé');
  });

  const summary = {
    request: { eventCity: 'Saint-Denis', eventType: 'wedding' },
    client: { firstName: 'Aïssatou', lastNameInitial: 'N.' },
  } as unknown as QuoteRequestSummary;

  it('cherche dans le prénom, la ville et le type d’événement, sans accents', () => {
    expect(matchesRequestSearch(summary, '')).toBe(true);
    expect(matchesRequestSearch(summary, 'aissatou')).toBe(true);
    expect(matchesRequestSearch(summary, 'saint denis')).toBe(true);
    expect(matchesRequestSearch(summary, 'mariage')).toBe(true);
    expect(matchesRequestSearch(summary, 'anniversaire')).toBe(false);
    // Dans l'app en anglais, on cherche avec les mots affichés.
    expect(matchesRequestSearch(summary, 'wedding', en.eventTypes)).toBe(true);
    expect(matchesRequestSearch(summary, 'mariage', en.eventTypes)).toBe(false);
  });

  it('filtre par date de l’événement', () => {
    expect(matchesRequestDate({ eventDate: '2027-01-10' }, 'next30', now)).toBe(true);
    expect(matchesRequestDate({ eventDate: '2027-02-20' }, 'next30', now)).toBe(false);
    expect(matchesRequestDate({ eventDate: '2027-02-20' }, 'next90', now)).toBe(true);
    expect(matchesRequestDate({ eventDate: '2027-06-01' }, 'later', now)).toBe(true);
    expect(matchesRequestDate({ eventDate: '2026-12-01' }, 'next30', now)).toBe(false);
    expect(matchesRequestDate({ eventDate: '2026-12-01' }, 'all', now)).toBe(true);
  });

  it('trie par délai, par date de réception ou par date d’événement', () => {
    const items = [
      {
        id: 'a',
        request: { expiresAt: inHours(50), createdAt: inHours(-5), eventDate: '2027-03-01' },
      },
      {
        id: 'b',
        request: { expiresAt: inHours(10), createdAt: inHours(-90), eventDate: '2027-01-01' },
      },
      {
        id: 'c',
        request: { expiresAt: inHours(90), createdAt: inHours(-1), eventDate: '2027-02-01' },
      },
    ];
    const ids = (sort: Parameters<typeof sortRequests>[1]) =>
      sortRequests(items, sort).map((i) => i.id);
    expect(ids('deadline')).toEqual(['b', 'a', 'c']);
    expect(ids('recent')).toEqual(['c', 'a', 'b']);
    expect(ids('eventDate')).toEqual(['b', 'c', 'a']);
  });
});
