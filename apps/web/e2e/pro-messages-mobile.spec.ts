import { expect, test } from '@playwright/test';

/**
 * Espace pro sur téléphone, sprint T6 (17/12/2026) : la messagerie du prestataire d'après la maquette
 * `maquette-espace-pro/telephone-messages/` (pastilles Demandes, étiquettes, bandeau d'état, menu ⋮).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/messages')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/messages');
});

test('messages sur téléphone : liste, demande à traiter, faire un devis', async ({ page }) => {
  const list = page.getByTestId('pro-phone-messages');
  await expect(list.getByRole('tab', { name: /^Demandes/ })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await list.getByRole('tab', { name: /^Demandes/ }).click();
  await list.getByRole('list', { name: 'Conversations' }).getByRole('link').first().click();
  await expect(page).toHaveURL(/\/pro\/messages\/conv-/);
  const strip = page.getByTestId('pro-phone-status-strip');
  await expect(strip).toContainText('Demande à traiter');
  await page.getByRole('button', { name: 'Options de la conversation' }).click();
  await expect(page.getByRole('dialog', { name: 'Options de la conversation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await strip.getByRole('link', { name: 'Faire un devis' }).click();
  await expect(page).toHaveURL(/\/pro\/demandes\/[^/]+\/devis$/);
});
