import { createClient } from '@supabase/supabase-js';
import { seedUuid } from '../../mocks/seedSql';
import { addDays } from '../../utils/dates';
import type { ContractHarness } from '../contract/harness';
import { createSupabase, createSupabaseApiClient } from './createSupabaseApiClient';
import { supabaseTestEnv } from './testConfig';

interface MailpitSummary {
  ID: string;
}

/**
 * Le harnais des tests de contrat pour Supabase LOCAL (`pnpm db:start`).
 * Les codes à 6 chiffres sont lus dans la boîte mail locale (Mailpit).
 */
export function setupSupabaseHarness(): ContractHarness {
  const env = supabaseTestEnv();
  const readCodes = new Set<string>();

  async function newestUnreadMessage(email: string): Promise<string | undefined> {
    const query = encodeURIComponent(`to:"${email}"`);
    const response = await fetch(`${env.mailpitUrl}/api/v1/search?query=${query}&limit=20`);
    const { messages } = (await response.json()) as { messages: MailpitSummary[] };
    // Mailpit liste les emails du plus récent au plus ancien.
    return messages.find((message) => !readCodes.has(message.ID))?.ID;
  }

  return {
    newClient: () => createSupabaseApiClient(createSupabase(env, { persistSession: false })),
    id: seedUuid,
    unknownUserId: () => crypto.randomUUID(),
    async lastCode(email) {
      for (let attempt = 0; attempt < 50; attempt++) {
        const id = await newestUnreadMessage(email);
        if (id) {
          readCodes.add(id);
          const response = await fetch(`${env.mailpitUrl}/api/v1/message/${id}`);
          const { Text } = (await response.json()) as { Text: string };
          const code = /\b(\d{6})\b/.exec(Text)?.[1];
          if (!code) throw new Error(`Pas de code dans l’email : ${Text}`);
          return code;
        }
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
      throw new Error(`Aucun nouvel email pour ${email}`);
    },
    // Supabase local n'envoie pas deux emails à la même adresse dans la même seconde.
    beforeResend: () => new Promise((resolve) => setTimeout(resolve, 1100)),
    async backdateBooking(bookingId) {
      const yesterday = addDays(new Date().toISOString().slice(0, 10), -1);
      const { error } = await supabaseAdminForTests()
        .from('bookings')
        .update({ event_date: yesterday })
        .eq('id', bookingId);
      if (error) throw new Error(error.message);
    },
    async deleteReview(reviewId) {
      // Le trigger recalcule la note du prestataire (règle n° 8).
      const { error } = await supabaseAdminForTests().from('reviews').delete().eq('id', reviewId);
      if (error) throw new Error(error.message);
    },
  };
}

/** Un client « admin » (clé secrète LOCALE) pour préparer un cas de test, hors API. */
export function supabaseAdminForTests() {
  const env = supabaseTestEnv();
  return createClient(env.url, env.secretKey, { auth: { persistSession: false } });
}
