import { expect, test } from '@playwright/test';

/**
 * Espace pro sur téléphone, sprint T3 (17/12/2026) : le détail d'une demande d'après la maquette
 * `maquette-espace-pro/telephone-detail/` (photo sous l'en-tête de page, barre d'action en bas, menu « ⋯ »).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/demandes')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/demandes');
  await page.getByRole('tabpanel').getByRole('article').first().getByRole('link').first().click();
  await expect(page).toHaveURL(/\/pro\/demandes\/[^/?]+$/);
});

test('détail d’une demande sur téléphone', async ({ page }, testInfo) => {
  const header = page.getByTestId('mobile-page-header');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toBeVisible();
  // La photo touche le haut de l'écran, sous l'en-tête.
  const cover = page.locator('header').filter({ has: title });
  expect((await cover.boundingBox())!.y).toBeLessThanOrEqual(1);
  await expect(page.getByRole('navigation', { name: 'Onglets' })).toHaveCount(0);
  const bar = page.getByTestId('request-action-bar');
  await expect(bar.getByRole('link', { name: 'Envoyer un devis' })).toBeInViewport();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await testInfo.attach('détail, téléphone, en haut', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // En descendant, le titre passe dans l'en-tête.
  await page.mouse.wheel(0, 600);
  await expect(header.getByText((await title.textContent()) ?? '')).toBeVisible();

  // Le menu « ⋯ » : refuser ouvre la confirmation.
  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  const menu = page.getByRole('dialog', { name: 'Plus d’actions' });
  await menu.getByRole('button', { name: 'Refuser la demande' }).click();
  await expect(page.getByRole('dialog', { name: 'Décliner la demande' })).toBeVisible();
  await page.keyboard.press('Escape');

  // La barre d'action mène au formulaire de devis.
  await bar.getByRole('link', { name: 'Envoyer un devis' }).click();
  await expect(page).toHaveURL(/\/devis$/);
});
