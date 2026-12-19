// Fonctions pures autour des numéros de version (Changesets, mode « fixed »).
// Testées par `pnpm test:scripts` (scripts/lib/versions.test.mjs) ; utilisées par
// scripts/sync-versions.mjs et scripts/release-notes.mjs.

/** Les paquets du dépôt qui portent la version commune, et leur nom lisible dans les notes de version. */
export const PACKAGES = [
  { dir: 'apps/web', label: 'Site' },
  { dir: 'apps/mobile', label: 'App mobile' },
  { dir: 'packages/common', label: 'Code partagé' },
  { dir: 'packages/config', label: 'Configuration' },
  { dir: 'packages/edge-functions', label: 'Edge Functions (tests)' },
];

/** Fichier de configuration Expo, dont `expo.version` est la version affichée dans les stores. */
export const APP_JSON = 'apps/mobile/app.json';

const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/** Vérifie qu'une chaîne est un numéro de version « X.Y.Z » (éventuellement « X.Y.Z-beta.1 »). */
export function isVersion(value) {
  return typeof value === 'string' && SEMVER.test(value);
}

/**
 * Renvoie la version commune des paquets, ou lève une erreur si elles diffèrent
 * (ce qui ne doit pas arriver en mode « fixed »).
 * @param {Array<{ name: string, version: string }>} packages
 */
export function commonVersion(packages) {
  if (packages.length === 0) throw new Error('Aucun paquet à comparer.');
  const versions = new Set(packages.map((p) => p.version));
  if (versions.size > 1) {
    const detail = packages.map((p) => `${p.name}@${p.version}`).join(', ');
    throw new Error(`Les paquets n'ont pas tous la même version : ${detail}.`);
  }
  const [version] = versions;
  if (!isVersion(version)) throw new Error(`Version invalide : « ${version} ».`);
  return version;
}

/**
 * Recopie la version dans le contenu de app.json (texte JSON), sans toucher au reste.
 * Le numéro de build (buildNumber / versionCode) reste géré par EAS.
 * @returns {string} le nouveau contenu, terminé par un retour à la ligne
 */
export function setExpoVersion(appJsonText, version) {
  if (!isVersion(version)) throw new Error(`Version invalide : « ${version} ».`);
  const config = JSON.parse(appJsonText);
  if (!config.expo) throw new Error('app.json ne contient pas de clé « expo ».');
  config.expo.version = version;
  return `${JSON.stringify(config, null, 2)}\n`;
}

/** Lit la version de app.json (texte JSON). */
export function getExpoVersion(appJsonText) {
  return JSON.parse(appJsonText).expo?.version;
}

/** Les types de changement de Changesets, dans l'ordre des notes, avec leur titre en français. */
const CHANGE_TYPES = [
  { type: 'major', heading: 'Changements majeurs', changelog: 'Major Changes' },
  { type: 'minor', heading: 'Nouveautés', changelog: 'Minor Changes' },
  { type: 'patch', heading: 'Corrections et améliorations', changelog: 'Patch Changes' },
];

/**
 * Lit, dans un CHANGELOG.md écrit par Changesets, les changements d'une version.
 * Ignore les lignes « Updated dependencies » qu'ajoute le mode « fixed » et l'identifiant
 * de commit en tête des puces (« abc1234: »).
 * @returns {Array<{ type: 'major' | 'minor' | 'patch', text: string }>}
 */
export function parseChangelogSection(changelog, version) {
  const lines = changelog.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${version}`);
  if (start === -1) return [];
  let end = lines.findIndex((line, i) => i > start && /^## /.test(line));
  if (end === -1) end = lines.length;

  const entries = [];
  let type = null;
  let current = null;
  for (const line of lines.slice(start + 1, end)) {
    const heading = /^### (.+)$/.exec(line);
    if (heading) {
      type = CHANGE_TYPES.find((t) => t.changelog === heading[1].trim())?.type ?? null;
      current = null;
      continue;
    }
    if (/^- /.test(line)) {
      current = null;
      if (type === null || /^- Updated dependencies/.test(line)) continue;
      current = { type, text: line.replace(/^- ([0-9a-f]{7,40}: )?/, '').trim() };
      entries.push(current);
      continue;
    }
    // Suite d'une puce sur plusieurs lignes (indentée) : on la rattache à la puce en cours.
    if (current && /^\s+\S/.test(line)) current.text += `\n  ${line.trim()}`;
    else if (line.trim() !== '') current = null;
  }
  return entries;
}

/**
 * Assemble les notes de la release GitHub : les changements de tous les paquets, regroupés par type,
 * sans doublon (un même changement listé pour plusieurs paquets n'apparaît qu'une fois).
 * @param {string} version
 * @param {Array<{ label: string, entries: Array<{ type: string, text: string }> }>} packages
 */
export function buildReleaseNotes(version, packages) {
  const sections = [];
  for (const { type, heading } of CHANGE_TYPES) {
    /** @type {Map<string, string[]>} texte → paquets concernés */
    const byText = new Map();
    for (const { label, entries } of packages) {
      for (const entry of entries) {
        if (entry.type !== type) continue;
        const labels = byText.get(entry.text) ?? [];
        if (!labels.includes(label)) labels.push(label);
        byText.set(entry.text, labels);
      }
    }
    if (byText.size === 0) continue;
    const bullets = [...byText].map(([text, labels]) => `- ${text} (${labels.join(', ')})`);
    sections.push(`## ${heading}\n\n${bullets.join('\n')}`);
  }
  if (sections.length === 0) {
    return `Version ${version} de Wenzee.\n\nAucune note de changement pour cette version.\n`;
  }
  return `Version ${version} de Wenzee.\n\n${sections.join('\n\n')}\n`;
}
