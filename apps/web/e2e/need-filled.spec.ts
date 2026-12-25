import { expect, test, type Page } from '@playwright/test';

/**
 * « Publier un besoin », PR 4 : de la proposition au besoin « Pourvu ». Démo : le DJ s'est proposé pour le mariage
 * d'Aïssatou. Elle lui demande un devis, il voit « Vient de ta proposition », elle accepte : le besoin est pourvu.
 */
const NEED = '/evenements/evt-mariage-aissatou/besoins/need-dj-mariage';

/** Avec l'adresse e-mail : le DJ n'est pas dans les comptes de démo en un clic. */
async function signInAs(page: Page, email: string, retour: string) {
  await page.goto('/deconnexion');
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill('Wenzee2026');
  await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
  await expect(page).toHaveURL(retour);
}

test('proposition, devis demandé, devis accepté : le besoin est pourvu', async ({ page }) => {
  await signInAs(page, 'aissatou.ndiaye@example.com', NEED);
  await page.getByRole('link', { name: 'Demander le devis à DJ Makossa Vibes' }).click();
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
  await expect(page).toHaveURL(/\/espace\/messages\/conv-.+\?envoyee=1/);

  await signInAs(page, 'dj-makossa-vibes@example.com', '/pro/opportunites?onglet=mes-propositions');
  await expect(page.getByText('Devis demandé')).toBeVisible();
  await page.goto('/pro/demandes');
  const request = page.locator('tr, article').filter({ hasText: 'Vient de ta proposition' });
  await request.getByRole('link').first().click();
  await expect(page.getByText('Vient de ta proposition')).toBeVisible();
  await page.getByRole('link', { name: 'Envoyer un devis' }).click();
  await page.getByLabel('Libellé de la ligne 1').fill('Soirée DJ');
  await page.getByLabel('Quantité ligne 1').fill('1');
  await page.getByLabel('Prix unitaire ligne 1').fill('600');
  await page.getByRole('button', { name: 'Envoyer le devis' }).click();
  await expect(page.getByRole('article', { name: 'Devis n° 1' })).toBeVisible();

  await signInAs(page, 'aissatou.ndiaye@example.com', NEED);
  await page.getByRole('link', { name: 'Voir la demande' }).click();
  await page.getByRole('button', { name: 'Accepter le devis' }).click();
  await page.getByLabel('Adresse de l’événement').fill('8 allée des Baobabs, 93200 Saint-Denis');
  await page.getByRole('button', { name: 'Confirmer la réservation' }).click();
  await expect(page.getByRole('heading', { name: 'Réservation confirmée' })).toBeVisible();

  await page.goto(NEED);
  await expect(page.getByText('Pourvu', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Demander le devis/ })).toHaveCount(0);
});
