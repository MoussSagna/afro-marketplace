import { expect, test } from '@playwright/test';

/** SEO-1 : l'en-tête de chaque page pour Google et les aperçus de partage (WhatsApp, Instagram…). */

const meta = (page: import('@playwright/test').Page, selector: string) =>
  page.locator(`head ${selector}`).getAttribute('content');

test('une fiche prestataire donne son nom, sa ville et sa photo en aperçu de partage', async ({
  page,
}) => {
  await page.goto('/prestataires/saveurs-de-dakar');
  await expect(page.getByRole('heading', { level: 1, name: 'Saveurs de Dakar' })).toBeVisible();
  await expect(page).toHaveTitle(/^Saveurs de Dakar, .+ · Wenzee$/);
  expect(await meta(page, 'meta[property="og:title"]')).toMatch(/^Saveurs de Dakar, /);
  expect(await meta(page, 'meta[name="robots"]')).toBe('index, follow');
  // La couverture du prestataire, pas l'image Wenzee par défaut.
  const image = await meta(page, 'meta[property="og:image"]');
  expect(image).toMatch(/^https?:\/\//);
  expect(image).not.toContain('og-wenzee');
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/prestataires\/saveurs-de-dakar$/,
  );
});

test('les espaces privés et les pages sans contenu restent hors de Google', async ({ page }) => {
  await page.goto('/offres');
  await expect(page).toHaveTitle('Offres & Deals · Wenzee');
  expect(await meta(page, 'meta[name="robots"]')).toBe('noindex, follow');
  await expect(page.locator('head link[rel="canonical"]')).toHaveCount(0);

  await page.goto('/une-adresse-inconnue');
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible();
  expect(await meta(page, 'meta[name="robots"]')).toBe('noindex, follow');
});

test('l’image de partage par défaut est servie', async ({ request }) => {
  const response = await request.get('/og-wenzee.jpg');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('image/jpeg');
});
