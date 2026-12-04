import { waitForEmailTemplates } from './src/api/supabase/waitForEmailTemplates';

/**
 * globalSetup de vitest.supabase.config.ts : avant les tests, attend que Supabase local ait
 * chargé nos modèles d'emails (code à 6 chiffres). Explications dans waitForEmailTemplates.ts.
 * Les variables viennent de scripts/with-supabase-env.mjs.
 */
export default async function setup() {
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, SUPABASE_MAILPIT_URL } =
    process.env;
  // Sans variables, on laisse supabaseTestEnv() afficher son message d'erreur habituel.
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SECRET_KEY || !SUPABASE_MAILPIT_URL) {
    return;
  }
  await waitForEmailTemplates({
    url: SUPABASE_URL,
    publishableKey: SUPABASE_PUBLISHABLE_KEY,
    secretKey: SUPABASE_SECRET_KEY,
    mailpitUrl: SUPABASE_MAILPIT_URL,
  });
}
