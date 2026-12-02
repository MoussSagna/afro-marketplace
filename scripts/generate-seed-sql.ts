// Régénère supabase/seed.sql depuis le jeu de démo des mocks : `pnpm db:seed-sql`.
import { writeFileSync } from 'node:fs';
import { buildSeedSql } from '../packages/common/src/mocks/seedSql';

const target = new URL('../supabase/seed.sql', import.meta.url);
writeFileSync(target, buildSeedSql());
console.log('supabase/seed.sql régénéré. Applique-le avec `pnpm db:reset`.');
