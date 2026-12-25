import { expect, test, type Page } from '@playwright/test';

/**
 * « Mon événement » sur téléphone (comme l'app, et comme la fiche prestataire) : pas de navbar, l'en-tête de
 * page `MobilePageHeader` (Retour, « ⋮ » ; le nom au centre quand le h1 du bandeau sort de l'écran), les
 * onglets collés dessous. Ordinateur : la navbar reste.
 */
const WEDDING = '/evenements/evt-mariage-aissatou';

/** Une date à 3 mois, au format des champs date (AAAA-MM-JJ). */
const inThreeMonths = () => new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10);
const next = (page: Page) => page.getByRole('button', { name: /^Continuer/ }).click();

async function signIn(page: Page, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(retour);
}

test.describe('téléphone (390 × 844)', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, 'téléphone seulement');
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test('pas de navbar ; en-tête transparent puis plein ; nom au centre ; onglets collés', async ({
    page,
  }) => {
    await signIn(page, WEDDING);
    const title = page.getByRole('heading', { level: 1, name: 'Mariage de Aïssatou' });
    await expect(title).toBeVisible();

    // Ni navbar ni bouton Hamburger : l'en-tête de page à leur place.
    await expect(page.getByRole('banner')).toBeHidden();
    await expect(page.getByRole('button', { name: /\bmenu\b/i })).toBeHidden();
    const header = page.getByTestId('mobile-page-header');
    await expect(header).toHaveCSS('position', 'fixed');
    await expect(header).toHaveAttribute('data-solid', 'false');
    for (const name of ['Retour à mes événements', 'Options']) {
      const box = (await header.getByRole('button', { name }).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
    // Le bandeau touche le haut de l'écran, sous l'en-tête ; le h1 commence sous l'en-tête.
    const hero = page.locator('header', { has: title });
    expect(Math.round((await hero.boundingBox())!.y)).toBe(0);
    const headerBox = (await header.boundingBox())!;
    expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height);
    const sticky = page.getByTestId('sticky-title');
    await expect(sticky).toHaveCSS('opacity', '0');

    // Un peu de défilement : le fond apparaît, le h1 est encore là.
    await page.evaluate(() => window.scrollTo(0, 60));
    await expect(header).toHaveAttribute('data-solid', 'true');
    await expect(sticky).toHaveCSS('opacity', '0');

    // Le h1 passe sous l'en-tête : le nom apparaît au centre ; les onglets se collent sous l'en-tête.
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(sticky).toHaveCSS('opacity', '1');
    await expect(sticky).toHaveText('Mariage de Aïssatou');
    const tabs = page.getByRole('tablist', { name: 'Sections de l’événement' });
    await expect
      .poll(async () => Math.round((await tabs.boundingBox())!.y))
      .toBe(Math.round(headerBox.y + headerBox.height));
    await tabs.getByRole('tab', { name: 'Prestataires' }).click();
    await expect(tabs.getByRole('tab', { name: 'Prestataires' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    // Retour en haut : l'en-tête redevient transparent.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).toHaveAttribute('data-solid', 'false');
    await expect(sticky).toHaveCSS('opacity', '0');
  });

  test('carte prestataire : croix en haut à droite, pas de « Ajouté », toute la carte ouvre la fiche', async ({
    page,
  }) => {
    await signIn(page, WEDDING);
    const tab = page
      .getByRole('tablist', { name: 'Sections de l’événement' })
      .getByRole('tab', { name: 'Prestataires' });
    await tab.click();
    // La « Vue d'ensemble » a la même carte : on attend que l'onglet ait vraiment changé avant de mesurer.
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    const name = page.getByRole('link', { name: 'Wax & Wedding Déco' });
    const card = page.getByRole('listitem').filter({ has: name });
    await expect(card).toBeVisible();
    await expect(card).not.toContainText('Ajouté');

    // La croix est dans le coin haut droit de la carte, au-dessus du nom (pas en bas).
    const remove = card.getByRole('button', { name: 'Retirer Wax & Wedding Déco' });
    const cardBox = (await card.boundingBox())!;
    const removeBox = (await remove.boundingBox())!;
    expect(removeBox.y - cardBox.y).toBeLessThan(12);
    expect(cardBox.x + cardBox.width - (removeBox.x + removeBox.width)).toBeLessThan(12);

    // La croix ouvre la confirmation sans quitter la page.
    await remove.click();
    const dialog = page.getByRole('dialog', { name: 'Retirer le prestataire ?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Annuler' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(new RegExp(WEDDING));

    // Un clic n'importe où sur la carte (ici en bas à gauche, sur la photo) ouvre la fiche.
    await card.click({ position: { x: 20, y: cardBox.height - 12 } });
    await expect(page).toHaveURL(/\/prestataires\/wax-and-wedding-deco/);
  });

  test('les actions du bas ne chevauchent rien ; pas de barre d’onglets du bas', async ({
    page,
  }) => {
    await signIn(page, WEDDING);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // La page est prête (le budget et les prestataires sont affichés) avant de mesurer.
    await expect(page.getByRole('heading', { name: 'À trouver' })).toBeVisible();
    await expect(page.locator('[data-mobile-tab-bar]')).toHaveCount(0);
    const add = page.getByRole('link', { name: 'Ajouter un prestataire' }).last();
    await expect(add).toBeVisible();
    // La barre d'actions touche le bas de l'écran, avant et pendant le défilement.
    const barBottom = async () => {
      const box = (await add.locator('xpath=..').boundingBox())!;
      return Math.round(box.y + box.height);
    };
    await expect.poll(barBottom).toBe(844);
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect.poll(barBottom).toBe(844);
  });

  test('Retour ramène à « Mes événements » ; le menu « ⋮ » de l’en-tête fonctionne', async ({
    page,
  }) => {
    await signIn(page, '/evenements');
    await page
      .getByRole('list', { name: 'Mes événements' })
      .getByRole('link', { name: 'Mariage de Aïssatou' })
      .click();
    await expect(page).toHaveURL(WEDDING);
    const header = page.getByTestId('mobile-page-header');
    await header.getByRole('button', { name: 'Options' }).click();
    await expect(page.getByRole('menuitem', { name: 'Supprimer l’événement' })).toBeVisible();
    await page.keyboard.press('Escape');
    await header.getByRole('button', { name: 'Retour à mes événements' }).click();
    await expect(page).toHaveURL('/evenements');
    await expect(page.getByRole('heading', { level: 1, name: 'Mes événements' })).toBeVisible();
  });

  /*
   * Le retour après l'enregistrement : le parcours (ses étapes, l'écran de succès) ne reste pas dans
   * l'historique. Avant : « Voir mon événement » puis la flèche retour rouvraient la création.
   */
  test('créer, « Voir mon événement », retour : « Mes événements », pas la création', async ({
    page,
  }) => {
    await signIn(page, '/evenements');
    await page.getByRole('link', { name: 'Créer un événement' }).first().click();
    await page.getByRole('radio', { name: /Anniversaire/ }).check();
    await next(page);
    await page.getByLabel('Nom de l’événement').fill('Retour après création');
    await page.getByLabel('Date', { exact: true }).fill(inThreeMonths());
    await page.getByLabel('Ville', { exact: true }).fill('Montreuil');
    await page.getByLabel('Code postal').fill('93100');
    await next(page);
    await page.getByRole('button', { name: '50', exact: true }).click();
    for (let i = 0; i < 3; i++) await next(page);
    await page.getByRole('button', { name: 'Créer mon événement' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Ton événement est prêt !' }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Voir mon événement' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Retour après création' }),
    ).toBeVisible();
    await page
      .getByTestId('mobile-page-header')
      .getByRole('button', { name: 'Retour à mes événements' })
      .click();
    await expect(page).toHaveURL('/evenements');
    await expect(page.getByRole('heading', { level: 1, name: 'Mes événements' })).toBeVisible();

    // Le retour du navigateur ne rouvre pas le parcours.
    await page.goBack();
    await expect(page).not.toHaveURL(/\/evenements\/nouveau/);
  });

  test('« Modifier », Enregistrer, retour : « Mes événements », pas le formulaire', async ({
    page,
  }) => {
    await signIn(page, '/evenements');
    await page.getByRole('link', { name: 'Mariage de Aïssatou' }).click();
    await expect(page).toHaveURL(WEDDING);
    await page.getByRole('link', { name: 'Modifier', exact: true }).click();
    for (let i = 0; i < 5; i++) await next(page);
    await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
    await expect(page).toHaveURL(WEDDING);
    await expect(page.getByText('Modifications enregistrées')).toBeVisible();

    await page
      .getByTestId('mobile-page-header')
      .getByRole('button', { name: 'Retour à mes événements' })
      .click();
    await expect(page).toHaveURL('/evenements');

    await page.goBack();
    await expect(page).not.toHaveURL(/\/modifier/);
  });
});

test('ordinateur (1280 × 800) : la navbar reste, pas d’en-tête de page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'ordinateur seulement');
  await page.setViewportSize({ width: 1280, height: 800 });
  await signIn(page, WEDDING);
  await expect(page.getByRole('heading', { level: 1, name: 'Mariage de Aïssatou' })).toBeVisible();
  await expect(page.getByRole('banner').first()).toBeVisible();
  await expect(page.getByTestId('mobile-page-header')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Mes événements' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Options' })).toBeVisible();
});
