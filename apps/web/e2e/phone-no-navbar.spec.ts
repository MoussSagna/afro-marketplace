import { expect, test, type Page } from '@playwright/test';

/**
 * Téléphone : plus de navbar (logo + ☰) côté client et visiteur, sur aucune page (demande de Mouss, 10/12/2026).
 * À la place : la barre d'onglets du bas, ou l'en-tête de la page (`MobilePageHeader`), ou l'en-tête de secours
 * (« Retour »). L'espace prestataire aussi (15/12/2026), avec les onglets du mode pro de l'app.
 */
const navbarLogo = (page: Page) => page.getByTestId('navbar-bar');

async function signIn(page: Page, account: string, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: `Se connecter : ${account}` }).click();
  await expect(page).toHaveURL(retour);
}

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.setViewportSize({ width: 390, height: 844 });
});

test('visiteur : aucune page n’affiche la navbar', async ({ page }) => {
  for (const [url, heading] of [
    ['/', null],
    ['/recherche', null],
    ['/connexion', null],
    ['/faq', null],
    ['/prestataires/saveurs-de-dakar', /Saveurs de Dakar/],
    ['/prestataires/nimporte-quoi', 'Page introuvable'],
  ] as const) {
    await page.goto(url);
    if (heading) await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    else await page.waitForLoadState('networkidle');
    await expect(navbarLogo(page), url).toBeHidden();
  }
  // Une page sans onglets ni en-tête propre : l'en-tête de secours ramène à l'accueil.
  await page.goto('/prestataires/nimporte-quoi');
  await page.getByTestId('phone-fallback-header').getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL('/');
});

test('cliente : événements, devis, demande de devis, sans navbar ; Retour unique', async ({
  page,
}) => {
  await signIn(page, 'Aïssatou, cliente', '/evenements');
  await expect(navbarLogo(page)).toBeHidden();
  for (const [url, title, back] of [
    ['/evenements/evt-mariage-aissatou/devis', 'Demander les devis', 'Retour à l’événement'],
    ['/prestataires/glow-by-aminata/demande', 'Demander un devis', 'Retour au profil'],
  ] as const) {
    await page.goto(url);
    const h1 = page.getByRole('heading', { level: 1, name: title });
    await expect(h1).toBeVisible();
    await expect(navbarLogo(page), url).toBeHidden();
    // Le titre commence sous l'en-tête fixe ; un seul « Retour » sur la page.
    const header = (await page.getByTestId('mobile-page-header').boundingBox())!;
    expect((await h1.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
    await expect(page.getByRole('button', { name: back })).toHaveCount(1);
    await expect(page.getByRole('link', { name: back })).toHaveCount(0);
  }
  // Ouverte directement (pas d'historique dans le site) : Retour mène au profil du prestataire.
  await page.getByRole('button', { name: 'Retour au profil' }).click();
  await expect(page).toHaveURL('/prestataires/glow-by-aminata');
});

test('espace prestataire : pas de navbar, la barre d’onglets du mode pro', async ({ page }) => {
  await signIn(page, 'Saveurs de Dakar, prestataire', '/pro');
  await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible();
  await expect(navbarLogo(page)).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Onglets' })).toBeVisible();
});
