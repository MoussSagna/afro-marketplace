import { expect, test } from '@playwright/test';

/**
 * Espace pro sur téléphone, sprint T4 (17/12/2026) : « Réservations » d'après la maquette
 * `maquette-espace-pro/telephone-reservations/` (pastilles collées en haut, cartes compactes, accès par « Profil »).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/compte')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/compte');
});

test('réservations sur téléphone : accès depuis Profil, pastilles, cartes', async ({ page }) => {
  await page
    .getByRole('main')
    .getByRole('link', { name: /^Réservations/ })
    .click();
  await expect(page).toHaveURL('/pro/reservations');
  await expect(
    page.getByRole('navigation', { name: 'Onglets' }).getByRole('link', { name: 'Profil' }),
  ).toHaveAttribute('aria-current', 'page');

  const header = page.getByTestId('bookings-phone-header');
  await expect(header.getByRole('tab', { name: /À venir/ })).toBeVisible();
  const card = page.getByRole('tabpanel').getByRole('article').first();
  await expect(card.getByRole('link', { name: 'Détails' })).toBeVisible();
  await expect(card.getByRole('link', { name: /^Écrire à / })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await header.getByRole('tab', { name: /Passées/ }).click();
  await expect(page).toHaveURL(/onglet=passees/);
  await page.getByRole('tabpanel').getByRole('article').first().click();
  await expect(page).toHaveURL(/\/pro\/demandes\/qr-/);
});
