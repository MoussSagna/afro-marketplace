import { ApiError } from '@afro/common';
import { captureError, startErrorMonitoring } from './errorMonitoring';
import { createQueryClient } from './queryClient';

const ON = { dsn: 'https://cle@exemple.ingest.de.sentry.io/1', usesDemoData: false };

describe('suivi des erreurs de l’app', () => {
  afterEach(() => startErrorMonitoring({ dsn: undefined, usesDemoData: true }, jest.fn()));

  it('reste éteint sans DSN, ou avec les données de démo', () => {
    const init = jest.fn();
    startErrorMonitoring({ ...ON, dsn: undefined }, init);
    startErrorMonitoring({ ...ON, dsn: ' ' }, init);
    startErrorMonitoring({ ...ON, usesDemoData: true }, init);
    expect(() => captureError(new Error('panne'))).not.toThrow();
    expect(init).not.toHaveBeenCalled();
  });

  it('une requête ou une action qui échoue côté serveur est signalée, pas un refus normal', async () => {
    const send = jest.fn();
    startErrorMonitoring(ON, () => send);
    const client = createQueryClient({ localData: true });
    const down = new ApiError(500, 'Base indisponible');
    const act = (error: Error) =>
      client
        .getMutationCache()
        .build(client, { mutationFn: () => Promise.reject(error) })
        .execute(undefined)
        .catch(() => {});

    await client
      .fetchQuery({ queryKey: ['a'], queryFn: () => Promise.reject(down), retry: false })
      .catch(() => {});
    await act(new ApiError(409, 'Date déjà prise'));
    await act(new Error('fetch failed: hors ligne'));
    await act(down);

    expect(send.mock.calls.map(([error]) => error)).toEqual([down, down]);
    client.clear();
  });
});
