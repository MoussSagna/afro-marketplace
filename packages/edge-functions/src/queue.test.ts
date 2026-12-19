import { describe, expect, it, vi } from 'vitest';
import {
  type EmailQueue,
  type EmailResult,
  type EmailSender,
  createRestRpcClient,
  processEmailQueue,
} from '../../../supabase/functions/_shared/emails/queue.ts';
import type { NotificationToSend } from '../../../supabase/functions/_shared/emails/templates.ts';

function fakeQueue(items: NotificationToSend[]) {
  const recorded: Array<[string, EmailResult, string | undefined]> = [];
  const queue: EmailQueue = {
    claim: async () => items,
    record: async (id, result, error) => {
      recorded.push([id, result, error]);
    },
  };
  return { queue, recorded };
}

const item = (id: string, email: string, type: string = 'new_quote'): NotificationToSend => ({
  id,
  type: type as NotificationToSend['type'],
  payload: { providerName: 'Saveurs de Dakar' },
  recipientEmail: email,
  recipientFirstName: 'Awa',
});

describe('processEmailQueue', () => {
  it('envoie chaque e-mail et note le résultat', async () => {
    const { queue, recorded } = fakeQueue([item('a', 'awa@wenzee.test')]);
    const send = vi.fn<EmailSender>(async () => ({ ok: true }));
    const report = await processEmailQueue({ queue, send, siteUrl: 'https://wenzee.test' });

    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: { email: 'awa@wenzee.test', name: 'Awa' },
        subject: 'Saveurs de Dakar t’a envoyé un devis',
        tag: 'new_quote',
      }),
    );
    expect(recorded).toEqual([['a', 'sent', undefined]]);
    expect(report).toEqual({ sent: 1, retry: 0, failed: 0, disabled: 0 });
  });

  it('n’écrit jamais aux comptes de démo (@example.com)', async () => {
    const { queue, recorded } = fakeQueue([item('a', 'aissatou@example.com')]);
    const send = vi.fn<EmailSender>();
    await processEmailQueue({ queue, send, siteUrl: 'https://wenzee.test' });
    expect(send).not.toHaveBeenCalled();
    expect(recorded).toEqual([['a', 'disabled', 'Adresse de démo : pas d’e-mail.']]);
  });

  it('distingue erreur passagère (à réessayer) et erreur définitive', async () => {
    const { queue, recorded } = fakeQueue([
      item('a', 'a@wenzee.test'),
      item('b', 'b@wenzee.test'),
      item('c', 'c@wenzee.test'),
    ]);
    const send = vi
      .fn<EmailSender>()
      .mockResolvedValueOnce({ ok: false, permanent: false, error: 'Brevo 503' })
      .mockResolvedValueOnce({ ok: false, permanent: true, error: 'Brevo 400' })
      .mockRejectedValueOnce(new Error('réseau coupé'));
    const report = await processEmailQueue({ queue, send, siteUrl: 'https://wenzee.test' });
    expect(recorded).toEqual([
      ['a', 'retry', 'Brevo 503'],
      ['b', 'failed', 'Brevo 400'],
      ['c', 'retry', 'Error: réseau coupé'],
    ]);
    expect(report).toEqual({ sent: 0, retry: 2, failed: 1, disabled: 0 });
  });

  it('abandonne un type de notification inconnu', async () => {
    const { queue, recorded } = fakeQueue([item('a', 'a@wenzee.test', 'review_invite')]);
    await processEmailQueue({ queue, send: vi.fn<EmailSender>(), siteUrl: 'https://wenzee.test' });
    expect(recorded).toEqual([['a', 'failed', 'Type inconnu : review_invite']]);
  });
});

describe('createRestRpcClient', () => {
  it('appelle /rest/v1/rpc/<fonction> avec la clé secrète', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response('[{"id":"a"}]'));
    const db = createRestRpcClient({ url: 'http://kong:8000/', key: 'sb_secret_x', fetch });
    await expect(db.rpc('claim_notification_emails', { p_limit: 5 })).resolves.toEqual({
      data: [{ id: 'a' }],
      error: null,
    });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('http://kong:8000/rest/v1/rpc/claim_notification_emails');
    expect(init?.headers).toEqual({ apikey: 'sb_secret_x', 'content-type': 'application/json' });
    expect(init?.body).toBe('{"p_limit":5}');
  });

  it('ancienne clé (JWT) : aussi dans Authorization ; une erreur de l’API est renvoyée', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(
      async () => new Response('{"message":"permission denied"}', { status: 403 }),
    );
    const db = createRestRpcClient({ url: 'http://kong:8000', key: 'eyJhbGc', fetch });
    await expect(db.rpc('record_notification_email')).resolves.toEqual({
      data: null,
      error: { message: '403 {"message":"permission denied"}' },
    });
    expect(fetch.mock.calls[0]![1]?.headers).toMatchObject({ authorization: 'Bearer eyJhbGc' });
  });

  it('une réponse vide (fonction qui ne renvoie rien) donne data = null', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response('', { status: 200 }));
    const db = createRestRpcClient({ url: 'http://kong:8000', key: 'sb_secret_x', fetch });
    await expect(db.rpc('record_notification_email')).resolves.toEqual({ data: null, error: null });
  });
});
