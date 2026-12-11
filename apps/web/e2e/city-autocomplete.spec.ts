import { expect, test } from '@playwright/test';

/**
 * Autocomplétion des villes (API Géo). Ici, comme dans tous les tests Playwright (mode « e2e »),
 * MSW remplace geo.api.gouv.fr par la fausse API (mocks/handlers/geo.ts) : pas d'appel à Internet.
 */

test('création d’événement : choisir sa ville dans la liste remplit le code postal', async ({
  page,
}) => {
  await page.goto(`/connexion?retour=${encodeURIComponent('/evenements/nouveau')}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/evenements/nouveau');

  await page.getByRole('radio', { name: /Anniversaire/ }).click();
  await page.getByRole('button', { name: /^Continuer/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Quand et où ?' })).toBeVisible();

  const city = page.getByRole('combobox', { name: 'Ville' });
  await city.pressSequentially('bobi');
  await page.getByRole('option', { name: /Bobigny/ }).click();
  await expect(city).toHaveValue('Bobigny');
  await expect(page.getByLabel('Code postal')).toHaveValue('93000');
  await expect(page.getByRole('option')).toHaveCount(0);

  // Au clavier : flèche bas puis Entrée choisit la 2e commune (le Montreuil du Pas-de-Calais).
  await city.fill('');
  await page.getByLabel('Code postal').fill('');
  await city.pressSequentially('montr');
  await expect(page.getByRole('option')).toHaveCount(2);
  await city.press('ArrowDown');
  await city.press('Enter');
  await expect(city).toHaveValue('Montreuil');
  await expect(page.getByLabel('Code postal')).toHaveValue('62170');
});

test('recherche : « Où ? » propose les communes de France avec leur département', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'la pilule de recherche est réservée aux grands écrans');
  await page.goto('/');
  const pill = page.getByRole('search', { name: 'Rechercher un prestataire' });
  await pill.getByLabel('Où ?').pressSequentially('saint-d');
  await expect(pill.getByRole('option', { name: /La Réunion/ })).toBeVisible();
  await pill.getByRole('option', { name: /Seine-Saint-Denis/ }).click();
  await expect(pill.getByLabel('Où ?')).toHaveValue('Saint-Denis');
});
