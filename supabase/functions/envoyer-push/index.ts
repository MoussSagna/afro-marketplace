// Edge Function « envoyer-push » (PR P2, 24/12/2026) : envoie les notifications push de la file `notifications`.
//
// Appelée chaque minute par la base (request_push_sending), avec le même mot de passe que `envoyer-emails`.
//
// Secrets (Supabase → Edge Functions → Secrets ; jamais dans le dépôt) :
//   ENVOI_EMAILS_SECRET   obligatoire, déjà posé pour les e-mails : le mot de passe de l'appelant
//   EXPO_ACCESS_TOKEN     facultatif : seulement si « Enhanced push security » est activé chez Expo
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis par Supabase.
//
// Toute la logique est dans ../_shared/push/ (testée avec Vitest dans packages/edge-functions).

import { createRestRpcClient } from '../_shared/emails/queue.ts';
import { createExpoSender } from '../_shared/push/expo.ts';
import { createSupabasePushQueue, processPushQueue } from '../_shared/push/queue.ts';

const env = (name: string) => Deno.env.get(name)?.trim() || undefined;

Deno.serve(async (request) => {
  const secret = env('ENVOI_EMAILS_SECRET');
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Accès refusé.' }, { status: 401 });
  }
  const db = createRestRpcClient({
    url: env('SUPABASE_URL')!,
    key: env('SUPABASE_SERVICE_ROLE_KEY')!,
  });
  try {
    const report = await processPushQueue({
      queue: createSupabasePushQueue(db),
      send: createExpoSender({ accessToken: env('EXPO_ACCESS_TOKEN') }),
    });
    console.log('envoyer-push', JSON.stringify(report));
    return Response.json(report);
  } catch (error) {
    console.error('envoyer-push', error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
});
