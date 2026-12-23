import { TAB_BAR_GLASS } from '../../../packages/common/src/utils/tabBar'; // le fichier seul : pas de JSX côté Node
import { expect, test, type Page } from '@playwright/test';

/**
 * Barre d'onglets du bas sur téléphone : le comportement de la `GlassTabBar` de l'app mobile
 * (valeurs partagées dans @afro/common : rond de 60 px, seuils de 40 et 8 px, 450 ms).
 */
test.skip(({ isMobile }) => !isMobile, 'barre du bas : téléphone seulement');

async function scrollToY(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
}

/**
 * La page de recherche, une fois les résultats affichés. Les tuiles de chargement allongent déjà la page : défiler
 * avant leur remplacement par les résultats peut faire remonter la page, donc redéplier la barre (test instable en CI).
 */
async function openResults(page: Page) {
  await page.goto('/recherche');
  await expect(
    page.getByRole('region', { name: 'Résultats' }).getByRole('article').first(),
  ).toBeVisible();
  await expect(page.getByRole('status', { name: 'Chargement' })).toHaveCount(0);
}

const glassWidth = (page: Page) =>
  page.getByTestId('tab-bar-glass').evaluate((el) => Math.round(el.getBoundingClientRect().width));

test('se rétracte en rond en descendant, revient en remontant', async ({ page }) => {
  await openResults(page);
  const tabs = page.getByRole('navigation', { name: 'Onglets' });
  await expect(tabs.getByRole('link', { name: 'Recherche' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const viewport = page.viewportSize()!;
  await expect(tabs).toHaveAttribute('data-collapsed', 'false');
  expect(await glassWidth(page)).toBe(viewport.width - 32);

  // Descendre : le rond (60 px) avec l'onglet actif.
  await scrollToY(page, 600);
  await scrollToY(page, 1400);
  await expect(tabs).toHaveAttribute('data-collapsed', 'true');
  await expect.poll(() => glassWidth(page)).toBe(60);
  const ball = tabs.getByRole('button', { name: 'Afficher les onglets, Recherche actif' });
  await expect(ball).toBeVisible();

  // Remonter : la barre se redéplie.
  await scrollToY(page, 1300);
  await expect(tabs).toHaveAttribute('data-collapsed', 'false');
  await expect.poll(() => glassWidth(page)).toBe(viewport.width - 32);
  await expect(tabs.getByRole('link', { name: 'Favoris' })).toBeVisible();
});

test('toucher le rond redéplie la barre ; changer d’onglet met le bon onglet actif', async ({
  page,
}) => {
  await openResults(page);
  const tabs = page.getByRole('navigation', { name: 'Onglets' });
  await scrollToY(page, 600);
  await scrollToY(page, 1400);
  await tabs.getByRole('button', { name: 'Afficher les onglets, Recherche actif' }).click();
  await expect(tabs).toHaveAttribute('data-collapsed', 'false');

  await tabs.getByRole('link', { name: 'Favoris' }).click();
  await expect(page).toHaveURL('/favoris');
  await expect(tabs.getByRole('link', { name: 'Favoris' })).toHaveAttribute('aria-current', 'page');
  await expect(tabs.getByRole('link', { name: 'Recherche' })).not.toHaveAttribute('aria-current');
});

test('la fin de la page n’est pas cachée par la barre', async ({ page }) => {
  await page.goto('/favoris');
  await expect(page.getByRole('heading', { level: 1, name: 'Favoris' })).toBeVisible();
  // 106 px réservés (TAB_BAR_SPACE, comme l'app) + la zone de sécurité (0 dans le navigateur de test).
  await expect(page.locator('body')).toHaveCSS('padding-bottom', '106px');
});

test('« réduire les animations » : change d’état sans mouvement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openResults(page);
  await scrollToY(page, 600);
  await scrollToY(page, 1400);
  await expect(page.getByRole('navigation', { name: 'Onglets' })).toHaveAttribute(
    'data-collapsed',
    'true',
  );
  // Pas de transition (450 ms sinon) : le rond est là presque aussitôt (300 ms de marge pour une machine lente).
  await expect.poll(() => glassWidth(page), { timeout: 300, intervals: [20] }).toBe(60);
});

test('thème sombre du téléphone : verre fumé, onglet actif soleil', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/favoris');
  const glass = page.getByTestId('tab-bar-glass');
  // Le voile du verre sombre, valeur partagée (@afro/common).
  await expect(glass).toHaveCSS('background-color', TAB_BAR_GLASS.dark.veil);
  await expect(
    page.getByRole('navigation', { name: 'Onglets' }).getByRole('link', { name: 'Favoris' }),
  ).toHaveCSS('color', 'rgb(243, 182, 24)');
});
