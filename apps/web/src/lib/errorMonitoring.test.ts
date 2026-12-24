import { ApiError } from '@afro/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { captureError, isExpectedError, startErrorMonitoring } from './errorMonitoring';
import { createQueryClient } from './queryClient';

const ON = {
  VITE_USE_MOCKS: 'false',
  VITE_SENTRY_DSN: 'https://cle@exemple.ingest.de.sentry.io/1',
};

function fakeSentry() {
  const send = vi.fn();
  const initSentry = vi.fn(() => send);
  return { send, initSentry, load: vi.fn(async () => ({ initSentry })) };
}

describe('suivi des erreurs', () => {
  // Les fichiers de test partagent leurs modules : on éteint le suivi après chaque test.
  afterEach(() => startErrorMonitoring({}));

  it('reste éteint sans DSN, ou avec les données de démo', async () => {
    const { load, send } = fakeSentry();
    await startErrorMonitoring({ VITE_USE_MOCKS: 'false' }, load);
    await startErrorMonitoring({ ...ON, VITE_SENTRY_DSN: ' ' }, load);
    await startErrorMonitoring({ ...ON, VITE_USE_MOCKS: 'true' }, load);
    captureError(new Error('panne'));
    expect(load).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it('note la version du site', async () => {
    const { load, initSentry } = fakeSentry();
    await startErrorMonitoring({ ...ON, VITE_APP_VERSION: '1.0.0' }, load);
    expect(initSentry).toHaveBeenCalledWith({
      dsn: ON.VITE_SENTRY_DSN,
      release: 'wenzee-web@1.0.0',
    });
  });

  it('garde les erreurs arrivées pendant le chargement, puis les envoie', async () => {
    const { load, send } = fakeSentry();
    const started = startErrorMonitoring(ON, load);
    const early = new Error('au démarrage');
    captureError(early);
    expect(send).not.toHaveBeenCalled();
    await started;
    expect(send.mock.calls[0]?.[0]).toBe(early);
  });

  it('le site continue si Sentry ne se charge pas', async () => {
    await startErrorMonitoring(ON, () => Promise.reject(new Error('bloqué')));
    expect(() => captureError(new Error('panne'))).not.toThrow();
  });

  it('une requête ou une action qui échoue côté serveur est signalée, pas un refus normal', async () => {
    const { load, send } = fakeSentry();
    await startErrorMonitoring(ON, load);
    const client = createQueryClient();
    const down = new ApiError(500, 'Base indisponible');
    const fail = (error: Error) => () => Promise.reject(error);

    await client.fetchQuery({ queryKey: ['a'], queryFn: fail(down), retry: false }).catch(() => {});
    await client
      .getMutationCache()
      .build(client, { mutationFn: fail(new ApiError(409, 'Date déjà prise')) })
      .execute(undefined)
      .catch(() => {});
    await client
      .getMutationCache()
      .build(client, { mutationFn: fail(down) })
      .execute(undefined)
      .catch(() => {});

    expect(send.mock.calls.map(([error]) => error)).toEqual([down, down]);
  });
});

describe('isExpectedError', () => {
  it.each([
    ['refus de l’API', new ApiError(401, 'Email ou mot de passe incorrect.')],
    ['réseau coupé (Chrome)', new TypeError('Failed to fetch')],
    ['réseau coupé (Safari)', new TypeError('Load failed')],
    ['réseau coupé, vu par Supabase', new ApiError(500, 'TypeError: Failed to fetch')],
    ['requête annulée', new DOMException('Annulée', 'AbortError')],
  ])('ignore : %s', (_name, error) => {
    expect(isExpectedError(error)).toBe(true);
  });

  it.each([
    ['panne du serveur', new ApiError(500, 'relation "x" does not exist')],
    ['bug du code', new TypeError('x is undefined')],
    [
      'page introuvable après une mise en ligne',
      new TypeError('Failed to fetch dynamically imported module: https://exemple.fr/a.js'),
    ],
    ['valeur inconnue', 'texte'],
  ])('signale : %s', (_name, error) => {
    expect(isExpectedError(error)).toBe(false);
  });
});
