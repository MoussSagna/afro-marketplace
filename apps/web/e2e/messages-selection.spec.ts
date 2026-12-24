import { devices, expect, test, type Page, type TestInfo } from '@playwright/test';

/**
 * Le mode sélection de la messagerie (« ⋮ » → « Choisir des discussions ») : Non lu, Lu, Archiver /
 * Désarchiver, Supprimer, sur téléphone (taille d'un iPhone 13) et sur ordinateur. Puis on se connecte
 * avec l'autre compte (Saveurs de Dakar) : rien n'a changé pour lui.
 * Les captures sont jointes au rapport Playwright (rien dans le dépôt).
 */

const PICKED = ['Saveurs de Dakar', 'Compagnie Akwaba'];

async function signIn(page: Page, account: string, back: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(back)}`);
  await page.getByRole('button', { name: `Se connecter : ${account}` }).click();
  await expect(page).toHaveURL(back);
}

const list = (page: Page) => page.getByRole('list', { name: 'Conversations' });
const tab = (page: Page, name: string | RegExp) =>
  page.getByRole('tablist', { name: 'Filtrer les conversations' }).getByRole('tab', { name });
const actions = (page: Page) =>
  page.getByRole('toolbar', { name: 'Actions sur les discussions choisies' });

/**
 * « Archivées » : une pastille sur téléphone ; sur ordinateur, dans le menu « ⋯ » des filtres (la messagerie du
 * client reprend celle du prestataire depuis le 20/12/2026).
 */
async function openArchived(page: Page, phone: boolean) {
  if (phone) return tab(page, 'Archivées').click();
  await page.getByRole('button', { name: 'Autres filtres' }).click();
  await page.getByRole('menuitem', { name: 'Archivées' }).click();
}

async function shot(page: Page, testInfo: TestInfo, name: string) {
  // La fin des fondus (menu, couleur des cases, panneau) avant la capture.
  await page.waitForTimeout(400);
  await testInfo.attach(name, { body: await page.screenshot(), contentType: 'image/png' });
}

/** Ouvre le menu « Options », entre en mode sélection et coche les deux conversations. */
async function pickTwo(page: Page) {
  await page.getByRole('button', { name: 'Options' }).click();
  await page.getByRole('menuitem', { name: 'Choisir des discussions' }).click();
  for (const name of PICKED) {
    await page.getByRole('checkbox', { name: `Choisir la discussion avec ${name}` }).click();
  }
  await expect(page.getByRole('heading', { name: '2 sélectionnées' })).toBeVisible();
}

async function scenario(page: Page, testInfo: TestInfo, phone: boolean) {
  await signIn(page, 'Aïssatou, cliente', '/espace/messages');
  await expect(list(page).getByRole('listitem').nth(1)).toBeVisible();

  // Le menu « Options ».
  const options = page.getByRole('button', { name: 'Options' });
  await options.click();
  await expect(page.getByRole('menuitem', { name: 'Choisir des discussions' })).toBeVisible();
  await shot(page, testInfo, 'menu Options');
  await page.keyboard.press('Escape');
  await expect(options).toBeFocused();

  // Le mode sélection : actions grisées tant que rien n'est coché.
  await options.click();
  await page.getByRole('menuitem', { name: 'Choisir des discussions' }).click();
  await expect(page.getByRole('heading', { name: 'Choisir des discussions' })).toBeVisible();
  await expect(actions(page).getByRole('button', { name: 'Lu', exact: true })).toBeDisabled();
  if (phone) await expect(page.getByRole('navigation', { name: 'Onglets' })).toHaveCount(0);
  for (const name of PICKED) {
    await page.getByRole('checkbox', { name: `Choisir la discussion avec ${name}` }).click();
  }
  await expect(page.getByRole('heading', { name: '2 sélectionnées' })).toBeVisible();
  await shot(page, testInfo, 'mode sélection et barre d’actions');

  // Non lu → dans « Non lus ».
  await actions(page).getByRole('button', { name: 'Non lu', exact: true }).click();
  await expect(page.getByText('2 discussions marquées comme non lues')).toBeVisible();
  await expect(actions(page)).toHaveCount(0);
  if (phone) await expect(page.getByRole('navigation', { name: 'Onglets' })).toBeVisible();
  await tab(page, /^Non lus/).click();
  for (const name of PICKED) await expect(list(page)).toContainText(name);

  // Lu → elles en sortent.
  await pickTwo(page);
  await actions(page).getByRole('button', { name: 'Lu', exact: true }).click();
  await expect(page.getByText('2 discussions marquées comme lues')).toBeVisible();
  for (const name of PICKED) await expect(page.getByText(name, { exact: true })).toHaveCount(0);

  // Archiver → seulement dans « Archivées », puis Désarchiver.
  await tab(page, 'Toutes').click();
  await pickTwo(page);
  await actions(page).getByRole('button', { name: 'Archiver', exact: true }).click();
  await expect(page.getByText('2 discussions archivées')).toBeVisible();
  for (const name of PICKED) await expect(list(page)).not.toContainText(name);
  await openArchived(page, phone);
  await expect(page).toHaveURL(/filtre=archivees/);
  await expect(list(page).getByRole('listitem')).toHaveCount(2);
  await shot(page, testInfo, 'filtre Archivées');
  await pickTwo(page);
  await expect(actions(page).getByRole('button', { name: 'Archiver', exact: true })).toHaveCount(0);
  await actions(page).getByRole('button', { name: 'Désarchiver', exact: true }).click();
  await expect(page.getByText('2 discussions désarchivées')).toBeVisible();
  await expect(page.getByText('Aucune discussion archivée.')).toBeVisible();
  await tab(page, 'Toutes').click();
  for (const name of PICKED) await expect(list(page)).toContainText(name);

  // Supprimer, avec confirmation → elles disparaissent.
  await pickTwo(page);
  await actions(page).getByRole('button', { name: 'Supprimer', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Supprimer 2 discussions ?' });
  await expect(dialog).toContainText(
    'Elles disparaîtront de votre messagerie. L’autre personne les garde.',
  );
  await expect(dialog.getByRole('button', { name: 'Annuler' })).toBeFocused();
  await shot(page, testInfo, 'confirmation de suppression');
  await dialog.getByRole('button', { name: 'Supprimer' }).click();
  await expect(page.getByText('2 discussions supprimées')).toBeVisible();
  for (const name of PICKED) await expect(list(page)).not.toContainText(name);
  await openArchived(page, phone);
  await expect(page.getByText('Aucune discussion archivée.')).toBeVisible();

  // L'autre compte (Saveurs de Dakar) : rien n'a changé pour lui.
  await page.goto('/deconnexion');
  await signIn(page, 'Saveurs de Dakar, prestataire', '/pro/messages');
  await expect(list(page)).toContainText('Aïssatou');
  // Espace pro (sprint 7 sur ordinateur, T6 sur téléphone) : « Archivées » est dans le menu « ⋯ » des filtres.
  await page.getByRole('button', { name: 'Autres filtres' }).click();
  await page.getByRole('menuitem', { name: 'Archivées' }).click();
  await expect(page.getByText('Aucune discussion archivée.')).toBeVisible();
}

test.describe('téléphone (iPhone 13)', () => {
  test.use({ viewport: devices['iPhone 13'].viewport });
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'Parcours téléphone (projet « mobile »)');
  });

  test('Non lu, Lu, Archiver, Désarchiver, Supprimer ; rien ne change pour l’autre', async ({
    page,
  }, testInfo) => {
    await scenario(page, testInfo, true);
  });
});

test.describe('ordinateur', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'Vue ordinateur');
  });

  test('le même mode sélection au-dessus de la liste de gauche', async ({ page }, testInfo) => {
    await scenario(page, testInfo, false);
  });
});
