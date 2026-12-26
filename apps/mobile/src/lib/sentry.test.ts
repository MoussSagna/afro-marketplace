import { ApiError } from '@afro/common';
import { addBreadcrumb, close, flush, getClient } from '@sentry/react-native';
import { initSentry } from './sentry';

/** Démarre le vrai Sentry avec un faux envoi, et rend tout ce qui serait parti. */
function startWithFakeTransport() {
  const sent: string[] = [];
  const send = initSentry('https://cle@exemple.ingest.de.sentry.io/1', () => ({
    send: async (envelope) => {
      sent.push(JSON.stringify(envelope));
      return { statusCode: 200 };
    },
    flush: async () => true,
  }));
  return { send, sent };
}

describe('réglage de Sentry', () => {
  afterEach(async () => {
    await close();
  });

  it('envoie l’erreur sans e-mail, paramètres d’adresse ni adresse IP', async () => {
    const { send, sent } = startWithFakeTransport();
    addBreadcrumb({ category: 'fetch', data: { url: 'https://api.exemple.fr/x?email=awa' } });
    send(new Error('Compte awa@exemple.fr illisible'));
    await flush();

    expect(sent).toHaveLength(1);
    const body = sent[0]!;
    expect(body).toContain('Compte [e-mail] illisible');
    expect(body).toContain('https://api.exemple.fr/x');
    expect(body).toMatch(/wenzee-mobile@/);
    expect(body).toContain('"infer_ip":"never"');
    expect(body).toContain('"os":{"name":"ios"');
    expect(body).not.toContain('awa');
    expect(body).not.toContain('"user"');
  });

  it('n’envoie pas un refus normal de l’API, même non attrapé', async () => {
    const { send, sent } = startWithFakeTransport();
    send(new ApiError(403, 'Action non autorisée.'));
    await flush();
    expect(sent).toEqual([]);
  });

  it('ne suit ni les touchers, ni les visites, ni la partie native', () => {
    startWithFakeTransport();
    for (const name of ['UserInteraction', 'BrowserSession', 'DeviceContext', 'MobileReplay'])
      expect(getClient()?.getIntegrationByName(name)).toBeUndefined();
    expect(getClient()?.getOptions()).toMatchObject({ enableNative: false });
  });
});
