// Lance une commande avec l'adresse et les clés du Supabase LOCAL dans des variables
// SUPABASE_… (lues dans `supabase status`).
// Exemple : node scripts/with-supabase-env.mjs pnpm --filter @afro/common test:supabase
import { execFileSync, spawnSync } from 'node:child_process';

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error('Usage : node scripts/with-supabase-env.mjs <commande> [arguments…]');
  process.exit(1);
}

let status;
try {
  const output = execFileSync('pnpm', ['exec', 'supabase', 'status', '-o', 'json'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  status = JSON.parse(output);
} catch {
  console.error('Supabase local ne tourne pas. Lance d’abord `pnpm db:start` (Docker requis).');
  process.exit(1);
}

const result = spawnSync(command, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    SUPABASE_URL: status.API_URL,
    SUPABASE_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY,
    // Clé secrète du Supabase LOCAL seulement (valeur publique de démo) : les tests s'en
    // servent pour préparer des cas (ex. suspendre un compte). Jamais une vraie clé ici.
    SUPABASE_SECRET_KEY: status.SECRET_KEY,
    // Boîte mail locale (Mailpit) : les tests y lisent les codes à 6 chiffres.
    SUPABASE_MAILPIT_URL: status.MAILPIT_URL,
  },
});
process.exit(result.status ?? 1);
