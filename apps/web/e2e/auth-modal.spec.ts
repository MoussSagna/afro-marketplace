import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Téléphone : plus de navbar côté client et visiteur (10/12/2026), donc ni icône Profil ni menu Hamburger :
// on passe par l'onglet « Connexion » (phone-no-navbar.spec.ts). Ces tests ne concernent que les grands écrans.
test.skip(({ isMobile }) => isMobile, 'navbar absente sur téléphone');

/**
 * Modal « Se connecter ou s'inscrire » (V2) : ouverte par l'icône Profil ou le menu Hamburger de la navbar.
 * Grands écrans seulement : sur téléphone, plus de navbar côté client et visiteur (10/12/2026).
 */
const TITLE = 'Se connecter ou s’inscrire';

function startPage(_isMobile: boolean) {
  return '/';
}

async function openFromProfile(page: Page) {
  await page.getByRole('banner').getByRole('button', { name: 'Se connecter', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: TITLE });
  await expect(dialog).toBeVisible();
  // Fin de l'animation d'ouverture (opacité et échelle) avant de mesurer.
  await page.waitForFunction("document.getAnimations().every((a) => a.playState !== 'running')");
  await expect
    .poll(async () => (await dialog.evaluate((el) => getComputedStyle(el).transform)) ?? 'none')
    .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  return dialog;
}

test('Profil ouvre la modal : centrée, dimensions de la maquette, sans débordement', async ({
  page,
  isMobile,
}) => {
  await page.goto(startPage(isMobile));
  const dialog = await openFromProfile(page);
  const viewport = page.viewportSize()!;
  const box = (await dialog.boundingBox())!;

  // Centrée horizontalement (et verticalement quand elle tient dans l'écran).
  expect(Math.abs(box.x + box.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(1);
  if (box.height < viewport.height - 32) {
    expect(Math.abs(box.y + box.height / 2 - viewport.height / 2)).toBeLessThanOrEqual(1);
  }
  if (isMobile) {
    // Toute la largeur, moins 16 px de chaque côté ; défile à l'intérieur si besoin.
    expect(Math.round(box.x)).toBe(16);
    expect(Math.round(box.width)).toBe(viewport.width - 32);
  } else {
    expect(box.width).toBeGreaterThanOrEqual(580);
    expect(box.width).toBeLessThanOrEqual(620);
  }
  // Coins de 24 px ; le symbole seul (sans le nom) ; pas de défilement horizontal.
  expect(await dialog.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('24px');
  await expect(dialog.getByRole('img', { name: 'Wenzee' })).toHaveAttribute(
    'src',
    '/wenzee-symbole.svg',
  );
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('fermeture : croix, Échap, clic à côté ; le focus revient au bouton Profil', async ({
  page,
  isMobile,
}) => {
  await page.goto(startPage(isMobile));
  const profile = page
    .getByRole('banner')
    .getByRole('button', { name: 'Se connecter', exact: true });

  let dialog = await openFromProfile(page);
  await dialog.getByRole('button', { name: 'Fermer' }).click();
  await expect(dialog).toBeHidden();
  await expect(profile).toBeFocused();

  dialog = await openFromProfile(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  dialog = await openFromProfile(page);
  await page.mouse.click(5, 5); // sur le voile, à côté de la modal
  await expect(dialog).toBeHidden();
});

test('la page derrière ne défile pas, et le clavier reste dans la modal', async ({
  page,
  isMobile,
}) => {
  await page.goto(startPage(isMobile));
  const dialog = await openFromProfile(page);
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(5, 5);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);

  // Tab fait le tour des éléments de la modal sans en sortir.
  for (let i = 0; i < 15; i += 1) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
});

test('le menu Hamburger ouvre la même modal', async ({ page, isMobile }) => {
  await page.goto(startPage(isMobile));
  const trigger = page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' });
  await trigger.click();
  await page.getByRole('menuitem', { name: 'Se connecter ou s’inscrire' }).click();
  const dialog = page.getByRole('dialog', { name: TITLE });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('menu')).toBeHidden();
  // Le focus est dans la modal, puis revient au bouton du menu à la fermeture.
  await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('onglets : passer à l’inscription garde l’e-mail tapé, validation des champs', async ({
  page,
  isMobile,
}) => {
  await page.goto(startPage(isMobile));
  const dialog = await openFromProfile(page);

  await dialog.getByLabel('Adresse e-mail').fill('awa@example.com');
  await dialog.getByRole('tab', { name: 'S’inscrire' }).click();
  await expect(dialog.getByRole('tab', { name: 'S’inscrire' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(dialog.getByLabel('Adresse e-mail')).toHaveValue('awa@example.com');

  await dialog.getByLabel('Prénom').fill('Awa');
  await dialog.getByLabel('Nom', { exact: true }).fill('Diallo');
  await dialog.getByLabel('Mot de passe', { exact: true }).fill('Bonjour2026');
  await dialog.getByLabel('Confirmation du mot de passe').fill('Bonjour2027');
  await dialog.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(dialog.getByText('Les deux mots de passe ne sont pas identiques')).toBeVisible();

  await dialog.getByRole('tab', { name: 'Se connecter' }).click();
  await dialog.getByRole('tab', { name: 'S’inscrire' }).click();
  await expect(dialog.getByLabel('Prénom')).toHaveValue('Awa');
});

test('connexion réussie : la modal se ferme, on reste sur la page, connecté', async ({
  page,
  isMobile,
}) => {
  const start = startPage(isMobile);
  await page.goto(start);
  const dialog = await openFromProfile(page);

  await dialog.getByLabel('Adresse e-mail').fill('aissatou.ndiaye@example.com');
  await dialog.getByLabel('Mot de passe', { exact: true }).fill('Wenzee2026');
  await dialog.getByRole('button', { name: 'Se connecter', exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(start);
  await expect(page.getByText('Bienvenue, Aïssatou !')).toBeVisible();
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Profil de Aïssatou' }),
  ).toBeVisible();
});

test('« réduire les animations » : la modal s’affiche sans animation', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(startPage(isMobile));
  await page.getByRole('banner').getByRole('button', { name: 'Se connecter', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: TITLE });
  await expect(dialog).toBeVisible();
  // Aucune mise à l'échelle, même pendant l'ouverture.
  expect(await dialog.evaluate((el) => getComputedStyle(el).transform)).toMatch(
    /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/,
  );
});

test('accessibilité de la modal (axe)', async ({ page, isMobile }) => {
  await page.goto(startPage(isMobile));
  await openFromProfile(page);
  await page.waitForTimeout(300);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .include('[role="dialog"]')
    .analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(serious.map((v) => `${v.id} : ${v.help}`)).toEqual([]);
});
