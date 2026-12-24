import { devices, expect, test } from '@playwright/test';

/**
 * Le panneau des filtres du site sur TÉLÉPHONE : il monte du bas, comme celui de l'app, et travaille
 * sur un brouillon (rien ne change dans l'adresse avant « Afficher N prestataires »).
 * Vue iPhone 13 (390 × 664 de page visible, barres de Safari déduites) dans Chromium : la CI n'installe que Chromium.
 */
const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices['iPhone 13'];
const iPhone13 = { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch };

test.describe('téléphone (iPhone 13) : panneau des filtres en bas de l’écran', () => {
  test.use(iPhone13);
  test('brouillon : fermer sans appliquer ne change rien, « Afficher » applique', async ({
    page,
  }) => {
    // Un seul passage suffit (pas besoin de rejouer avec le projet Pixel 7).
    test.skip(test.info().project.name !== 'desktop', 'Une fois suffit');
    await page.goto('/recherche');
    await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
    const opener = page
      .getByTestId('compact-search-header')
      .getByRole('button', { name: /^Filtres/ });
    const sheet = page.getByRole('dialog', { name: 'Filtres' });

    // Ouvrir : le panneau monte du bas et prend environ 92 % de la hauteur.
    const height = page.viewportSize()!.height;
    await opener.click();
    await expect(sheet).toBeVisible();
    await expect
      .poll(async () => {
        const box = (await sheet.boundingBox())!;
        return Math.round(box.y + box.height);
      })
      .toBe(height);
    const box = (await sheet.boundingBox())!;
    expect(box.height / height).toBeGreaterThan(0.9);
    expect(box.height / height).toBeLessThan(0.94);
    // Les sections sont repliées (aucun filtre actif).
    const budget = sheet.getByRole('button', { name: /^Budget, Tous les prix/ });
    await expect(budget).toHaveAttribute('aria-expanded', 'false');

    // Budget : dès 500 € (10 pas de 50 € au clavier), puis 4 étoiles et plus.
    await budget.click();
    await expect(budget).toHaveAttribute('aria-expanded', 'true');
    await sheet.getByRole('slider', { name: 'Budget minimum' }).focus();
    for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
    await expect(sheet.getByRole('button', { name: /^Budget, Dès 500/ })).toBeVisible();
    await sheet.getByRole('button', { name: /^Note, Toutes les notes/ }).click();
    await sheet.getByRole('button', { name: '4 étoiles et plus' }).click();
    await expect(sheet.getByRole('button', { name: /^Note, 4 étoiles et plus/ })).toBeVisible();
    // Rien n'est appliqué.
    await expect(page).toHaveURL('/recherche');

    // Fermer avec la croix : rien ne change, le focus revient sur « Filtres ».
    await sheet.getByRole('button', { name: 'Fermer les filtres' }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL('/recherche');
    await expect(opener).toBeFocused();

    // Rouvrir : le brouillon repart des filtres en cours ; Échap ferme aussi.
    await opener.click();
    await expect(sheet.getByRole('button', { name: /^Budget, Tous les prix/ })).toBeVisible();
    await expect(sheet.getByRole('button', { name: /^Note, Toutes les notes/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();

    // Rouvrir, régler, appliquer : l'adresse et les résultats changent.
    await opener.click();
    await sheet.getByRole('button', { name: /^Budget/ }).click();
    await sheet.getByRole('slider', { name: 'Budget minimum' }).focus();
    for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
    await expect(sheet.getByRole('button', { name: /^Budget, Dès 500/ })).toBeVisible();
    await sheet.getByRole('button', { name: /^Note/ }).click();
    await sheet.getByRole('button', { name: '4 étoiles et plus' }).click();
    const show = sheet.getByRole('button', { name: /^Afficher \d+ prestataires?$/ });
    await expect(show).not.toHaveText('Afficher 33 prestataires');
    const shown = Number((await show.textContent())!.match(/\d+/)![0]);
    await show.click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL('/recherche?budget-min=500&note=4');
    await expect(
      page.getByText(`${shown} prestataire${shown > 1 ? 's' : ''}`, { exact: true }),
    ).toBeVisible();

    // Toucher le fond (au-dessus du panneau) le ferme aussi, sans rien changer.
    await opener.click();
    await expect(sheet).toBeVisible();
    await page.mouse.click(195, 20);
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL('/recherche?budget-min=500&note=4');
  });

  test('Prestations (après une catégorie) et Langues, appliquées par « Afficher »', async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'desktop', 'Une fois suffit');
    await page.goto('/recherche');
    await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
    await page
      .getByTestId('compact-search-header')
      .getByRole('button', { name: /^Filtres/ })
      .click();
    const sheet = page.getByRole('dialog', { name: 'Filtres' });

    await expect(sheet.getByRole('button', { name: /^Prestations/ })).toHaveCount(0);
    await sheet.getByRole('button', { name: /^Catégorie/ }).click();
    await sheet.getByRole('button', { name: 'Traiteur & boissons' }).click();
    await sheet.getByRole('button', { name: /^Prestations, Toutes/ }).click();
    await sheet.getByRole('button', { name: 'Traiteurs', exact: true }).click();
    await sheet.getByRole('button', { name: 'Gâteaux & pâtisserie' }).click();
    await expect(sheet.getByRole('button', { name: 'Afficher 7 prestataires' })).toBeVisible();
    await sheet.getByRole('button', { name: /^Langues, Toutes/ }).click();
    await sheet.getByRole('button', { name: 'Wolof' }).click();
    await expect(page).toHaveURL('/recherche');

    await sheet.getByRole('button', { name: 'Afficher 1 prestataire' }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(
      '/recherche?categorie=traiteur-boissons&sous-categories=traiteurs%2Cpatisserie&langues=wolof',
    );
    await expect(page.getByText('1 prestataire', { exact: true })).toBeVisible();
  });

  test('Lieu : « Se déplace jusqu’à Paris », appliqué par « Afficher »', async ({ page }) => {
    test.skip(test.info().project.name !== 'desktop', 'Une fois suffit');
    await page.goto('/recherche?categorie=traiteurs');
    await expect(page.getByText('5 prestataires', { exact: true })).toBeVisible();
    await page
      .getByTestId('compact-search-header')
      .getByRole('button', { name: /^Filtres/ })
      .click();
    const sheet = page.getByRole('dialog', { name: 'Filtres' });

    await sheet.getByRole('button', { name: /^Lieu, Partout/ }).click();
    await sheet.getByRole('button', { name: 'Paris', exact: true }).click();
    await sheet.getByRole('checkbox', { name: 'Se déplace jusqu’à Paris' }).click();
    await expect(sheet.getByRole('button', { name: /^Lieu, Paris \+ déplacements/ })).toBeVisible();
    await expect(page).toHaveURL('/recherche?categorie=traiteurs');

    await sheet.getByRole('button', { name: 'Afficher 5 prestataires' }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(
      '/recherche?categorie=traiteurs&ville=Paris&deplacement=48.8534%2C2.3488',
    );
  });
});

test('ordinateur : toujours la colonne de filtres à gauche, sans panneau du bas', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Ordinateur seulement');
  await page.goto('/recherche');
  await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
  const column = page.getByRole('complementary');
  await expect(column.getByRole('heading', { name: 'Filtres' })).toBeVisible();
  await expect(page.getByTestId('compact-search-header')).toBeHidden();
  // La colonne applique tout de suite, comme avant.
  await column.getByRole('button', { name: 'Note et confiance' }).click();
  await column.getByRole('button', { name: '4 étoiles et plus' }).click();
  await expect(page).toHaveURL('/recherche?note=4');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
