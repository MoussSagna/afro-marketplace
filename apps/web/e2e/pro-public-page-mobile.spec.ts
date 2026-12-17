import { expect, test } from '@playwright/test';

/**
 * Espace pro sur téléphone, sprint T7 (17/12/2026) : « Ma page publique » d'après la maquette
 * `maquette-espace-pro/telephone-page-publique/` (la page du client, « Aperçu · vue client », Partager en panneau
 * du bas, « Modifier ma fiche » en bas, accès par « Profil »).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/compte')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/compte');
});

test('ma page publique sur téléphone : accès depuis Profil, aperçu, partage, retour', async ({
  page,
}) => {
  await page
    .getByRole('main')
    .getByRole('link', { name: /^Ma page publique/ })
    .click();
  await expect(page).toHaveURL('/pro/ma-page');

  await expect(page.getByRole('heading', { level: 1, name: /Saveurs de Dakar/ })).toBeVisible();
  await expect(page.getByTestId('preview-badge')).toBeVisible();
  // Pas de barre d'onglets pro ici : le pied « Modifier ma fiche » prend sa place.
  await expect(page.getByRole('navigation', { name: 'Onglets' })).toBeHidden();
  const footer = page.getByTestId('provider-mobile-footer');
  await expect(footer.getByRole('link', { name: 'Modifier ma fiche' })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByRole('button', { name: 'Partager ma page' }).click();
  const sheet = page.getByRole('dialog', { name: 'Partager ma page' });
  await expect(sheet.getByTestId('public-page-url')).toContainText(
    '/prestataires/saveurs-de-dakar',
  );
  await expect(sheet.getByRole('button', { name: 'Copier le lien' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();

  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL('/pro/compte');
});
