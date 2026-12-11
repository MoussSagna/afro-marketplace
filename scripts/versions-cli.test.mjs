// Tests fonctionnels : lance les vrais scripts sur une copie du dépôt dans un dossier temporaire.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { PACKAGES } from './lib/versions.mjs';

const repo = join(import.meta.dirname, '..');
let dir;

function writePackage(pkgDir, version) {
  mkdirSync(join(dir, pkgDir), { recursive: true });
  writeFileSync(join(dir, pkgDir, 'package.json'), JSON.stringify({ name: pkgDir, version }));
}

function run(script, ...args) {
  return spawnSync(process.execPath, [join(dir, 'scripts', script), ...args], { encoding: 'utf8' });
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'wenzee-versions-'));
  cpSync(join(repo, 'scripts'), join(dir, 'scripts'), { recursive: true });
  for (const { dir: pkgDir } of PACKAGES) writePackage(pkgDir, '0.2.0');
  // Le vrai app.json, mais avec une version plus ancienne que celle des paquets (quelle que soit la version du dépôt).
  const appJson = readFileSync(join(repo, 'apps/mobile/app.json'), 'utf8');
  writeFileSync(
    join(dir, 'apps/mobile/app.json'),
    appJson.replace(/"version": "[^"]+"/, '"version": "0.1.0"'),
  );
});

afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('sync-versions.mjs', () => {
  it('--check échoue tant que app.json n’a pas la version des paquets', () => {
    const result = run('sync-versions.mjs', '--check');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /app\.json est en .*, les paquets en 0\.2\.0/);
  });

  it('recopie la version dans app.json, puis --check passe', () => {
    const before = readFileSync(join(dir, 'apps/mobile/app.json'), 'utf8');
    assert.equal(run('sync-versions.mjs').status, 0);
    const after = readFileSync(join(dir, 'apps/mobile/app.json'), 'utf8');
    assert.equal(JSON.parse(after).expo.version, '0.2.0');
    // Seule la ligne de la version change : le reste du fichier est identique.
    assert.equal(after, before.replace(/"version": "[^"]+"/, '"version": "0.2.0"'));
    assert.equal(run('sync-versions.mjs', '--check').status, 0);
  });

  it('échoue si deux paquets n’ont pas la même version', () => {
    writePackage('packages/config', '0.1.0');
    const result = run('sync-versions.mjs');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /pas tous la même version/);
  });
});

describe('release-notes.mjs', () => {
  it('assemble les notes à partir des CHANGELOG.md des paquets', () => {
    writeFileSync(
      join(dir, 'apps/web/CHANGELOG.md'),
      '# @afro/web\n\n## 0.2.0\n\n### Minor Changes\n\n- abc1234: Ajoute la page Favoris\n',
    );
    writeFileSync(
      join(dir, 'apps/mobile/CHANGELOG.md'),
      '# @afro/mobile\n\n## 0.2.0\n\n### Patch Changes\n\n- Corrige le bouton retour\n- Updated dependencies\n  - @afro/common@0.2.0\n',
    );
    const notes = execFileSync(
      process.execPath,
      [join(dir, 'scripts/release-notes.mjs'), '0.2.0'],
      {
        encoding: 'utf8',
      },
    );
    assert.match(notes, /## Nouveautés\n\n- Ajoute la page Favoris \(Site\)/);
    assert.match(
      notes,
      /## Corrections et améliorations\n\n- Corrige le bouton retour \(App mobile\)/,
    );
    assert.doesNotMatch(notes, /Updated dependencies/);
  });

  it('refuse un numéro de version invalide', () => {
    const result = run('release-notes.mjs', 'v1');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Usage/);
  });
});
