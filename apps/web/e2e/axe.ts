import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/**
 * Accessibilité : axe-core analyse chaque page clé (contrastes, libellés, titres, rôles ARIA…).
 * On vise zéro violation « serious » ou « critical » (WCAG 2.1 AA).
 */
export async function expectNoSeriousViolations(page: Page) {
  // On attend la fin des fondus d'apparition (motion) : en plein fondu, axe mesurerait
  // des contrastes trop faibles qui n'existent pas une fois la page affichée.
  // (Écrit en texte : ce code s'exécute dans le navigateur, pas dans Node.)
  await page.waitForFunction("document.getAnimations().every((a) => a.playState !== 'running')");
  await page.waitForTimeout(600);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .exclude('[data-mobile-tab-bar]')
    .analyze();
  // La barre d'onglets du bas (téléphone) est un verre translucide à 45 %, comme dans l'app (choix de Mouss,
  // 06/12/2026) : le contraste de ses libellés dépend de ce qui passe derrière. Elle est auditée à part, avec
  // toutes les règles sauf le contraste.
  const tabBar = (await page.locator('[data-mobile-tab-bar]').count())
    ? await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .include('[data-mobile-tab-bar]')
        .disableRules(['color-contrast'])
        .analyze()
    : { violations: [] };
  const serious = [...results.violations, ...tabBar.violations].filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    serious.map(
      (v) => `${v.id} : ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
    ),
  ).toEqual([]);
}
