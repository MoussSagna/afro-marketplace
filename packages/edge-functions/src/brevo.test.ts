import { describe, expect, it, vi } from 'vitest';
import {
  BREVO_API_URL,
  createBrevoSender,
} from '../../../supabase/functions/_shared/emails/brevo.ts';

const email = {
  to: { email: 'awa@wenzee.test', name: 'Awa' },
  subject: 'Objet',
  html: '<p>Bonjour</p>',
  text: 'Bonjour',
  tag: 'new_quote',
};

function sender(response: Response) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => response);
  const send = createBrevoSender({
    apiKey: 'cle-de-test',
    sender: { email: 'bonjour@wenzee.test', name: 'Wenzee' },
    fetch,
  });
  return { fetch, send };
}

describe('envoi par Brevo', () => {
  it('appelle l’API Brevo avec la clé, l’expéditeur et le contenu', async () => {
    const { fetch, send } = sender(new Response('{"messageId":"m1"}', { status: 201 }));
    await expect(send(email)).resolves.toEqual({ ok: true });

    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe(BREVO_API_URL);
    expect(init?.headers).toMatchObject({ 'api-key': 'cle-de-test' });
    expect(JSON.parse(String(init?.body))).toEqual({
      sender: { email: 'bonjour@wenzee.test', name: 'Wenzee' },
      to: [{ email: 'awa@wenzee.test', name: 'Awa' }],
      subject: 'Objet',
      htmlContent: '<p>Bonjour</p>',
      textContent: 'Bonjour',
      tags: ['new_quote'],
    });
  });

  it('400 (adresse refusée) : erreur définitive', async () => {
    const { send } = sender(new Response('{"message":"invalid email"}', { status: 400 }));
    await expect(send(email)).resolves.toEqual({
      ok: false,
      permanent: true,
      error: 'Brevo 400 : {"message":"invalid email"}',
    });
  });

  it('429 ou 5xx : on réessaiera', async () => {
    const { send } = sender(new Response('trop d’envois', { status: 429 }));
    await expect(send(email)).resolves.toMatchObject({ ok: false, permanent: false });
  });
});
