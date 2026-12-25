import { expect, test, type Page } from '@playwright/test';

/**
 * Téléphone : sur les pages racines des onglets (Favoris, Mes événements, Messages, Profil), une barre fine apparaît en
 * fondu quand le grand titre sort de l'écran, comme les grands titres des apps iOS (`useTabRootHeader`), et
 * disparaît quand il revient. Ordinateur : aucune barre, navbar inchangée.
 */
async function signIn(page: Page, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(retour);
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

const bar = (page: Page) => page.getByTestId('tab-root-header');
const tabBar = (page: Page) => page.getByRole('navigation', { name: 'Onglets' });

/** En haut : pas de barre ; après défilement : la barre et son titre ; en remontant : plus de barre. */
async function expectRevealOnScroll(page: Page, title: string) {
  await expect(bar(page)).toHaveAttribute('data-revealed', 'false');
  await expect(bar(page)).toHaveCSS('opacity', '0');
  await expect(bar(page)).toHaveCSS('pointer-events', 'none');
  await expect(tabBar(page)).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(bar(page)).toHaveAttribute('data-revealed', 'true');
  await expect(bar(page)).toHaveCSS('opacity', '1');
  await expect(bar(page).getByTestId('sticky-title')).toHaveText(title);
  await expect(bar(page).getByTestId('sticky-title')).toHaveCSS('opacity', '1');
  // Fixe en haut de l'écran, pas de Retour ; la barre d'onglets reste.
  expect(Math.round((await bar(page).boundingBox())!.y)).toBe(0);
  await expect(bar(page).getByRole('button', { name: /Retour/ })).toHaveCount(0);
  await expect(tabBar(page)).toBeVisible();
  await expect(page.getByTestId('navbar-bar')).toBeHidden();
  await expect(page.getByTestId('phone-fallback-header')).toHaveCount(0);
  await expectNoHorizontalOverflow(page);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bar(page)).toHaveAttribute('data-revealed', 'false');
  await expect(bar(page)).toHaveCSS('opacity', '0');
  await expectNoHorizontalOverflow(page);
}

test.describe('téléphone (390 × 844)', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, 'téléphone seulement');
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test('Favoris (avec un cœur)', async ({ page }) => {
    await page.goto('/recherche');
    await page.getByRole('button', { name: 'Favori : Saveurs de Dakar' }).click();
    // Atteindre le cœur peut faire défiler la page : la barre d'onglets se réduit alors en rond. Remonter la redéplie.
    await page.evaluate(() => window.scrollTo(0, 0));
    await tabBar(page).getByRole('link', { name: 'Favoris' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Favoris' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Saveurs de Dakar' })).toBeVisible();
    await expectRevealOnScroll(page, 'Favoris');
  });

  test('Mes événements (Aïssatou), avec « + »', async ({ page }) => {
    await signIn(page, '/evenements');
    await expect(page.getByRole('list', { name: 'Mes événements' })).toBeVisible();
    await expectRevealOnScroll(page, 'Mes événements');
    await page.evaluate(() => window.scrollTo(0, 400));
    await bar(page).getByRole('link', { name: 'Créer un événement' }).click();
    await expect(page).toHaveURL('/evenements/nouveau');
  });

  test('Messages (Aïssatou)', async ({ page }) => {
    await signIn(page, '/espace/messages');
    await expect(page.getByRole('heading', { level: 1, name: 'Messages' })).toBeVisible();
    await expect(page.getByTestId('phone-messages').getByRole('link').first()).toBeVisible();
    await expectRevealOnScroll(page, 'Messages');
  });

  test('Profil', async ({ page }) => {
    await signIn(page, '/espace/compte');
    await expect(page.getByTestId('account-home')).toBeVisible();
    await expectRevealOnScroll(page, 'Profil');
  });
});

test('ordinateur (1280 × 800) : aucune barre, navbar inchangée', async ({ page, isMobile }) => {
  test.skip(isMobile, 'ordinateur seulement');
  await page.setViewportSize({ width: 1280, height: 800 });
  await signIn(page, '/evenements');
  for (const url of ['/evenements', '/favoris', '/espace/messages', '/espace/compte']) {
    await page.goto(url);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(bar(page), url).toHaveCount(0);
    await expect(page.getByRole('banner').first(), url).toBeVisible();
  }
});
