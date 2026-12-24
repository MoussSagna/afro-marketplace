import { expect, test } from '@playwright/test';

test('une page qui ne se télécharge pas affiche « Un problème est survenu »', async ({ page }) => {
  await page.goto('/faq');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  // Comme après une mise en ligne : le fichier de la page suivante n'existe plus.
  // (« context » : les requêtes passent par le service worker des mocks, que « page.route » ne voit pas.)
  await page.context().route(/\/assets\/LoginPage.*\.js/, (route) => route.abort());
  await page.evaluate(() => {
    window.history.pushState(null, '', '/connexion');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(
    page.getByRole('heading', { level: 1, name: 'Un problème est survenu' }),
  ).toBeVisible();

  await page.context().unroute(/\/assets\/LoginPage.*\.js/);
  await page.getByRole('button', { name: 'Recharger la page' }).click();
  await expect(page.getByLabel(/e-?mail/i).first()).toBeVisible();
});
