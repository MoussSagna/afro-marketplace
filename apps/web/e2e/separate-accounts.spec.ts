import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * V2-1a, comptes séparés (PR B, site) : un compte est client OU prestataire.
 * - Une adresse de l'autre côté, tapée à la main, renvoie dans son propre espace.
 * - Aucun lien vers l'autre côté n'est visible : en-tête, menu Hamburger (téléphone compris), pied de page.
 * Joué sur les deux projets (ordinateur et téléphone Pixel 7).
 */

const PROVIDER = 'Saveurs de Dakar, prestataire';
const CLIENT = 'Aïssatou, cliente';

async function signInAs(page: Page, account: string, home: string) {
  await page.goto('/deconnexion');
  await page.goto('/connexion');
  await page.getByRole('button', { name: `Se connecter : ${account}` }).click();
  await expect(page).toHaveURL(home);
}

/** Les adresses de tous les liens d'une zone (visibles ou repliés). */
async function hrefsIn(zone: Locator): Promise<string[]> {
  return zone
    .locator('a[href]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
}

/** Les pages du côté client : un prestataire ne doit jamais y être envoyé par un lien. */
const isClientSide = (href: string) =>
  ['/recherche', '/favoris', '/evenements', '/espace', '/categories', '/devenir-prestataire'].some(
    (path) => href === path || href.startsWith(`${path}/`) || href.startsWith(`${path}?`),
  ) ||
  href === '/' ||
  /^\/prestataires\/[^/]+\/demande/.test(href);

/** Les pages du côté prestataire : une cliente ne doit jamais y être envoyée par un lien. */
const isProviderSide = (href: string) =>
  href === '/pro' ||
  href.startsWith('/pro/') ||
  href.startsWith('/pro?') ||
  href.startsWith('/devenir-prestataire');

/**
 * Toutes les adresses visibles d'une page connectée : en-tête (absent de certaines pages sur téléphone,
 * remplacé par la barre d'onglets), barre d'onglets, menu Hamburger (s'il y a un en-tête) et pied de page.
 * Renvoie aussi si le Hamburger a pu être ouvert.
 */
async function visibleLinks(page: Page, expectedInMenu: string) {
  const zones: Record<string, string[]> = {};
  const header = page.getByRole('banner');
  const tabBar = page.getByRole('navigation', { name: 'Onglets' });
  await expect(page.getByRole('main')).toBeVisible();
  if (await header.count()) zones['en-tête'] = await hrefsIn(header);
  if (await tabBar.count()) zones['onglets'] = await hrefsIn(tabBar);
  zones['pied de page'] = await hrefsIn(page.getByRole('contentinfo'));
  let menuChecked = false;
  if (await header.getByRole('button', { name: 'Ouvrir le menu' }).count()) {
    const menu = await openHamburger(page);
    await expect(menu.getByRole('link', { name: expectedInMenu })).toBeVisible();
    zones['Hamburger'] = await hrefsIn(menu);
    await page.keyboard.press('Escape');
    menuChecked = true;
  }
  return { zones, menuChecked };
}

async function openHamburger(page: Page): Promise<Locator> {
  await page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  return menu;
}

test.describe('prestataire connecté (Saveurs de Dakar)', () => {
  test.beforeEach(async ({ page }) => {
    await signInAs(page, PROVIDER, '/pro');
  });

  test('les adresses du côté client renvoient au tableau de bord', async ({ page }) => {
    for (const url of [
      '/',
      '/recherche',
      '/recherche?categorie=traiteurs',
      '/categories/traiteurs',
      '/favoris',
      '/evenements',
      '/espace/demandes',
      '/espace/reservations',
      '/espace/compte',
      '/devenir-prestataire',
      '/prestataires/mama-coiffure',
      '/prestataires/mama-coiffure/demande',
      '/prestataires/saveurs-de-dakar/demande',
    ]) {
      await page.goto(url);
      await expect(page, `${url} → /pro`).toHaveURL('/pro');
      await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible();
    }
  });

  test('sa propre page publique s’ouvre en aperçu, sans demande de devis', async ({ page }) => {
    await page.goto('/prestataires/saveurs-de-dakar');
    await expect(page.getByRole('heading', { level: 1, name: /Saveurs de Dakar/ })).toBeVisible();
    await expect(page.getByText('Aperçu de ta page publique')).toBeVisible();
    await expect(page.getByRole('link', { name: /Demander un devis|Contacter/ })).toHaveCount(0);
  });

  test('aucun lien vers le côté client : en-tête, menu Hamburger, pied de page', async ({
    page,
  }) => {
    let menuSeen = false;
    for (const url of ['/pro', '/pro/compte', '/faq']) {
      await page.goto(url);
      const { zones, menuChecked } = await visibleLinks(page, 'Tableau de bord');
      menuSeen ||= menuChecked;
      for (const [zone, hrefs] of Object.entries(zones)) {
        expect(hrefs.filter(isClientSide), `${url}, ${zone} : liens du côté client`).toEqual([]);
      }
    }
    expect(menuSeen, 'le menu Hamburger a été vérifié').toBe(true);
    // Pas de bouton pour changer de côté.
    await page.goto('/pro');
    await expect(page.getByRole('link', { name: /mode client|mode pro/i })).toHaveCount(0);
  });
});

test.describe('cliente connectée (Aïssatou)', () => {
  test.beforeEach(async ({ page }) => {
    await signInAs(page, CLIENT, '/espace/demandes');
  });

  test('les adresses du côté prestataire renvoient à l’espace client', async ({ page }) => {
    for (const url of [
      '/pro',
      '/pro/demandes',
      '/pro/agenda',
      '/pro/messages',
      '/pro/profil',
      '/pro/compte',
      '/pro/onboarding',
      '/devenir-prestataire',
    ]) {
      await page.goto(url);
      await expect(page, `${url} → /espace/demandes`).toHaveURL('/espace/demandes');
      await expect(page.getByRole('heading', { level: 1, name: 'Mes demandes' })).toBeVisible();
    }
  });

  test('aucun lien vers le côté prestataire : en-tête, menu Hamburger, pied de page', async ({
    page,
  }) => {
    // Sur téléphone, la cliente navigue avec la barre d'onglets (pas de Hamburger) : on vérifie l'un ou l'autre.
    let menuSeen = false;
    for (const url of ['/espace/demandes', '/', '/faq']) {
      await page.goto(url);
      const { zones, menuChecked } = await visibleLinks(page, 'Favoris');
      menuSeen ||= menuChecked || 'onglets' in zones;
      for (const [zone, hrefs] of Object.entries(zones)) {
        expect(hrefs.filter(isProviderSide), `${url}, ${zone} : liens du côté pro`).toEqual([]);
      }
    }
    expect(menuSeen, 'le menu Hamburger ou la barre d’onglets a été vérifié').toBe(true);
  });
});

test('inscription : le choix « Je suis prestataire » mène à la création du profil', async ({
  page,
}) => {
  await page.goto('/deconnexion');
  await page.goto('/devenir-prestataire');
  await page.getByRole('link', { name: 'Créer mon profil gratuitement' }).first().click();
  await expect(page).toHaveURL(/\/inscription\?type=prestataire/);
  await expect(page.getByRole('radio', { name: /Je suis prestataire/ })).toBeChecked();

  await page.getByLabel('Prénom').fill('Moussa');
  await page.getByLabel('Nom', { exact: true }).fill('Diallo');
  // Une adresse différente par projet (ordinateur / téléphone) : un e-mail = un compte.
  await page.getByLabel('Adresse e-mail').fill(`moussa.${test.info().project.name}@example.com`);
  await page.getByRole('textbox', { name: 'Mot de passe' }).fill('Bonjour2026');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await page.getByLabel('Code à 6 chiffres').fill('123456');
  await page.getByRole('button', { name: 'Confirmer' }).click();

  await expect(page).toHaveURL('/pro/onboarding');
  // Compte neuf : le tutoriel du prestataire d'abord (voir tutorial.spec.ts).
  await expect(page.getByRole('dialog', { name: 'Crée ta page en 10 minutes' })).toBeVisible();
  await page.getByRole('button', { name: 'Passer' }).click();
  await expect(page.getByRole('heading', { name: 'Qui es-tu ?' })).toBeVisible();
});
