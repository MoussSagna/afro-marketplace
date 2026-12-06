#!/usr/bin/env node
// Recopie la version commune des paquets (mode « fixed » de Changesets) dans apps/mobile/app.json.
//
//   node scripts/sync-versions.mjs          → écrit la version dans app.json (lancé par `pnpm release:version`)
//   node scripts/sync-versions.mjs --check  → échoue si une version diffère (lancé par la CI)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  APP_JSON,
  PACKAGES,
  commonVersion,
  getExpoVersion,
  setExpoVersion,
} from './lib/versions.mjs';

const root = join(import.meta.dirname, '..');
const check = process.argv.includes('--check');

try {
  const packages = PACKAGES.map(({ dir }) =>
    JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8')),
  );
  const version = commonVersion(packages);
  const appJsonPath = join(root, APP_JSON);
  const appJson = readFileSync(appJsonPath, 'utf8');
  const current = getExpoVersion(appJson);

  if (check) {
    if (current !== version) {
      throw new Error(
        `${APP_JSON} est en ${current}, les paquets en ${version}. Lance « node scripts/sync-versions.mjs ».`,
      );
    }
    console.log(`Versions alignées : ${version}.`);
  } else if (current === version) {
    console.log(`${APP_JSON} est déjà en ${version}.`);
  } else {
    writeFileSync(appJsonPath, setExpoVersion(appJson, version));
    console.log(`${APP_JSON} : ${current} → ${version}.`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
