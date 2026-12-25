import { expect, test, type Page } from '@playwright/test';

/**
 * Onglet « Budget » de « Mon événement » : répartir le budget, ajouter une dépense avec un acompte, la retrouver
 * après un rechargement, puis noter le solde. Démo : 15 000 €, 14 500 € répartis, un devis de 550 € reçu, aucune dépense.
 */
const BUDGET = '/evenements/evt-mariage-aissatou?onglet=budget';

async function signIn(page: Page) {
  await page.goto(`/connexion?retour=${encodeURIComponent(BUDGET)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(BUDGET);
}

const post = (page: Page, name: string) =>
  page.getByTestId('budget-post').filter({ hasText: name });

for (const [label, size] of [
  ['téléphone (390 × 844)', { width: 390, height: 844 }],
  ['ordinateur (1280 × 800)', { width: 1280, height: 800 }],
] as const) {
  test(`sur ${label} : répartir, ajouter une dépense, dépasser un poste, payer le solde`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await signIn(page);
    const card = page.getByRole('region', { name: 'Budget de l’événement' });
    await expect(card).toContainText(/15\s000\s€encore disponibles/);

    await page.getByRole('button', { name: 'Répartir' }).click();
    const split = page.getByRole('dialog', { name: 'Répartir mon budget' });
    await split.getByLabel('Montant prévu pour Mode & tenues').fill('1200');
    await expect(split.getByRole('status')).toContainText(/800\s€/);
    await split.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(split).toBeHidden();
    await expect(post(page, 'Mode & tenues')).toContainText(/sur 1\s200\s€/);

    await page.getByRole('button', { name: 'Ajouter une dépense' }).click();
    const expense = page.getByRole('dialog', { name: 'Ajouter une dépense' });
    await expense.getByLabel('C’est pour quoi ?').fill('Robe et costumes');
    await expense.getByLabel('Montant', { exact: true }).fill('1500');
    await expense.getByLabel('Poste').selectOption({ label: 'Mode & tenues' });
    await expense.getByText('Un acompte').click();
    await expense.getByLabel('Acompte versé').fill('500');
    await expense.getByRole('button', { name: 'Ajouter' }).click();
    await expect(expense).toBeHidden();

    // Le serveur (mock) garde tout : on relit après un rechargement.
    await page.reload();
    await expect(card).toContainText(/13\s500\s€encore disponibles/);
    await expect(card).toContainText(/500\s€ déjà payés/);
    await expect(post(page, 'Mode & tenues')).toContainText(/300\s€ de trop/);
    const line = post(page, 'Mode & tenues').getByRole('button', { name: /Robe et costumes/ });
    await expect(line).toContainText(/Reste 1\s000\s€/);

    // « À payer » : on note le solde, la dépense est payée.
    const due = page.getByRole('region', { name: 'À payer' });
    await due.getByRole('button', { name: /Robe et costumes/ }).click();
    const payments = page.getByRole('dialog', { name: 'Robe et costumes' });
    await payments.getByRole('button', { name: 'J’ai payé le solde' }).click();
    await expect(payments.getByLabel('Montant payé')).toHaveValue('1000');
    await payments.getByLabel(/Comment/).selectOption('Carte');
    await payments.getByRole('button', { name: 'Enregistrer le paiement' }).click();
    await expect(payments.getByText('Solde payé')).toBeVisible();
    await payments.getByRole('button', { name: /Fermer|Close/ }).click();
    await expect(payments).toBeHidden();
    await expect(due).toBeHidden();
    await expect(line).toContainText('Payé');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test(`sur ${label} : effet d’un devis, dépassement, puis budget augmenté`, async ({ page }) => {
    await page.setViewportSize(size);
    await signIn(page);
    const effect = page.getByRole('region', { name: 'Devis de Compagnie Akwaba' });
    await expect(effect).toContainText(/Il te restera14\s450\s€/);
    await expect(effect).toContainText(/950\s€ de marge/);

    await page.getByRole('button', { name: 'Ajouter une dépense' }).click();
    const expense = page.getByRole('dialog', { name: 'Ajouter une dépense' });
    await expense.getByLabel('C’est pour quoi ?').fill('Château');
    await expense.getByLabel('Montant', { exact: true }).fill('15500');
    await expense.getByLabel('Poste').selectOption({ label: 'Organisation & lieux' });
    await expense.getByRole('button', { name: 'Ajouter' }).click();
    await expect(expense).toBeHidden();
    await expect(page.getByText(/Tu dépasses ton budget de 500\s€/)).toBeVisible();
    await expect(page.getByText('Un poste est au-dessus : Organisation & lieux.')).toBeVisible();
    await expect(effect).toContainText(/Tu dépasseras de1\s050\s€/);

    // « Augmenter mon budget » : l'étape Budget, les suivantes, puis retour ici, sans alerte.
    await page.getByRole('link', { name: 'Augmenter mon budget' }).click();
    await expect(page).toHaveURL(/modifier\?etape=4/);
    await page.getByLabel(/Montant précis/).fill('18000');
    await page.getByRole('button', { name: 'Continuer' }).click();
    await page.getByRole('button', { name: 'Continuer' }).click();
    await page.getByRole('button', { name: /Enregistrer/ }).click();
    await expect(page).toHaveURL(BUDGET);
    await expect(page.getByText(/2\s500\s€/).first()).toBeVisible();
    await expect(page.getByText(/Tu dépasses ton budget/)).toBeHidden();
  });
}
