// Edge Function « envoyer-emails » (PR E2, 19/12/2026) : envoie les e-mails de la file `notifications`.
//
// Appelée chaque minute par la base (tâche planifiée, PR E3), ou à la main pour essayer :
//   curl -X POST "$SUPABASE_URL/functions/v1/envoyer-emails" -H "Authorization: Bearer $ENVOI_EMAILS_SECRET"
//
// Secrets (Supabase → Edge Functions → Secrets ; jamais dans le dépôt) :
//   ENVOI_EMAILS_SECRET   obligatoire : le mot de passe que l'appelant doit donner
//   BREVO_API_KEY         la clé Brevo ; ABSENTE = simulation : rien n'est pris ni envoyé
//   EMAILS_EXPEDITEUR     l'adresse d'envoi, validée dans Brevo (ex. bonjour@wenzee.fr)
//   EMAILS_EXPEDITEUR_NOM le nom affiché (« Wenzee » par défaut)
//   SITE_URL              l'adresse du site, pour les liens (ex. https://afromarket-delta.vercel.app)
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis par Supabase.
//
// Toute la logique est dans ../_shared/emails/ (testée avec Vitest dans packages/edge-functions).

import { createBrevoSender } from '../_shared/emails/brevo.ts';
import {
  createRestRpcClient,
  createSupabaseEmailQueue,
  processEmailQueue,
} from '../_shared/emails/queue.ts';

const env = (name: string) => Deno.env.get(name)?.trim() || undefined;

Deno.serve(async (request) => {
  const secret = env('ENVOI_EMAILS_SECRET');
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Accès refusé.' }, { status: 401 });
  }

  const apiKey = env('BREVO_API_KEY');
  const senderEmail = env('EMAILS_EXPEDITEUR');
  const siteUrl = env('SITE_URL');
  if (!apiKey || !senderEmail || !siteUrl) {
    // Simulation : tant que Brevo n'est pas réglé, la file attend (48 h au plus, voir la migration).
    return Response.json({
      mode: 'simulation',
      manque: [
        !apiKey && 'BREVO_API_KEY',
        !senderEmail && 'EMAILS_EXPEDITEUR',
        !siteUrl && 'SITE_URL',
      ].filter(Boolean),
    });
  }

  const db = createRestRpcClient({
    url: env('SUPABASE_URL')!,
    key: env('SUPABASE_SERVICE_ROLE_KEY')!,
  });
  try {
    const report = await processEmailQueue({
      queue: createSupabaseEmailQueue(db),
      send: createBrevoSender({
        apiKey,
        sender: { email: senderEmail, name: env('EMAILS_EXPEDITEUR_NOM') ?? 'Wenzee' },
      }),
      siteUrl,
    });
    console.log('envoyer-emails', JSON.stringify(report));
    return Response.json({ mode: 'envoi', ...report });
  } catch (error) {
    console.error('envoyer-emails', error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
});
