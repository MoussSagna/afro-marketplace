// Lance une commande avec l'adresse et la clé publique du Supabase LOCAL dans
// SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY (lues dans `supabase status`).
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
  },
});
process.exit(result.status ?? 1);
