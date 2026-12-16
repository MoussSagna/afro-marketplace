import { expect, test } from '@playwright/test';

/**
 * Espace pro sur ordinateur, sprint 1 (15/12/2026) : le menu latéral brun sur toute la hauteur (sans navbar en
 * haut) et le nouveau tableau de bord (maquette `maquette-espace-pro/`, écran 1).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, 'ordinateur seulement (le téléphone garde la barre d’onglets du bas)');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro');
});

test('menu latéral et tableau de bord', async ({ page }, testInfo) => {
  const side = page.getByRole('navigation', { name: 'Espace prestataire' });
  await expect(side).toBeVisible();
  await expect(page.getByTestId('navbar-bar')).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Onglets' })).toHaveCount(0);
  await expect(page.getByText(/^Bonjour Mamadou/)).toBeVisible();
  for (const label of ['demandes à traiter', 'réservations à venir', 'devis acceptés ce mois']) {
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole('region', { name: 'Demandes récentes' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Prochaines dates' })).toBeVisible();
  await expect(page.getByRole('img', { name: /^Taux de réponse/ })).toBeVisible();
  // Le menu reste en place quand la page défile.
  const before = await side.boundingBox();
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  // À un demi-pixel près (arrondi du navigateur quand la page défile).
  expect((await side.boundingBox())!.y).toBeCloseTo(before!.y, 0);
  await testInfo.attach('tableau de bord, ordinateur', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // Une demande récente ouvre son détail ; le menu suit.
  await page
    .getByRole('region', { name: 'Demandes récentes' })
    .getByRole('article')
    .first()
    .getByRole('link')
    .click();
  await expect(page).toHaveURL(/\/pro\/demandes\/[^/]+$/);
  await expect(side.getByRole('link', { name: /^Demandes reçues/ })).toHaveAttribute(
    'aria-current',
    'page',
  );

  // « Ma page publique » : sa propre fiche, en aperçu, sans quitter l'espace pro (sprint 5).
  await side.getByRole('link', { name: 'Ma page publique' }).click();
  await expect(page).toHaveURL('/pro/ma-page');
  await expect(page.getByRole('heading', { level: 1, name: /Saveurs de Dakar/ })).toBeVisible();
  await expect(side).toBeVisible();
  const banner = page.getByRole('region', { name: 'Aperçu de ta page publique' });
  await expect(banner.getByRole('button', { name: 'Copier le lien' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Demander un devis' })).toBeDisabled();
  await testInfo.attach('ma page publique', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await banner.getByRole('link', { name: 'Modifier ma fiche' }).click();
  await expect(page).toHaveURL('/pro/profil');
});
