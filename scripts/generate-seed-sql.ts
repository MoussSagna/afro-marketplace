// Régénère supabase/seed.sql (démo : local et staging) et supabase/reference.sql (production)
// depuis le jeu de démo des mocks : `pnpm db:seed-sql`.
import { writeFileSync } from 'node:fs';
import { buildReferenceSql, buildSeedSql } from '../packages/common/src/mocks/seedSql';

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), buildSeedSql());
writeFileSync(new URL('../supabase/reference.sql', import.meta.url), buildReferenceSql());
console.log(
  'supabase/seed.sql et supabase/reference.sql régénérés. Applique le seed avec `pnpm db:reset`.',
);
