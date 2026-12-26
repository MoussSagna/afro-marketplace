import { describe, expect, it } from 'vitest';
import type { ProviderStatus } from '../types';
import { clientSteps, nextStep, providerSteps } from './gettingStarted';

const done = (steps: ReturnType<typeof providerSteps>) => steps?.map((step) => step.done);

describe('les étapes du client', () => {
  it('le compte est toujours fait, le reste suit les faits', () => {
    expect(done(clientSteps({ hasEvent: false, hasFavorite: false, hasRequest: false }))).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(done(clientSteps({ hasEvent: true, hasFavorite: false, hasRequest: true }))).toEqual([
      true,
      true,
      false,
      true,
    ]);
  });

  it('le devis se demande depuis ses favoris, une fois qu’il en a', () => {
    const quote = (hasFavorite: boolean) =>
      clientSteps({ hasEvent: true, hasFavorite, hasRequest: false })[3];
    expect(quote(false)?.canAct).toBe(false);
    expect(quote(true)?.canAct).toBe(true);
  });

  it('met en avant la première étape à faire soi-même', () => {
    const next = (hasEvent: boolean, hasFavorite: boolean) =>
      nextStep(clientSteps({ hasEvent, hasFavorite, hasRequest: false }))?.id;
    expect(next(false, true)).toBe('event');
    expect(next(true, false)).toBe('favorite');
    expect(next(true, true)).toBe('quote');
  });
});

describe('les étapes du prestataire', () => {
  const steps = (status: ProviderStatus | undefined, hasBlockedDate = false) =>
    providerSteps({ status, hasBlockedDate });

  it.each([
    ['draft', [true, false, false, false]],
    ['changes_requested', [true, false, false, false]],
    ['pending_review', [true, true, false, false]],
    ['published', [true, true, true, false]],
  ] as const)('%s', (status, expected) => {
    expect(done(steps(status))).toEqual(expected);
  });

  it('page pas commencée : « Commencer », et pas encore d’agenda', () => {
    expect(done(steps(undefined))).toEqual([true, false, false, false]);
    expect(steps(undefined)?.[1]?.id).toBe('pageStart');
    expect(steps(undefined)?.[3]?.canAct).toBe(false);
  });

  it('jours bloqués : fait dès qu’il y en a un', () => {
    expect(done(steps('published', true))).toEqual([true, true, true, true]);
  });

  it('corrections demandées : le dit, et mène à la page à corriger', () => {
    expect(steps('changes_requested')?.[1]).toEqual({
      id: 'pageFix',
      done: false,
      canAct: true,
    });
  });

  it('en relecture : rien à faire soi-même, sauf l’agenda', () => {
    const list = steps('pending_review')!;
    expect(list[2]).toEqual({ id: 'reviewing', done: false, canAct: false });
    expect(nextStep(list)?.id).toBe('agenda');
  });

  it.each(['paused', 'rejected', 'suspended'] as const)('%s : pas de carte', (status) => {
    expect(steps(status)).toBeNull();
  });
});
