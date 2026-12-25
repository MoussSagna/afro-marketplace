import { expect, test, type Page } from '@playwright/test';

/**
 * Onglet « Budget » de « Mon événement » : répartir le budget, ajouter une dépense avec un acompte, la retrouver
 * après un rechargement. Démo : 15 000 €, 14 500 € répartis, un devis de 550 € reçu, aucune dépense.
 */
const BUDGET = '/evenements/evt-mariage-aissatou?onglet=budget';

const post = (page: Page, name: string) =>
  page.getByTestId('budget-post').filter({ hasText: name });

for (const [label, size] of [
  ['téléphone (390 × 844)', { width: 390, height: 844 }],
  ['ordinateur (1280 × 800)', { width: 1280, height: 800 }],
] as const) {
  test(`sur ${label} : répartir, ajouter une dépense, dépasser un poste`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(`/connexion?retour=${encodeURIComponent(BUDGET)}`);
    await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
    await expect(page).toHaveURL(BUDGET);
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
    await expect(page.getByRole('button', { name: /Robe et costumes/ })).toContainText(
      /Reste 1\s000\s€/,
    );
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
