/**
 * Préparation globale des tests `*.supabase.test.ts` (appelée par vitest.supabase.setup.ts).
 *
 * Pourquoi : au démarrage de Supabase local, le service d'authentification (GoTrue) télécharge nos
 * modèles d'emails (supabase/templates/*.html, ceux qui contiennent le code à 6 chiffres) auprès
 * de la passerelle Kong. Si Kong n'est pas encore prêt, le téléchargement échoue (« connection
 * refused ») et GoTrue garde son modèle PAR DÉFAUT (un lien, pas de code) jusqu'au prochain essai,
 * environ 10 secondes plus tard. Des tests lancés dans cette fenêtre échouaient au hasard avec
 * « Pas de code dans l'email ».
 *
 * Ici, on inscrit un compte « sonde » jusqu'à recevoir un email qui contient bien un code (puis on
 * vérifie aussi l'email de mot de passe oublié), et on efface la sonde avant de lancer les tests.
 */
import { createClient } from '@supabase/supabase-js';

const PROBE_PASSWORD = 'Sonde2026!';
const TIMEOUT_MS = 60_000;

export interface ProbeEnv {
  url: string;
  publishableKey: string;
  secretKey: string;
  mailpitUrl: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Le texte du dernier email reçu par `email` après `known` (identifiants déjà vus), sinon undefined. */
async function newEmailText(env: ProbeEnv, email: string, known: Set<string>) {
  const query = encodeURIComponent(`to:"${email}"`);
  const response = await fetch(`${env.mailpitUrl}/api/v1/search?query=${query}&limit=20`);
  const { messages } = (await response.json()) as { messages: { ID: string }[] };
  const id = messages.find((message) => !known.has(message.ID))?.ID;
  if (!id) return undefined;
  known.add(id);
  const message = await fetch(`${env.mailpitUrl}/api/v1/message/${id}`);
  return ((await message.json()) as { Text: string }).Text;
}

/** Attend le prochain email de `email` (au plus 10 s) et dit s'il contient un code à 6 chiffres. */
async function nextEmailHasCode(env: ProbeEnv, email: string, known: Set<string>) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const text = await newEmailText(env, email, known);
    if (text !== undefined) return /\b\d{6}\b/.test(text);
    await sleep(200);
  }
  return false;
}

export async function waitForEmailTemplates(env: ProbeEnv, timeoutMs = TIMEOUT_MS) {
  const admin = createClient(env.url, env.secretKey, { auth: { persistSession: false } });
  const anon = createClient(env.url, env.publishableKey, { auth: { persistSession: false } });
  const deadline = Date.now() + timeoutMs;
  const userIds: string[] = [];
  const emails: string[] = [];

  try {
    for (const kind of ['confirmation', 'recovery'] as const) {
      for (;;) {
        if (Date.now() > deadline) {
          throw new Error(
            `Supabase local n'a pas chargé le modèle d'email « ${kind} » (code à 6 chiffres) ` +
              `en ${timeoutMs / 1000} s. Vérifie supabase/templates/ et relance \`pnpm db:start\`.`,
          );
        }
        // Une adresse neuve à chaque essai : Supabase refuse deux emails à la même adresse
        // dans la même seconde, et un compte déjà inscrit ne reçoit plus d'email de confirmation.
        const email = `sonde-${kind}-${crypto.randomUUID()}@example.com`;
        emails.push(email);
        const known = new Set<string>();
        const { data, error } = await anon.auth.signUp({ email, password: PROBE_PASSWORD });
        if (error) throw new Error(`Sonde d'inscription refusée : ${error.message}`);
        if (data.user) userIds.push(data.user.id);

        let ok = await nextEmailHasCode(env, email, known);
        if (ok && kind === 'recovery') {
          const reset = await anon.auth.resetPasswordForEmail(email);
          if (reset.error)
            throw new Error(`Sonde « mot de passe oublié » refusée : ${reset.error.message}`);
          ok = await nextEmailHasCode(env, email, known);
        }
        if (ok) break;
        await sleep(2_000);
      }
    }
  } finally {
    // On ne laisse rien derrière : ni comptes sondes, ni emails dans la boîte locale.
    for (const id of userIds) await admin.auth.admin.deleteUser(id);
    for (const email of emails) {
      const query = encodeURIComponent(`to:"${email}"`);
      await fetch(`${env.mailpitUrl}/api/v1/search?query=${query}`, { method: 'DELETE' });
    }
  }
}
