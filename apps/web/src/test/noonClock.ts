import { mockDb } from '@afro/common/mocks';
import { afterEach, beforeEach, vi } from 'vitest';

/**
 * Fige l'horloge (seulement `Date`) à midi UTC du jour, et reconstruit les données de démo à cette heure.
 *
 * Le seed date ses événements en UTC (`day(0)`), la page lit le jour à Paris (`todayInParis`) : entre minuit
 * à Paris et minuit UTC, ils ne tombent pas le même jour, et « En cours » deviendrait « Passé ». À midi UTC,
 * c'est le même jour partout. Les minuteries restent vraies (`userEvent`, Motion). À appeler en haut d'un
 * fichier de test.
 */
export function pinClockAtNoonUtc() {
  beforeEach(() => {
    const today = new Date().toISOString().slice(0, 10);
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${today}T12:00:00Z`) });
    mockDb.reset();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
}
