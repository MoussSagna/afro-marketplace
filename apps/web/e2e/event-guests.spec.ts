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
  await expect(page.getByTestId('guest-row')).toHaveCount(14);
}

const tile = (page: Page, label: RegExp) =>
  page
    .getByRole('region', { name: 'Indicateurs des invités' })
    .getByRole('button', { name: label });

test('ajouter, chercher, changer la réponse et supprimer un invité', async ({ page, isMobile }) => {
  test.skip(isMobile, 'La version téléphone de l’onglet viendra dans une PR à part.');
  await openGuests(page);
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
