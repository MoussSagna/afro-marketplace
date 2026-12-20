import { expect, test, type Page } from '@playwright/test';

/** SEO-1 : l'en-tête de chaque page pour Google et les aperçus de partage (WhatsApp, Instagram…). */

const meta = (page: Page, selector: string) =>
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

test('SEO-2 : les pages fixes et les catégories arrivent avec leur en-tête, sans JavaScript', async ({
  request,
}) => {
  // Ce que lisent Google et WhatsApp : le HTML brut, avant tout JavaScript.
  const faq = await (await request.get('/faq')).text();
  expect(faq).toContain('<title>Questions fréquentes · Wenzee</title>');
  expect(faq).toMatch(/<meta property="og:title" content="Questions fréquentes · Wenzee" \/>/);
  expect(faq).toMatch(/<link rel="canonical" href="[^"]+\/faq" \/>/);

  const category = await (await request.get('/categories/traiteurs')).text();
  expect(category).toContain('<title>Traiteurs afro en Île-de-France · Wenzee</title>');

  const home = await (await request.get('/')).text();
  expect(home).toContain('<title>Prestataires afro pour vos événements · Wenzee</title>');
});

test('SEO-2 : une page pré-générée s’ouvre normalement dans le navigateur', async ({ page }) => {
  await page.goto('/categories/traiteurs');
  await expect(page.getByRole('heading', { level: 1, name: /Traiteurs afro/ })).toBeVisible();
  await expect(page).toHaveTitle('Traiteurs afro en Île-de-France · Wenzee');
});
