import { describe, expect, it } from 'vitest';
import type { EventProposal, Opportunity } from '../types';
import {
  isNewOpportunity,
  myProposalState,
  opportunityDeadline,
  sortOpportunities,
} from './opportunityList';

const TODAY = '2027-01-10';
const open = { closesOn: '2027-01-27', isOpen: true, isFilled: false };
const proposal = (over: Partial<EventProposal>) => ({ status: 'sent', ...over }) as EventProposal;

describe('opportunités du prestataire', () => {
  it('« Nouveau » : les trois premiers jours', () => {
    expect(isNewOpportunity({ createdAt: '2027-01-08T10:00:00Z' }, TODAY)).toBe(true);
    expect(isNewOpportunity({ createdAt: '2027-01-07T10:00:00Z' }, TODAY)).toBe(false);
  });

  it('délai : jours restants, dernier jour, terminé, pourvu', () => {
    expect(opportunityDeadline(open, TODAY)).toEqual({ state: 'daysLeft', days: 17 });
    expect(opportunityDeadline({ ...open, closesOn: TODAY }, TODAY).state).toBe('lastDay');
    expect(opportunityDeadline({ ...open, isOpen: false }, TODAY).state).toBe('over');
    expect(opportunityDeadline({ ...open, isOpen: false, isFilled: true }, TODAY).state).toBe(
      'filled',
    );
  });

  it('ma proposition : déclinée, devis demandé (avant l’état du besoin), pourvu, fermé, envoyée', () => {
    const filled = { ...open, isOpen: false, isFilled: true };
    expect(myProposalState({ ...filled, myProposal: proposal({ status: 'declined' }) })).toBe(
      'declined',
    );
    expect(myProposalState({ ...filled, myProposal: proposal({ quoteRequestId: 'qr-1' }) })).toBe(
      'quoteAsked',
    );
    expect(myProposalState({ ...filled, myProposal: proposal({}) })).toBe('needFilled');
    expect(myProposalState({ ...open, isOpen: false, myProposal: proposal({}) })).toBe(
      'needClosed',
    );
    expect(myProposalState({ ...open, myProposal: proposal({}) })).toBe('sent');
  });

  it('tri par date ou par distance (distance inconnue en dernier)', () => {
    const items = [
      { id: 'a', eventDate: '2027-03-01', createdAt: '2026-12-01T00:00:00Z' },
      { id: 'b', eventDate: '2027-02-01', createdAt: '2026-12-02T00:00:00Z', distanceKm: 30 },
      { id: 'c', eventDate: '2027-04-01', createdAt: '2026-12-03T00:00:00Z', distanceKm: 5 },
    ] as Opportunity[];
    const ids = (sort: Parameters<typeof sortOpportunities>[1]) =>
      sortOpportunities(items, sort).map((o) => o.id);
    expect(ids('recent')).toEqual(['c', 'b', 'a']);
    expect(ids('date')).toEqual(['b', 'a', 'c']);
    expect(ids('distance')).toEqual(['c', 'b', 'a']);
  });
});
