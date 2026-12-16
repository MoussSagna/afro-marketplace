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

test('menu latéral rétractable : réduit, infobulle, gardé après rechargement', async ({
  page,
}, testInfo) => {
  const aside = page
    .locator('aside')
    .filter({ has: page.getByRole('navigation', { name: 'Espace prestataire' }) });
  const side = aside.getByRole('navigation', { name: 'Espace prestataire' });
  // La colonne de droite (le contenu, lui, reste limité à 1 240 px et centré).
  const main = page.locator('main').locator('..');
  expect((await aside.boundingBox())!.width).toBeCloseTo(280, 0);
  const mainBefore = (await main.boundingBox())!;

  await aside.getByRole('button', { name: 'Réduire le menu' }).click();
  await expect.poll(async () => (await aside.boundingBox())!.width).toBeCloseTo(76, 0);
  // La colonne de droite prend simplement la place libérée.
  await expect
    .poll(async () => (await main.boundingBox())!.width)
    .toBeCloseTo(mainBefore.width + 204, 0);
  await expect(page.getByTestId('pro-promo')).toHaveCSS('opacity', '0');
  // Infobulle au survol, à droite de l'icône, avec la pastille.
  await side.getByRole('link', { name: /^Demandes reçues/ }).hover();
  await expect(page.getByRole('tooltip')).toHaveText(/Demandes reçues · \d+ à traiter/);
  await testInfo.attach('menu réduit', { body: await page.screenshot(), contentType: 'image/png' });

  // Les liens marchent toujours.
  await side.getByRole('link', { name: 'Réservations' }).click();
  await expect(page).toHaveURL('/pro/reservations');

  // Gardé après rechargement.
  await page.reload();
  await expect(aside.getByRole('button', { name: 'Développer le menu' })).toBeVisible();
  expect((await aside.boundingBox())!.width).toBeCloseTo(76, 0);
  await aside.getByRole('button', { name: 'Développer le menu' }).click();
  await expect.poll(async () => (await aside.boundingBox())!.width).toBeCloseTo(280, 0);
});
