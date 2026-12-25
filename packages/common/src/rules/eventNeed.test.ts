import { describe, expect, it } from 'vitest';
import { eventNeedInputSchema } from '../schemas';
import type { EventNeedInput } from '../types';
import {
  canPublishNeed,
  canSeeNeed,
  canSendProposal,
  filledNeedId,
  coversEvent,
  guestRangeOf,
  isNeedOpen,
} from './eventNeed';

const today = '2026-12-24';
const paris = { lat: 48.8589, lng: 2.347 };
const event = { date: '2027-03-05', city: 'Paris', postalCode: '75011' };
const need = {
  categoryId: 'cat-dj',
  status: 'open' as const,
  closesOn: '2027-01-10',
  location: paris,
};
/** Créteil, à 11 km du centre de Paris. */
const dj = {
  status: 'published' as const,
  categoryIds: ['cat-dj'],
  city: 'Créteil',
  postalCode: '94000',
  location: { lat: 48.7904, lng: 2.4556 },
  travelRadiusKm: 80,
};

describe('eventNeedInputSchema', () => {
  const input: EventNeedInput = {
    categoryId: 'cat-dj',
    title: 'DJ pour le mariage',
    description: 'Un DJ pour le dîner et la soirée.',
    closesOn: '2027-01-10',
  };

  it('le budget est montré par défaut', () => {
    expect(eventNeedInputSchema.parse(input).showBudget).toBe(true);
  });

  it.each([
    [{ title: 'DJ' }, 'Donne un titre'],
    [{ description: 'Un DJ' }, 'Décris ton besoin'],
    [{ categoryId: '' }, 'Choisis ce que tu cherches'],
    [{ closesOn: '' }, 'Choisis une date limite'],
    [{ budgetMin: 70_000, budgetMax: 40_000 }, 'Le budget maximum'],
  ])('refuse %o', (change, message) => {
    const result = eventNeedInputSchema.safeParse({ ...input, ...change });
    expect(result.error?.issues[0]?.message).toContain(message);
  });
});

describe('canPublishNeed', () => {
  const context = { eventDate: event.date, openNeeds: 0, today };

  it('la date limite va d’aujourd’hui au jour de l’événement, compris', () => {
    for (const closesOn of [today, event.date]) {
      expect(canPublishNeed({ closesOn }, context)).toEqual({ allowed: true });
    }
    for (const closesOn of ['2026-12-23', '2027-03-06']) {
      expect(canPublishNeed({ closesOn }, context)).toMatchObject({ reason: 'invalid_deadline' });
    }
  });

  it('10 besoins ouverts maximum', () => {
    expect(canPublishNeed(need, { ...context, openNeeds: 9 }).allowed).toBe(true);
    expect(canPublishNeed(need, { ...context, openNeeds: 10 })).toMatchObject({
      reason: 'too_many_needs',
    });
  });
});

describe('isNeedOpen', () => {
  it('ouvert jusqu’au dernier jour compris', () => {
    expect(isNeedOpen(need, event, '2027-01-10')).toBe(true);
    expect(isNeedOpen(need, event, '2027-01-11')).toBe(false);
  });

  it('fermé par le client, événement supprimé ou passé', () => {
    expect(isNeedOpen({ ...need, status: 'closed' }, event, today)).toBe(false);
    expect(isNeedOpen(need, { ...event, deletedAt: '2026-12-01T10:00:00Z' }, today)).toBe(false);
    // L'événement a été avancé : la date limite, plus tardive, ne le garde pas ouvert.
    expect(isNeedOpen(need, { ...event, date: '2026-12-20' }, today)).toBe(false);
  });
});

describe('canSeeNeed', () => {
  it('profil publié, bonne catégorie, dans le rayon', () => {
    expect(canSeeNeed(dj, need, event)).toBe(true);
    expect(canSeeNeed({ ...dj, status: 'paused' }, need, event)).toBe(false);
    expect(canSeeNeed({ ...dj, categoryIds: ['cat-caterer'] }, need, event)).toBe(false);
    expect(canSeeNeed({ ...dj, travelRadiusKm: 5 }, need, event)).toBe(false);
  });

  it('dans sa ville, même avec un rayon de 0 km (accents et majuscules ignorés)', () => {
    const local = { ...dj, city: 'évry', travelRadiusKm: 0 };
    expect(coversEvent(local, { city: 'Evry ', postalCode: '91000' }, paris)).toBe(true);
  });

  it('sans coordonnées d’un côté : le même département', () => {
    const unknown = { ...dj, location: undefined };
    expect(coversEvent(unknown, { city: 'Vitry-sur-Seine', postalCode: '94400' }, paris)).toBe(
      true,
    );
    expect(coversEvent(unknown, event, paris)).toBe(false);
    expect(coversEvent(dj, { city: 'Vitry-sur-Seine', postalCode: '94400' }, undefined)).toBe(true);
    // Outre-mer : 971 (Guadeloupe) et 974 (La Réunion) ne sont pas voisins.
    const guadeloupe = { ...unknown, city: 'Baie-Mahault', postalCode: '97122' };
    expect(coversEvent(guadeloupe, { city: 'Les Abymes', postalCode: '97139' }, paris)).toBe(true);
    expect(coversEvent(guadeloupe, { city: 'Saint-Denis', postalCode: '97400' }, paris)).toBe(
      false,
    );
    // Profil sans ville ni code postal : il ne voit rien.
    const empty = { ...unknown, city: '', postalCode: '' };
    expect(coversEvent(empty, event, paris)).toBe(false);
  });
});

describe('canSendProposal', () => {
  const context = { isOpen: true, isAvailable: true, proposalCount: 0, sentToday: 0 };

  it('autorisé une première fois, ou après avoir retiré sa proposition', () => {
    expect(canSendProposal(context).allowed).toBe(true);
    expect(canSendProposal({ ...context, previousStatus: 'withdrawn' }).allowed).toBe(true);
  });

  it.each([
    [{ previousStatus: 'sent' as const }, 'already_proposed'],
    [{ previousStatus: 'declined' as const }, 'already_proposed'],
    [{ isOpen: false }, 'need_closed'],
    [{ isAvailable: false }, 'provider_unavailable'],
    [{ proposalCount: 25 }, 'need_full'],
    [{ sentToday: 10 }, 'too_many_proposals'],
  ])('refusé avec %o', (change, reason) => {
    expect(canSendProposal({ ...context, ...change })).toMatchObject({ allowed: false, reason });
  });
});

describe('guestRangeOf', () => {
  it.each([
    [1, 'up_to_50'],
    [50, 'up_to_50'],
    [51, '50_100'],
    [150, '100_200'],
    [200, '100_200'],
    [400, '200_400'],
    [401, 'over_400'],
  ])('%i invités → %s', (count, range) => {
    expect(guestRangeOf(count)).toBe(range);
  });
});

describe('filledNeedId', () => {
  const dj = { needId: 'need-dj', quoteRequestId: 'req-1' };

  it('le besoin de la proposition dont vient la demande', () => {
    expect(filledNeedId([dj, { needId: 'need-buffet' }], 'req-1')).toBe('need-dj');
  });

  it('aucun si la demande ne vient pas d’une proposition, ou de plusieurs à la fois', () => {
    expect(filledNeedId([dj], 'req-2')).toBeUndefined();
    expect(filledNeedId([dj, { ...dj, needId: 'need-show' }], 'req-1')).toBeUndefined();
  });
});
