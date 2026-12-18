import { expect, test, type Page } from '@playwright/test';

/**
 * Onglet « Invités » de « Mon événement » (PR 2, ordinateur) : la liste de démo du mariage d'Aïssatou
 * (14 invités), ajouter, chercher, changer une réponse, supprimer ; les chiffres suivent. Le cloisonnement
 * entre clients est vérifié côté serveur par les tests de contrat (`eventGuests.contract.ts`).
 */
const GUESTS = '/evenements/evt-mariage-aissatou?onglet=invites';

async function openGuests(page: Page) {
  await page.goto(`/connexion?retour=${encodeURIComponent(GUESTS)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(GUESTS);
}

const tile = (page: Page, label: RegExp) =>
  page
    .getByRole('region', { name: 'Indicateurs des invités' })
    .getByRole('button', { name: label });

test('ajouter, chercher, changer la réponse et supprimer un invité', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Version ordinateur (le téléphone a son propre test, plus bas).');
  await openGuests(page);
  await expect(page.getByTestId('guest-row')).toHaveCount(14);
  await expect(page.getByTestId('expected-people')).toContainText('17 personnes attendues');

  const panel = page.getByRole('complementary', { name: 'Ajouter un invité' });
  await panel.getByRole('textbox', { name: /^Prénom/ }).fill('Binta');
  await panel.getByRole('textbox', { name: /^Nom/ }).fill('Sall');
  await panel.getByRole('textbox', { name: /^Téléphone/ }).fill('06 11 22 33 44');
  await panel.getByRole('button', { name: 'Enfants : un de plus' }).click();
  await panel.getByRole('radio', { name: /Confirmé/ }).click();
  await panel.getByRole('button', { name: /Ajouter l’invité/ }).click();

  await expect(page.getByTestId('guest-row')).toHaveCount(15);
  await expect(tile(page, /15\s*Invités enregistrés/)).toBeVisible();
  await expect(page.getByTestId('expected-people')).toContainText('19 personnes attendues');
  await expect(page.getByTestId('expected-people')).toContainText('dont 5 enfants');

  // La liste vient du serveur (mock) : elle survit à un rechargement.
  await page.reload();
  await expect(page.getByTestId('guest-row')).toHaveCount(15);

  await page.getByRole('searchbox', { name: 'Rechercher un invité' }).fill('0611');
  await expect(page.getByTestId('guest-row')).toHaveCount(1);
  const row = page.getByTestId('guest-row').first();
  await expect(row).toContainText('Binta Sall');

  await row.getByRole('button', { name: /^Réponse de Binta Sall/ }).click();
  await page.getByRole('menuitem', { name: /Décliné/ }).click();
  await expect(row).toContainText('Décliné');
  await expect(page.getByTestId('expected-people')).toContainText('17 personnes attendues');

  await row.getByRole('button', { name: 'Supprimer Binta Sall' }).click();
  await page
    .getByRole('dialog', { name: 'Supprimer l’invité ?' })
    .getByRole('button', { name: 'Supprimer' })
    .click();
  await expect(page.getByText('Aucun invité ne correspond')).toBeVisible();
  await page.getByRole('button', { name: 'Effacer la recherche et les filtres' }).click();
  await expect(page.getByTestId('guest-row')).toHaveCount(14);
});

test('sélection : réponse groupée, export CSV de la sélection, suppression groupée', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Version ordinateur (le téléphone a son propre test, plus bas).');
  await openGuests(page);
  await expect(page.getByTestId('guest-row')).toHaveCount(14);
  for (const name of ['Awa Coulibaly', 'Fatou Sow', 'Ibrahim Traoré']) {
    await page.getByRole('checkbox', { name: `Sélectionner ${name}` }).check();
  }
  const bar = page.getByRole('toolbar', { name: 'Actions sur les invités sélectionnés' });
  await expect(bar).toContainText('3 invités sélectionnés');

  await bar.getByRole('button', { name: /Changer la réponse/ }).click();
  await page.getByRole('menuitem', { name: /Confirmé/ }).click();
  await expect(tile(page, /11\s*Confirmés/)).toBeVisible();

  const download = page.waitForEvent('download');
  await bar.getByRole('button', { name: 'Exporter la sélection' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('invites-mariage-de-aissatou-selection.csv');
  const csv = (await file.createReadStream()).toArray();
  const text = Buffer.concat(await csv).toString('utf8');
  expect(text.startsWith('\uFEFFPrénom;Nom;')).toBe(true);
  expect(text.split('\r\n')).toHaveLength(4);
  expect(text).toContain('Fatou;Sow;');

  await bar.getByRole('button', { name: 'Supprimer' }).click();
  const dialog = page.getByRole('dialog', { name: 'Supprimer 3 invités ?' });
  await dialog.getByRole('button', { name: 'Supprimer les 3' }).click();
  await expect(page.getByTestId('guest-row')).toHaveCount(11);
  await expect(bar).toBeHidden();
});

test('importer un fichier CSV : colonnes devinées, doublon ignoré, ligne rejetée', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Version ordinateur (le téléphone a son propre test, plus bas).');
  await openGuests(page);
  await expect(page.getByTestId('guest-row')).toHaveCount(14);
  await page.getByRole('button', { name: 'Importer un fichier CSV' }).click();
  const dialog = page.getByRole('dialog', { name: 'Importer des invités' });

  const csv = [
    'Prénom;Nom;E-mail;Téléphone;Groupe',
    'Ndèye;Fall;ndeye.fall@gmail.com;06 40 50 60 70;Amis',
    'Aminata;Diop;aminata.diop@gmail.com;;Famille',
    ';Mbaye;mbaye@gmail.com;;Amis',
  ].join('\n');
  await dialog.getByLabel('Choisir un fichier CSV').setInputFiles({
    name: 'invites.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv, 'utf8'),
  });

  // Étape 2 : les colonnes sont reconnues toutes seules.
  await expect(
    dialog.getByRole('combobox', { name: 'Champ pour la colonne « E-mail »' }),
  ).toHaveValue('email');
  await dialog.getByRole('button', { name: 'Vérifier les lignes' }).click();

  // Étape 3 : 1 prête, 1 doublon (Aminata est déjà invitée), 1 erreur (prénom manquant).
  await expect(dialog.getByTestId('import-line')).toHaveCount(3);
  await dialog.getByRole('button', { name: 'Importer 1 invité' }).click();

  await expect(dialog.getByRole('status')).toContainText('1 invité a été ajouté');
  await dialog.getByRole('button', { name: 'Voir ma liste' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId('guest-row')).toHaveCount(15);
  await page.reload();
  await expect(page.getByTestId('guest-row')).toHaveCount(15);
});

test('téléphone : cartes, fiche d’un invité, ajout depuis le bas de l’écran', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Version téléphone.');
  await openGuests(page);
  await expect(page.getByTestId('guest-card')).toHaveCount(14);
  await expect(page.getByRole('tab', { name: /^Invités/ })).toBeInViewport();

  // La fiche : la réponse change en un geste.
  await page.getByRole('button', { name: 'Fiche de Awa Coulibaly' }).click();
  const sheet = page.getByRole('dialog', { name: 'Awa Coulibaly' });
  await sheet.getByRole('button', { name: /Confirmé/ }).click();
  await expect(sheet.getByRole('button', { name: /Confirmé/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(page.getByTestId('expected-people')).toContainText('18 personnes attendues');

  // Ajouter : le formulaire dans un panneau du bas.
  await page.getByRole('button', { name: 'Ajouter un invité' }).click();
  const form = page.getByRole('dialog', { name: 'Ajouter un invité' });
  await form.getByRole('textbox', { name: /^Prénom/ }).fill('Binta');
  await form.getByRole('textbox', { name: /^Nom/ }).fill('Sall');
  await form.getByRole('button', { name: /Ajouter l’invité/ }).click();
  await expect(form).toBeHidden();
  await expect(page.getByTestId('guest-card')).toHaveCount(15);

  await page.getByRole('searchbox', { name: 'Rechercher un invité' }).fill('binta');
  await expect(page.getByTestId('guest-card')).toHaveCount(1);
  await expect(page.getByTestId('guest-card')).toContainText('Binta Sall');
});

test('téléphone : sélection groupée, puis import d’un fichier CSV en plein écran', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Version téléphone.');
  await openGuests(page);
  await expect(page.getByTestId('guest-card')).toHaveCount(14);

  await page.getByRole('button', { name: 'Sélectionner', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Sélectionner Awa Coulibaly' }).check();
  await page.getByRole('checkbox', { name: 'Sélectionner Fatou Sow' }).check();
  const bar = page.getByRole('toolbar', { name: 'Actions sur les invités sélectionnés' });
  await bar.getByRole('button', { name: 'Supprimer' }).click();
  await page
    .getByRole('dialog', { name: 'Supprimer 2 invités ?' })
    .getByRole('button', { name: 'Supprimer les 2' })
    .click();
  await expect(page.getByTestId('guest-card')).toHaveCount(12);
  await expect(bar).toBeHidden();

  await page.getByRole('button', { name: 'Importer', exact: true }).click();
  await page.getByRole('button', { name: /Un fichier CSV/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Importer des invités' });
  await expect(dialog).toBeVisible();
  // Plein écran sur téléphone (une fois l'animation d'ouverture finie).
  await expect
    .poll(async () => (await dialog.boundingBox())?.width)
    .toBe(page.viewportSize()?.width);
  await dialog.getByLabel('Choisir un fichier CSV').setInputFiles({
    name: 'invites.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('Prénom;Nom\nNdèye;Fall\n;Mbaye\n', 'utf8'),
  });
  await dialog.getByRole('button', { name: 'Vérifier les lignes' }).click();
  await expect(dialog.getByTestId('import-line')).toHaveCount(2);
  await dialog.getByRole('button', { name: 'Importer 1 invité' }).click();
  await expect(dialog.getByRole('status')).toContainText('1 invité a été ajouté');
  await dialog.getByRole('button', { name: 'Voir ma liste' }).click();
  await expect(page.getByTestId('guest-card')).toHaveCount(13);
});
