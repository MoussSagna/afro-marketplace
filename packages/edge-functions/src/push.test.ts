import { describe, expect, it, vi } from 'vitest';
import { createExpoSender, EXPO_PUSH_URL } from '../../../supabase/functions/_shared/push/expo.ts';
import { type PushToSend, renderPush } from '../../../supabase/functions/_shared/push/messages.ts';
import {
  processPushQueue,
  type PushOutcome,
  type PushSender,
} from '../../../supabase/functions/_shared/push/queue.ts';

const PHONE = 'ExponentPushToken[a]';
const TABLET = 'ExponentPushToken[b]';

const request = {
  quoteRequestId: 'r-1',
  clientFirstName: 'Awa',
  eventType: 'wedding',
  eventDate: '2027-06-12',
  eventCity: 'Paris',
};

describe('texte des notifications push', () => {
  it.each([
    [
      'new_request',
      request,
      'Nouvelle demande de devis',
      'Awa : mariage le samedi 12 juin 2027 à Paris',
    ],
    [
      'quote_accepted',
      request,
      'Awa a accepté ton devis',
      'Réservation : mariage le samedi 12 juin 2027 à Paris',
    ],
    [
      'booking_confirmed',
      { ...request, providerName: 'Saveurs de Dakar' },
      'Réservation confirmée',
      'Saveurs de Dakar : mariage le samedi 12 juin 2027 à Paris',
    ],
    ['new_message', { senderName: 'Awa' }, 'Awa', 'T’a envoyé un message'],
    ['new_quote', { providerName: 'DJ Kora', version: 2 }, 'Devis modifié', 'DJ Kora'],
    [
      'new_need',
      { ...request, categoryName: 'DJ' },
      'Un besoin pour toi',
      'DJ : mariage le samedi 12 juin 2027 à Paris',
    ],
    [
      'new_proposal',
      { providerName: 'DJ Kora' },
      'DJ Kora se propose',
      'Lis son message et demande-lui un devis.',
    ],
    [
      'need_filled',
      { needTitle: 'DJ pour notre soirée' },
      'Ce besoin est pourvu',
      'Le client a choisi un autre prestataire : DJ pour notre soirée',
    ],
  ] as const)('%s', (type, payload, title, body) => {
    expect(renderPush({ type, payload })).toMatchObject({ title, body });
  });

  it('un devis donne son montant, et ne transmet que les identifiants', () => {
    const push = renderPush({
      type: 'new_quote',
      payload: { ...request, providerName: 'DJ Kora', totalAmount: 90000, version: 1 },
    });
    expect(push.title).toBe('Tu as reçu un devis');
    expect(push.body.replace(/\s/g, ' ')).toBe('DJ Kora : 900 €');
    expect(push.data).toEqual({ type: 'new_quote', quoteRequestId: 'r-1' });
  });
});

describe('proposition reçue', () => {
  it('donne son prix, et de quoi ouvrir le besoin', () => {
    const push = renderPush({
      type: 'new_proposal',
      payload: { eventId: 'e-1', needId: 'n-1', providerName: 'DJ Kora', priceFrom: 55000 },
    });
    expect(push.body.replace(/\s/g, ' ')).toBe(
      'À partir de 550 €. Lis son message et demande-lui un devis.',
    );
    expect(push.data).toEqual({ type: 'new_proposal', eventId: 'e-1', needId: 'n-1' });
  });
});

describe('envoi par Expo', () => {
  const content = { title: 'Titre', body: 'Texte', data: { type: 'new_message' } };
  const answer = (body: unknown, status = 200) =>
    vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));
  const dead = { status: 'error', message: 'parti', details: { error: 'DeviceNotRegistered' } };

  it('envoie à tous les téléphones de la personne', async () => {
    const fetch = answer({ data: [{ status: 'ok' }, { status: 'ok' }] });
    const outcome = await createExpoSender({ fetch, accessToken: 'x' })([PHONE, TABLET], content);
    expect(outcome).toEqual({ result: 'sent', deadTokens: [] });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe(EXPO_PUSH_URL);
    expect(init?.headers).toMatchObject({ authorization: 'Bearer x' });
    expect(JSON.parse(String(init?.body))).toMatchObject([
      { to: PHONE, title: 'Titre', body: 'Texte', data: { type: 'new_message' } },
      { to: TABLET },
    ]);
  });

  it('un téléphone inconnu est signalé, l’autre est prévenu', async () => {
    const fetch = answer({ data: [dead, { status: 'ok' }] });
    expect(await createExpoSender({ fetch })([PHONE, TABLET], content)).toEqual({
      result: 'sent',
      deadTokens: [PHONE],
    });
  });

  it.each([
    ['tous les téléphones inconnus : abandonné', { data: [dead] }, 200, 'failed', [PHONE]],
    ['autre erreur : à réessayer', { data: [{ status: 'error', message: 'x' }] }, 200, 'retry', []],
    ['Expo en panne : à réessayer', {}, 503, 'retry', []],
    ['requête refusée : abandonné', {}, 400, 'failed', []],
  ])('%s', async (_, body, status, result, deadTokens) => {
    const outcome = await createExpoSender({ fetch: answer(body, status) })([PHONE], content);
    expect(outcome).toMatchObject({ result, deadTokens, error: expect.stringContaining('Expo') });
  });
});

describe('processPushQueue', () => {
  it('envoie, note chaque résultat, et une panne n’arrête pas la file', async () => {
    const item = (id: string, type = 'new_message') =>
      ({ id, type, payload: {}, tokens: [PHONE] }) as PushToSend;
    const recorded: Array<[string, PushOutcome['result'], string | undefined]> = [];
    const send = vi
      .fn<PushSender>()
      .mockRejectedValueOnce(new Error('réseau coupé'))
      .mockResolvedValueOnce({ result: 'sent', deadTokens: [] });
    const report = await processPushQueue({
      queue: {
        claim: async () => [item('a'), item('b', 'inconnu'), item('c')],
        record: async (id, { result, error }) => void recorded.push([id, result, error]),
      },
      send,
    });
    expect(recorded).toEqual([
      ['a', 'retry', 'Error: réseau coupé'],
      ['b', 'failed', 'Type inconnu : inconnu'],
      ['c', 'sent', undefined],
    ]);
    expect(report).toEqual({ sent: 1, retry: 1, failed: 1 });
  });
});
