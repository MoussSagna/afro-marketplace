// Tests unitaires des fonctions de version : `pnpm test:scripts` (lanceur de tests intégré à Node).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildReleaseNotes,
  commonVersion,
  getExpoVersion,
  isVersion,
  parseChangelogSection,
  setExpoVersion,
} from './versions.mjs';

const WEB_CHANGELOG = `# @afro/web

## 0.3.0

### Patch Changes

- 1a2b3c4: Corrige l'affichage des prix

## 0.2.0

### Minor Changes

- 9f8e7d6: Ajoute la page Favoris
- Ajoute le filtre par ville
  sur la page de recherche

### Patch Changes

- Updated dependencies [9f8e7d6]
  - @afro/common@0.2.0

## 0.1.1

### Patch Changes

- Ancienne correction
`;

describe('isVersion', () => {
  it('accepte X.Y.Z et les préversions', () => {
    assert.equal(isVersion('0.1.0'), true);
    assert.equal(isVersion('12.0.3-beta.1'), true);
  });
  it('refuse le reste', () => {
    assert.equal(isVersion('v0.1.0'), false);
    assert.equal(isVersion('0.1'), false);
    assert.equal(isVersion(undefined), false);
  });
});

describe('commonVersion', () => {
  it('renvoie la version commune', () => {
    assert.equal(
      commonVersion([
        { name: '@afro/web', version: '0.2.0' },
        { name: '@afro/mobile', version: '0.2.0' },
      ]),
      '0.2.0',
    );
  });
  it('échoue si les versions diffèrent, en citant les paquets', () => {
    assert.throws(
      () =>
        commonVersion([
          { name: '@afro/web', version: '0.2.0' },
          { name: '@afro/mobile', version: '0.1.0' },
        ]),
      /@afro\/web@0\.2\.0, @afro\/mobile@0\.1\.0/,
    );
  });
  it('échoue sur une version invalide ou une liste vide', () => {
    assert.throws(() => commonVersion([{ name: 'a', version: 'abc' }]), /Version invalide/);
    assert.throws(() => commonVersion([]), /Aucun paquet/);
  });
});

describe('setExpoVersion / getExpoVersion', () => {
  const appJson = `${JSON.stringify({ expo: { name: 'Wenzee', version: '0.1.0', ios: { buildNumber: '7' } } }, null, 2)}\n`;

  it('remplace la version sans toucher au reste (numéro de build compris)', () => {
    const result = setExpoVersion(appJson, '0.2.0');
    assert.equal(getExpoVersion(result), '0.2.0');
    assert.equal(JSON.parse(result).expo.ios.buildNumber, '7');
    assert.equal(result, appJson.replace('"0.1.0"', '"0.2.0"'));
  });
  it('refuse une version invalide ou un fichier sans « expo »', () => {
    assert.throws(() => setExpoVersion(appJson, '2'), /Version invalide/);
    assert.throws(() => setExpoVersion('{}', '0.2.0'), /expo/);
  });
});

describe('parseChangelogSection', () => {
  it('lit les changements de la version demandée, sans identifiant de commit ni « Updated dependencies »', () => {
    assert.deepEqual(parseChangelogSection(WEB_CHANGELOG, '0.2.0'), [
      { type: 'minor', text: 'Ajoute la page Favoris' },
      { type: 'minor', text: 'Ajoute le filtre par ville\n  sur la page de recherche' },
    ]);
    assert.deepEqual(parseChangelogSection(WEB_CHANGELOG, '0.3.0'), [
      { type: 'patch', text: "Corrige l'affichage des prix" },
    ]);
  });
  it('renvoie une liste vide pour une version absente ou sans changement', () => {
    assert.deepEqual(parseChangelogSection(WEB_CHANGELOG, '9.9.9'), []);
    assert.deepEqual(
      parseChangelogSection('# @afro/config\n\n## 0.2.0\n\nNo changes in this release.\n', '0.2.0'),
      [],
    );
  });
});

describe('buildReleaseNotes', () => {
  it('regroupe par type, sans doublon, en citant les paquets concernés', () => {
    const notes = buildReleaseNotes('0.2.0', [
      {
        label: 'Site',
        entries: [
          { type: 'minor', text: 'Ajoute la page Favoris' },
          { type: 'patch', text: 'Corrige le pied de page' },
        ],
      },
      { label: 'App mobile', entries: [{ type: 'major', text: 'Nouvelle navigation' }] },
      { label: 'Code partagé', entries: [{ type: 'minor', text: 'Ajoute la page Favoris' }] },
      { label: 'Configuration', entries: [] },
    ]);
    assert.equal(
      notes,
      `Version 0.2.0 de Wenzee.

## Changements majeurs

- Nouvelle navigation (App mobile)

## Nouveautés

- Ajoute la page Favoris (Site, Code partagé)

## Corrections et améliorations

- Corrige le pied de page (Site)
`,
    );
  });
  it('donne un texte par défaut quand il n’y a aucune note', () => {
    assert.match(
      buildReleaseNotes('0.1.0', [{ label: 'Site', entries: [] }]),
      /Aucune note de changement/,
    );
  });
});
