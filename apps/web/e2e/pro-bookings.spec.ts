import { expect, test } from '@playwright/test';

/**
 * Espace pro sur ordinateur, sprint 4 (15/12/2026) : la page « Réservations » (maquette `maquette-espace-pro/`,
 * écran 5), ouverte depuis le menu latéral.
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, 'ordinateur seulement (téléphone : pro-bookings-mobile.spec.ts)');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro');
});

test('réservations : onglets, cartes, message et détails', async ({ page }, testInfo) => {
  await page
    .getByRole('navigation', { name: 'Espace prestataire' })
    .getByRole('link', { name: 'Réservations' })
    .click();
  await expect(page).toHaveURL('/pro/reservations');
  await expect(page.getByRole('heading', { level: 1, name: 'Réservations' })).toBeVisible();
  // La zone de droite fait au moins la hauteur de l'écran : le pied de page reste en dessous.
  const main = await page.getByRole('main').boundingBox();
  expect(main!.height).toBeGreaterThanOrEqual(900);

  const first = page.getByRole('tabpanel').getByRole('article').first();
  await expect(first.getByText(/^(Aujourd’hui|Demain|Dans \d+ jours)$/)).toBeVisible();
  await testInfo.attach('reservations', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  await first.getByRole('link', { name: 'Message' }).click();
  await expect(page).toHaveURL(/\/pro\/messages\/conv-/);
  await page.goBack();

  await page.getByRole('tab', { name: /Passées/ }).click();
  await expect(page).toHaveURL('/pro/reservations?onglet=passees');
  await page
    .getByRole('tabpanel')
    .getByRole('article')
    .first()
    .getByRole('link', { name: 'Détails' })
    .click();
  await expect(page).toHaveURL(/\/pro\/demandes\/qr-[\w-]+$/);
});
