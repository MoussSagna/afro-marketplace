import { expect, test } from '@playwright/test';

/**
 * Fiche prestataire sur téléphone (V2, comme l'app mobile) : pas de navbar, un en-tête fixe (Retour, Partager,
 * Favoris ; le nom au centre quand le h1 sort de l'écran) et un pied fixe (prix, « Demander un devis »).
 */
const URL = '/prestataires/saveurs-de-dakar';

for (const width of [360, 375, 390, 430]) {
  test(`${width} px : en-tête transparent puis opaque, nom au centre, pied fixe`, async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Fiche sur téléphone seulement');
    await page.setViewportSize({ width, height: 800 });
    await page.goto(URL);
    const title = page.getByRole('heading', { level: 1, name: /Saveurs de Dakar/ });
    await expect(title).toBeVisible();

    // Pas de navbar ; l'en-tête de la fiche à sa place, transparent en haut de la page.
    await expect(page.getByRole('banner')).toBeHidden();
    const header = page.getByTestId('provider-mobile-header');
    await expect(header).toHaveCSS('position', 'fixed');
    await expect(header).toHaveAttribute('data-solid', 'false');
    for (const name of ['Retour', /^Partager/, 'Favori : Saveurs de Dakar']) {
      const box = (await header.getByRole('button', { name }).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    const sticky = page.getByTestId('provider-sticky-title');
    await expect(sticky).toHaveCSS('opacity', '0');

    // Pied fixe : prix à gauche, bouton à droite, alignés ; collé au bas de l'écran.
    const footer = page.getByTestId('provider-mobile-footer');
    const footerBox = (await footer.boundingBox())!;
    expect(Math.round(footerBox.y + footerBox.height)).toBe(800);
    expect(footerBox.width).toBe(width);
    const price = (await footer.getByText('À partir de').boundingBox())!;
    const cta = (await footer.getByRole('link', { name: 'Demander un devis' }).boundingBox())!;
    expect(price.x).toBeLessThan(cta.x);
    expect(cta.x + cta.width).toBeLessThanOrEqual(width);
    expect(cta.height).toBeGreaterThanOrEqual(44);

    // Un peu de défilement : le fond apparaît ; le h1 encore visible, pas de nom au centre.
    await page.evaluate(() => window.scrollTo(0, 120));
    await expect(header).toHaveAttribute('data-solid', 'true');
    await expect(sticky).toHaveCSS('opacity', '0');

    // Le h1 passe sous l'en-tête : le nom apparaît au centre, sans toucher les boutons.
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(sticky).toHaveCSS('opacity', '1');
    const stickyBox = (await sticky.boundingBox())!;
    const back = (await header.getByRole('button', { name: 'Retour' }).boundingBox())!;
    const share = (await header.getByRole('button', { name: /^Partager/ }).boundingBox())!;
    expect(stickyBox.x).toBeGreaterThanOrEqual(back.x + back.width);
    expect(stickyBox.x + stickyBox.width).toBeLessThanOrEqual(share.x);

    // De retour en haut : le nom disparaît, l'en-tête redevient transparent.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(sticky).toHaveCSS('opacity', '0');
    await expect(header).toHaveAttribute('data-solid', 'false');

    // Tout en bas : le pied ne cache pas la fin de la page.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    // (2 px de marge : arrondis de sous-pixels.)
    await expect
      .poll(async () => {
        const last = (await page.getByRole('contentinfo').boundingBox())!;
        const bar = (await footer.boundingBox())!;
        return last.y + last.height - bar.y;
      })
      .toBeLessThanOrEqual(2);

    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}

test('téléphone : Retour revient à la page précédente ; « Demander un devis » ouvre le parcours de devis', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Fiche sur téléphone seulement');
  await page.goto('/recherche');
  await page.getByRole('link', { name: 'Saveurs de Dakar' }).first().click();
  await expect(page).toHaveURL(URL);

  await page.getByTestId('provider-mobile-header').getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL('/recherche');

  await page.goto(URL);
  await page
    .getByTestId('provider-mobile-footer')
    .getByRole('link', { name: 'Demander un devis' })
    .click();
  // Il faut être connecté pour demander un devis : le parcours existant demande de se connecter.
  await expect(page).toHaveURL(/connexion/);
});

test('ordinateur : ni en-tête ni pied du téléphone, la navbar reste', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Ordinateur seulement');
  await page.goto(URL);
  await expect(page.getByRole('heading', { level: 1, name: /Saveurs de Dakar/ })).toBeVisible();
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByTestId('provider-mobile-header')).toBeHidden();
  await expect(page.getByTestId('provider-mobile-footer')).toBeHidden();
});

test('téléphone : la barre d’onglets reste à l’écran, juste sous l’en-tête', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Fiche sur téléphone seulement');
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(URL);
  const tablist = page.getByRole('tablist', { name: 'Sections du profil' });
  await expect(tablist).toBeVisible();
  const header = (await page.getByTestId('provider-mobile-header').boundingBox())!;

  for (const y of [900, 1600]) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await expect
      .poll(async () => Math.round((await tablist.boundingBox())!.y))
      .toBeGreaterThanOrEqual(Math.round(header.y + header.height));
    const box = (await tablist.boundingBox())!;
    expect(box.y).toBeLessThan(header.y + header.height + 20);
    // Collée : toute la largeur de l'écran.
    await expect(page.getByTestId('profile-tabs-bar')).toHaveAttribute('data-stuck', 'true');
    await expect.poll(async () => Math.round((await tablist.boundingBox())!.width)).toBe(390);
    expect(Math.round((await tablist.boundingBox())!.x)).toBe(0);
  }
  // De retour en haut : la barre redevient une pilule, avec ses marges.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.getByTestId('profile-tabs-bar')).toHaveAttribute('data-stuck', 'false');
  await expect.poll(async () => Math.round((await tablist.boundingBox())!.x)).toBe(16);
  // Toujours utilisable : un autre onglet s'ouvre depuis la barre collante.
  await page.getByRole('tab', { name: 'Avis' }).click();
  await expect(page.getByRole('tab', { name: 'Avis' })).toHaveAttribute('aria-selected', 'true');
});
