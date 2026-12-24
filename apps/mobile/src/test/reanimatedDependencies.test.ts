import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import ts from 'typescript';

/**
 * Garde-fou : Reanimated 4 trouve seul les dépendances de ses hooks. Lui en donner affiche « Dependencies should only
 * be used on the web… » sur le téléphone. Sous Jest, Reanimated est faux et ne dit rien : on lit donc le code, le
 * nôtre et celui des panneaux du bas (corrigé par `patches/@gorhom__bottom-sheet…`).
 */
const SHEET = dirname(require.resolve('@gorhom/bottom-sheet/package.json'));

/** Le nombre d'arguments attendus, sans les dépendances. */
const HOOKS: Record<string, number> = {
  useAnimatedStyle: 1,
  useAnimatedProps: 1,
  useDerivedValue: 1,
  useAnimatedScrollHandler: 1,
  useAnimatedReaction: 2,
};

function callsWithDependencies(file: string): string[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const expected = HOOKS[node.expression.getText(source)];
      if (expected !== undefined && node.arguments.length > expected) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        found.push(`${file}:${line + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

it.each([
  ["l'app", join(__dirname, '..')],
  ['les panneaux du bas', join(SHEET, 'src')],
])('aucune dépendance donnée à Reanimated : %s', (_name, folder) => {
  const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(
    // `.webx` : version web, jamais chargée sur le téléphone.
    (file) => /\.tsx?$/.test(file) && !/\.(test|webx)\./.test(file),
  );
  expect(files.length).toBeGreaterThan(50);
  expect(files.flatMap((file) => callsWithDependencies(join(folder, file)))).toEqual([]);
});
