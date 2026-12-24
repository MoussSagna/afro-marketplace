import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * Garde-fou : lit le code des écrans et vérifie que chaque `<Pressable>` écrit à la main
 * - dit ce qu'il est aux lecteurs d'écran (`accessibilityRole`) ;
 * - fait au moins 44 pt de haut (`h-11`), ou agrandit sa zone tactile (`hitSlop`).
 */
const ROOT = join(__dirname, '../..');

function screens(folder: string): string[] {
  return readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
    .map((file) => join(ROOT, folder, file));
}

/** Les attributs de chaque balise `<Pressable …>` : jusqu'au « > » qui n'est pas dans des accolades. */
function pressables(code: string): { line: number; props: string }[] {
  return [...code.matchAll(/<Pressable\b/g)].map(({ index }) => {
    let depth = 0;
    let end = index;
    for (; end < code.length; end++) {
      if (code[end] === '{') depth++;
      else if (code[end] === '}') depth--;
      else if (code[end] === '>' && depth === 0) break;
    }
    return { line: code.slice(0, index).split('\n').length, props: code.slice(index, end) };
  });
}

const all = [...screens('src'), ...screens('app')].flatMap((file) =>
  pressables(readFileSync(file, 'utf8')).map(({ line, props }) => ({
    where: `${relative(ROOT, file)}:${line}`,
    props,
  })),
);

describe('accessibilité des boutons', () => {
  it('trouve bien les boutons de l’app', () => expect(all.length).toBeGreaterThan(100));

  it('chaque Pressable a un rôle', () => {
    const missing = all.filter(({ props }) => !props.includes('accessibilityRole'));
    expect(missing.map(({ where }) => where)).toEqual([]);
  });

  it('chaque Pressable de hauteur fixe se touche sur 44 pt', () => {
    const tooSmall = all.filter(({ props }) => {
      const height = /(?<![\w-])h-(\d+(?:\.\d+)?)\b/.exec(props)?.[1];
      return height !== undefined && Number(height) < 11 && !props.includes('hitSlop');
    });
    expect(tooSmall.map(({ where }) => where)).toEqual([]);
  });
});
