#!/usr/bin/env node
// Écrit sur la sortie standard les notes de la release GitHub d'une version, à partir des
// CHANGELOG.md des paquets (générés par `pnpm release:version`). Utilisé par .github/workflows/release.yml.
//
//   node scripts/release-notes.mjs 0.2.0 > notes.md
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PACKAGES, buildReleaseNotes, isVersion, parseChangelogSection } from './lib/versions.mjs';

const root = join(import.meta.dirname, '..');
const version = process.argv[2];

if (!isVersion(version)) {
  console.error('Usage : node scripts/release-notes.mjs X.Y.Z');
  process.exit(1);
}

const packages = PACKAGES.map(({ dir, label }) => {
  const path = join(root, dir, 'CHANGELOG.md');
  const entries = existsSync(path)
    ? parseChangelogSection(readFileSync(path, 'utf8'), version)
    : [];
  return { label, entries };
});

process.stdout.write(buildReleaseNotes(version, packages));
