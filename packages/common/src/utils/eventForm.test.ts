import { describe, expect, it } from 'vitest';
import {
  draftBudgetAmount,
  draftFromEvent,
  emptyEventDraft,
  emptyEventFlowDraft,
  flowDraftFromEvent,
  toEventInput,
  validateEventFlowStep,
  validateEventStep,
} from './eventForm';
import { missingGroups, providerGroupId } from './eventPlanning';

const today = '2026-11-27';
const filled = {
  ...emptyEventDraft(),
  type: 'wedding',
  name: 'Mariage de Aïssatou',
  date: '2027-02-10',
  city: 'Paris',
  postalCode: '75011',
  guestCount: '150',
};

describe('formulaire du planificateur (partagé site + app)', () => {
  it('étape 1 : un type est obligatoire', () => {
    expect(validateEventStep(1, emptyEventDraft(), today)).toEqual({
      type: 'Choisis un type d’événement',
    });
    expect(validateEventStep(1, filled, today)).toEqual({});
  });

  it('étape 2 : un message par champ ; date passée refusée sauf la date d’origine', () => {
    expect(
      validateEventStep(2, { ...filled, name: 'A', guestCount: '', postalCode: '750' }, today),
    ).toEqual({
      name: 'Donne un nom à ton événement (3 caractères minimum)',
      guestCount: 'Entre 1 et 5 000 invités',
      postalCode: 'Code postal à 5 chiffres',
    });
    expect(validateEventStep(2, { ...filled, date: '2026-01-01' }, today).date).toBe(
      'Choisis une date à venir',
    );
    expect(validateEventStep(2, { ...filled, date: '2026-01-01' }, today, '2026-01-01')).toEqual(
      {},
    );
  });

  it('étape 3 : budget et description facultatifs', () => {
    expect(validateEventStep(3, filled, today)).toEqual({});
  });

  it('convertit le brouillon pour l’API, et un événement en brouillon', () => {
    const input = toEventInput({ ...filled, guestCount: '80', budget: '', description: ' ' });
    expect(input).toMatchObject({ guestCount: 80, description: '' });
    expect(input).not.toHaveProperty('budget');
    const event = {
      id: 'evt-1',
      clientId: 'user-1',
      ...input,
      type: 'wedding' as const,
      budgetAmount: null,
      desiredGroups: [],
      description: '',
      createdAt: '2026-11-01T00:00:00.000Z',
      updatedAt: '2026-11-01T00:00:00.000Z',
    };
    expect(draftFromEvent(event)).toMatchObject({ guestCount: '80', budget: '' });
  });
});

describe('familles conseillées (« Complète ton événement »)', () => {
  const categories = [
    { id: 'cat-food', name: 'Traiteur', slug: 'traiteur', order: 1 },
    { id: 'sub-traiteur', name: 'Traiteurs', slug: 'traiteurs', parentId: 'cat-food', order: 1 },
  ];

  it('la famille d’un prestataire est celle de sa première catégorie', () => {
    expect(providerGroupId(['sub-traiteur'], categories)).toBe('cat-food');
    expect(providerGroupId(['inconnue'], categories)).toBeUndefined();
  });

  it('propose au plus 3 familles absentes, dans l’ordre d’importance', () => {
    expect(missingGroups('wedding', [])).toEqual(['cat-food', 'cat-show', 'cat-deco']);
    expect(missingGroups('wedding', ['cat-food'])).toEqual(['cat-show', 'cat-deco', 'cat-media']);
  });
});

describe('parcours de création en 5 étapes (site)', () => {
  const flow = { ...emptyEventFlowDraft(), ...filled, desiredGroups: ['cat-food'] };
  const event = {
    id: 'evt-1',
    clientId: 'user-1',
    type: 'wedding' as const,
    name: 'Mariage',
    date: '2027-02-10',
    city: 'Paris',
    postalCode: '75011',
    guestCount: 150,
    budget: '5000_10000' as const,
    budgetAmount: null,
    desiredGroups: ['cat-food', 'cat-show'],
    description: 'Ambiance chic',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z',
  };

  it('une étape par question : type, date et lieu, invités, budget, prestations', () => {
    expect(validateEventFlowStep(1, emptyEventFlowDraft(), today)).toEqual({
      type: 'Choisis un type d’événement',
    });
    expect(validateEventFlowStep(2, { ...flow, city: '', guestCount: '' }, today)).toEqual({
      city: 'Indique la ville de l’événement',
    });
    expect(validateEventFlowStep(2, { ...flow, date: '2026-01-01' }, today).date).toBe(
      'Choisis une date à venir',
    );
    expect(validateEventFlowStep(3, { ...flow, guestCount: '0' }, today)).toEqual({
      guestCount: 'Entre 1 et 5 000 invités',
    });
    expect(validateEventFlowStep(3, flow, today)).toEqual({});
  });

  it('budget : facultatif, de 0 à 100 000 €, en euros (centimes possibles)', () => {
    expect(validateEventFlowStep(4, { ...flow, budgetAmount: '' }, today)).toEqual({});
    expect(validateEventFlowStep(4, { ...flow, budgetAmount: '15 000' }, today)).toEqual({});
    const error = { budgetAmount: 'Indique un budget entre 0 et 100 000 €' };
    expect(validateEventFlowStep(4, { ...flow, budgetAmount: '100001' }, today)).toEqual(error);
    expect(validateEventFlowStep(4, { ...flow, budgetAmount: 'beaucoup' }, today)).toEqual(error);
    expect(draftBudgetAmount('1 500,50 €')).toBe(150_050);
    expect(draftBudgetAmount(' ')).toBeNull();
  });

  it('prestations : au moins une', () => {
    expect(validateEventFlowStep(5, { ...flow, desiredGroups: [] }, today)).toEqual({
      desiredGroups: 'Choisis au moins une prestation',
    });
    expect(validateEventFlowStep(5, flow, today)).toEqual({});
  });

  it('envoie le montant en centimes (null = « Je ne sais pas encore ») et les prestations', () => {
    expect(toEventInput({ ...flow, budgetAmount: '15000' })).toMatchObject({
      budgetAmount: 1_500_000,
      desiredGroups: ['cat-food'],
    });
    expect(toEventInput({ ...flow, budgetAmount: '' }).budgetAmount).toBeNull();
    // L'app (brouillon sans ces champs) n'envoie ni montant ni prestations.
    expect(toEventInput(filled)).not.toHaveProperty('budgetAmount');
    expect(toEventInput(filled)).not.toHaveProperty('desiredGroups');
  });

  it('modifier un ancien événement sans montant garde sa fourchette tant qu’on n’y touche pas', () => {
    const draft = flowDraftFromEvent(event);
    expect(draft).toMatchObject({ budget: '5000_10000', budgetAmount: '', guestCount: '150' });
    expect(toEventInput(draft)).toMatchObject({ budget: '5000_10000' });
    expect(toEventInput(draft)).not.toHaveProperty('budgetAmount');
    // L'étape Budget touchée : le site vide la fourchette, « Je ne sais pas » efface vraiment.
    expect(toEventInput({ ...draft, budget: '' }).budgetAmount).toBeNull();
  });

  it('un événement avec un montant : repris en euros, la fourchette suit le montant', () => {
    const draft = flowDraftFromEvent({ ...event, budgetAmount: 1_234_550 });
    expect(draft).toMatchObject({ budget: '', budgetAmount: '12345,50' });
    expect(toEventInput(draft).budgetAmount).toBe(1_234_550);
  });
});
