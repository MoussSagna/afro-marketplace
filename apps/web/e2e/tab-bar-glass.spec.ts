import { TAB_BAR_BLUR_PX, TAB_BAR_GLASS } from '../../../packages/common/src/utils/tabBar'; // le fichier seul : pas de JSX côté Node
import { expect, test, type Page } from '@playwright/test';

/**
 * La barre d'onglets en verre reste lisible au-dessus d'une photo ou d'un texte foncé (vue téléphone).
 * On vérifie le voile, le flou et le halo réellement appliqués par le navigateur, en clair et en sombre, et on
 * joint une capture de la barre à chaque fois (rapport Playwright, rien dans le dépôt).
 */

/** Descend puis remonte un peu : la barre se rétracte en descendant et se redéplie en remontant. */
async function scrollAndExpand(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo(0, top + 120), y);
  await page.waitForTimeout(300);
  await page.evaluate((top) => window.scrollTo(0, top), y);
  await expect(page.getByRole('navigation', { name: 'Onglets' })).toHaveAttribute(
    'data-collapsed',
    'false',
  );
}

const rgba = (value: string) => value.replace(/\s/g, '');

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`téléphone, thème ${scheme === 'light' ? 'clair' : 'sombre'}`, () => {
    test.use({ colorScheme: scheme });

    for (const { name, url, y } of [
      { name: 'accueil, au-dessus des photos', url: '/', y: 700 },
      { name: 'FAQ, au-dessus du pied de page foncé', url: '/faq', y: 300 },
    ]) {
      test(`verre lisible : ${name}`, async ({ page, isMobile }, testInfo) => {
        test.skip(!isMobile, 'La barre d’onglets n’existe que sur téléphone');
        const glass = TAB_BAR_GLASS[scheme];
        await page.goto(url);
        const bar = page.getByRole('navigation', { name: 'Onglets' });
        await expect(bar).toBeVisible();
        await scrollAndExpand(page, y);

        // Le voile, le flou et le halo réellement appliqués.
        const styles = await page.getByTestId('tab-bar-glass').evaluate((element) => {
          const css = getComputedStyle(element);
          return {
            background: css.backgroundColor,
            filter: css.backdropFilter || css.getPropertyValue('-webkit-backdrop-filter'),
          };
        });
        expect(rgba(styles.background)).toBe(rgba(glass.veil));
        expect(styles.filter).toContain(`blur(${TAB_BAR_BLUR_PX}px)`);
        expect(styles.filter).toContain('saturate(1.5)');
        const label = bar.getByText('Favoris', { exact: true });
        await expect(label).toHaveCSS('color', hexToRgb(glass.inactive));
        expect(await label.evaluate((element) => getComputedStyle(element).filter)).toContain(
          'drop-shadow',
        );

        await testInfo.attach(`barre ${scheme} : ${name}`, {
          body: await bar.screenshot(),
          contentType: 'image/png',
        });
      });
    }
  });
}

function hexToRgb(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}
