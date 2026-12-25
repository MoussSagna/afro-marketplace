/*
 * Le passage complet de l'Edge Function contre Supabase LOCAL (pnpm test:supabase) : la vraie file
 * (fonctions SQL claim_notification_emails / record_notification_email), un faux envoi à la place de Brevo.
 */
import { createClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import {
  createSupabaseEmailQueue,
  type OutgoingEmail,
  processEmailQueue,
} from '../../../supabase/functions/_shared/emails/queue.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    supabase: { url?: string; secretKey?: string };
  }
}

const AISSATOU = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';
const { url, secretKey } = inject('supabase');
if (!url || !secretKey) {
  throw new Error(
    'Lance ces tests avec « pnpm test:supabase » à la racine (Supabase local démarré).',
  );
}
const admin = createClient(url, secretKey, { auth: { persistSession: false } });
const queue = createSupabaseEmailQueue({ rpc: (fn, args) => admin.rpc(fn, args) });
const ids: string[] = [];

async function addNotification(): Promise<string> {
  const { data, error } = await admin
    .from('notifications')
    .insert({
      user_id: AISSATOU,
      type: 'new_quote',
      payload: { quoteRequestId: 'r-1', providerName: 'Saveurs de Dakar', totalAmount: 100000 },
      email_status: 'pending',
    })
    .select('id')
    .single();
  if (error) throw error;
  ids.push(data.id);
  return data.id;
}

async function statusOf(id: string) {
  const { data, error } = await admin
    .from('notifications')
    .select('email_status, email_attempts, email_sent_at, email_error')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

describe('envoi des e-mails contre Supabase local', () => {
  let aissatouEmail = '';

  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.getUserById(AISSATOU);
    if (error) throw error;
    aissatouEmail = data.user.email ?? '';
    // Les autres tests (demandes, devis…) ont rempli la file : on la vide pour ne voir que nos lignes.
    const drained = await admin
      .from('notifications')
      .update({ email_status: 'disabled' })
      .eq('email_status', 'pending');
    if (drained.error) throw drained.error;
  });

  afterAll(async () => {
    if (ids.length) await admin.from('notifications').delete().in('id', ids);
  });

  it('prend la notification, envoie l’e-mail à la bonne adresse et la marque envoyée', async () => {
    const id = await addNotification();
    const sent: OutgoingEmail[] = [];
    await processEmailQueue({
      queue,
      send: async (email) => {
        sent.push(email);
        return { ok: true };
      },
      siteUrl: 'https://wenzee.test',
      // Aïssatou est un compte de démo (@example.com) : on lève le filtre pour ce test seulement.
      ignoredDomains: [],
    });

    const mine = sent.filter((email) => email.html.includes('/espace/demandes/r-1'));
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({
      to: { email: aissatouEmail, name: 'Aïssatou' },
      subject: 'Saveurs de Dakar t’a envoyé un devis',
    });
    expect(await statusOf(id)).toMatchObject({
      email_status: 'sent',
      email_attempts: 1,
      email_error: null,
    });
  });

  it('erreur passagère : reste dans la file, avec l’erreur notée', async () => {
    const id = await addNotification();
    await processEmailQueue({
      queue,
      send: async () => ({ ok: false, permanent: false, error: 'Brevo 503' }),
      siteUrl: 'https://wenzee.test',
      ignoredDomains: [],
    });
    expect(await statusOf(id)).toMatchObject({
      email_status: 'pending',
      email_attempts: 1,
      email_error: 'Brevo 503',
    });
  });

  it('par défaut, les comptes de démo ne reçoivent rien', async () => {
    const id = await addNotification();
    let calls = 0;
    await processEmailQueue({
      queue,
      send: async () => {
        calls += 1;
        return { ok: true };
      },
      siteUrl: 'https://wenzee.test',
    });
    expect(await statusOf(id)).toMatchObject({ email_status: 'disabled' });
    expect(aissatouEmail.endsWith('@example.com')).toBe(true);
    expect(calls).toBe(0);
  });

  it('l’e-mail du lundi : de la checklist d’Aïssatou à sa boîte mail', async () => {
    // Le prochain lundi à 8 h à Paris (7 h UTC en hiver, 6 h en été : la base accepte celle des deux qui convient).
    const monday = new Date();
    monday.setUTCDate(monday.getUTCDate() + ((8 - monday.getUTCDay()) % 7 || 7));
    let queued = 0;
    for (const hour of [6, 7]) {
      monday.setUTCHours(hour, 0, 0, 0);
      const { data, error } = await admin.rpc('queue_weekly_task_emails', {
        p_now: monday.toISOString(),
      });
      if (error) throw error;
      queued += data as number;
    }
    expect(queued).toBeGreaterThan(0);
    const rows = await admin.from('notifications').select('id').eq('type', 'weekly_tasks');
    ids.push(...(rows.data ?? []).map((row) => row.id as string));

    const sent: OutgoingEmail[] = [];
    await processEmailQueue({
      queue,
      send: async (email) => {
        sent.push(email);
        return { ok: true };
      },
      siteUrl: 'https://wenzee.test',
      ignoredDomains: [],
    });
    const mine = sent.filter((e) => e.tag === 'weekly_tasks' && e.to.email === aissatouEmail);
    expect(mine).toHaveLength(1);
    expect(mine[0]?.subject).toMatch(/^Cette semaine : \d+ choses? pour /);
    expect(mine[0]?.text).toContain('Bonjour Aïssatou');
    expect(mine[0]?.text).toContain('- Réserver le traiteur (Dès que possible)');
    expect(mine[0]?.text).not.toMatch(/undefined|NaN/);
  });
});
