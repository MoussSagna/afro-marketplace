import { describe, expect, it } from 'vitest';
import referenceSqlFile from '../../../../supabase/reference.sql?raw';
import seedSqlFile from '../../../../supabase/seed.sql?raw';
import { buildSeed } from './seed/buildSeed';
import {
  buildReferenceSql,
  buildSeedSql,
  SEED_SQL_REFERENCE_DATE,
  seedUuid,
  sqlText,
  sqlTimestamp,
} from './seedSql';

describe('seed SQL de Supabase', () => {
  it('supabase/seed.sql est à jour (sinon : pnpm db:seed-sql)', () => {
    expect(seedSqlFile).toBe(buildSeedSql());
  });

  it('supabase/reference.sql est à jour et ne contient que les données de référence', () => {
    expect(referenceSqlFile).toBe(buildReferenceSql());
    const tables = [...referenceSqlFile.matchAll(/insert into ([\w.]+)/g)].map((m) => m[1]);
    expect(tables).toEqual(['public.categories', 'public.cultural_origins']);
    // Jamais de compte (ni de démo) en production.
    expect(referenceSqlFile).not.toMatch(/auth\.users|demo_accounts|provider_profiles/);
    expect(referenceSqlFile.match(/on conflict \(id\) do nothing;/g)).toHaveLength(2);
  });

  it('donne un uuid stable et unique à chaque identifiant du mock', () => {
    const ids = buildSeed(SEED_SQL_REFERENCE_DATE).users.map((user) => user.id);
    const uuids = ids.map(seedUuid);
    expect(new Set(uuids).size).toBe(ids.length);
    expect(seedUuid('user-aissatou')).toBe(seedUuid('user-aissatou'));
    for (const uuid of uuids) {
      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });

  it('double les apostrophes des textes', () => {
    expect(sqlText("L'Afrique")).toBe("'L''Afrique'");
  });

  it('écrit les dates relativement à maintenant', () => {
    expect(sqlTimestamp(SEED_SQL_REFERENCE_DATE.toISOString())).toBe('now()');
    expect(sqlTimestamp('2026-12-01T11:00:00.000Z')).toBe("now() - interval '3600 seconds'");
    expect(sqlTimestamp('2026-12-02T12:00:00.000Z')).toBe("now() + interval '86400 seconds'");
  });
});
