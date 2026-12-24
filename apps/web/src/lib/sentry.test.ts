import { ApiError } from '@afro/common';
import { addBreadcrumb, close, createTransport, flush, getClient } from '@sentry/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanBreadcrumb, initSentry } from './sentry';

/** Démarre le vrai Sentry avec un faux envoi, et rend tout ce qui serait parti. */
function startWithFakeTransport() {
  const sent: string[] = [];
  const send = initSentry(
    { dsn: 'https://cle@exemple.ingest.de.sentry.io/1', release: 'wenzee-web@1.0.0' },
    (options) =>
      createTransport(options, async ({ body }) => {
        sent.push(typeof body === 'string' ? body : new TextDecoder().decode(body));
        return { statusCode: 200 };
      }),
  );
  return { send, sent };
}

describe('réglage de Sentry', () => {
  afterEach(async () => {
    window.history.replaceState(null, '', '/');
    await close();
  });

  it('envoie l’erreur sans e-mail, paramètres d’adresse ni adresse IP', async () => {
    window.history.replaceState(null, '', '/recherche?ville=Creteil#jeton=secret');
    const { send, sent } = startWithFakeTransport();
    addBreadcrumb({ category: 'fetch', data: { url: 'https://api.exemple.fr/x?email=awa' } });
    send(new Error('Compte awa@exemple.fr illisible'));
    await flush();

    expect(sent).toHaveLength(1);
    const body = sent[0]!;
    expect(body).toContain('Compte [e-mail] illisible');
    expect(body).toContain('wenzee-web@1.0.0');
    expect(body).toContain('/recherche');
    expect(body).toContain('"infer_ip":"never"');
    for (const secret of ['awa', 'Creteil', 'secret']) expect(body).not.toContain(secret);
  });

  it('n’envoie pas un refus normal de l’API, même non attrapé', async () => {
    const { send, sent } = startWithFakeTransport();
    send(new ApiError(403, 'Action non autorisée.'));
    await flush();
    expect(sent).toEqual([]);
  });

  it('ne suit ni les visites, ni la console', () => {
    startWithFakeTransport();
    expect(getClient()?.getIntegrationByName('BrowserSession')).toBeUndefined();
    expect(getClient()?.getIntegrationByName('Console')).toBeUndefined();
  });

  it('retire les paramètres des pages visitées', () => {
    expect(
      cleanBreadcrumb({ category: 'navigation', data: { from: '/a?x=1', to: '/b#y' } }).data,
    ).toEqual({ from: '/a', to: '/b' });
  });
});
