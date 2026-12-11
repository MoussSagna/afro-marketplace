import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { maskContactDetails } from '../../rules/contactMasking';
import { DEMO_PASSWORD } from '../../schemas';
import { addDays } from '../../utils/dates';
import { freshEmail } from '../contract/harness';
import { requestsContract } from '../contract/requests.contract';
import { setupSupabaseHarness, supabaseAdminForTests } from './supabaseHarness';

// Les scénarios « demandes et messagerie » joués contre Supabase local.
const harness = setupSupabaseHarness();
requestsContract(harness);

/** Un client neuf envoie une demande à Saveurs de Dakar ; renvoie les deux clients connectés. */
async function newRequest() {
  const dakar = buildSeed(new Date()).providers.find((p) => p.slug === 'saveurs-de-dakar')!;
  const client = harness.newClient();
  const email = freshEmail('client');
  await client.signUp({
    firstName: 'Binta',
    lastName: 'Test',
    email,
    password: DEMO_PASSWORD,
    acceptTerms: true,
  });
  await client.verifyOtp({ email, code: await harness.lastCode(email), purpose: 'sign-up' });
  const from = addDays(
    new Date().toISOString().slice(0, 10),
    120 + Math.floor(Math.random() * 400),
  );
  const taken = new Set(
    await client.listUnavailableDates(harness.id(dakar.id), { from, to: addDays(from, 30) }),
  );
  let eventDate = from;
  while (taken.has(eventDate)) eventDate = addDays(eventDate, 1);
  const request = await client.createQuoteRequest({
    providerId: harness.id(dakar.id),
    clientType: 'individual',
    eventType: 'wedding',
    eventDate,
    eventCity: 'Lyon',
    eventPostalCode: '69001',
    message: 'Bonjour, nous nous marions et cherchons un traiteur pour 120 personnes.',
  });
  const provider = harness.newClient();
  await provider.signInAsDemo(harness.id('user-saveurs-de-dakar'));
  return { client, provider, request };
}

describe('masquage des coordonnées : même résultat que rules/contactMasking.ts', () => {
  const samples = [
    'Appelez-moi au 06 12 34 56 78',
    'Mon numéro : 06.12.34.56.78 ou +33 6 12 34 56 78',
    '0612345678, 0033612345678 et 06-12-34-56-78',
    'Écrivez à awa.diallo@mail.fr ou AWA@MAIL.COM',
    'awa at mail point fr, awa (arobase) mail.fr, awa [at] mail [dot] com',
    'Le chat est à 12 € pour 250 invités, rendez-vous le 12/06/2027',
    'Code postal 75011, 3 heures, 2 500 €',
    'Rien à masquer ici.',
  ];

  it.each(samples)('« %s »', async (sample) => {
    const { data, error } = await supabaseAdminForTests()
      .rpc('mask_contact_details', { p_text: sample })
      .single<{ masked_text: string; has_masked_content: boolean }>();
    expect(error).toBeNull();
    const expected = maskContactDetails(sample);
    expect(data).toEqual({
      masked_text: expected.text,
      has_masked_content: expected.hasMaskedContent,
    });
  });
});

describe('expiration des demandes (7 jours sans réponse)', () => {
  it('une demande dont le délai est passé expire à la lecture, avec un message système', async () => {
    const { client, request } = await newRequest();
    // On recule l'échéance de la demande (clé secrète, réservée aux tests).
    const { data: updated, error } = await supabaseAdminForTests()
      .from('quote_requests')
      .update({ expires_at: new Date(Date.now() - 60_000).toISOString() })
      .eq('id', request.id)
      .select('id');
    expect(error).toBeNull();
    expect(updated).toHaveLength(1);

    const details = await client.getQuoteRequest(request.id);
    expect(details.request.status).toBe('expired');
    const messages = await client.listMessages(details.conversationId);
    expect(messages.at(-1)).toMatchObject({
      kind: 'system',
      body: 'Demande expirée : le prestataire n’a pas répondu sous 7 jours.',
    });
  });
});

describe('temps réel (Supabase Realtime)', () => {
  it('le client est prévenu quand le prestataire écrit', { timeout: 40_000 }, async () => {
    const { client, provider, request } = await newRequest();
    const { conversationId } = await client.getQuoteRequest(request.id);

    let notified = 0;
    const unsubscribe = client.subscribeToMessaging(() => notified++);
    expect(unsubscribe).toBeTypeOf('function');
    try {
      // Le canal met un instant à s'ouvrir (plus longtemps juste après le démarrage de
      // Supabase) : le prestataire écrit jusqu'à ce que le client soit prévenu.
      for (let attempt = 1; notified === 0 && attempt <= 8; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1_500));
        await provider.sendMessage(conversationId, { body: `Message en direct n° ${attempt}` });
        await new Promise((resolve) => setTimeout(resolve, 1_000));
      }
      expect(notified).toBeGreaterThan(0);
    } finally {
      unsubscribe?.();
    }
  });
});
