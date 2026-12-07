import { expect, test } from '@playwright/test';

/**
 * Menu Hamburger V2, visiteur (non connecté) : Langue, Devenir prestataire, Se connecter ou s'inscrire.
 * Sur téléphone, la barre du haut n'existe que sur les pages sans onglets ni en-tête propre (ici, une fiche inconnue :
 * la page « introuvable »).
 */
test('menu visiteur : trois entrées, ouverture, fermeture et modal de connexion', async ({
  page,
  isMobile,
}) => {
  await page.goto(isMobile ? '/prestataires/fiche-inconnue' : '/');
  const trigger = page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' });
  const menu = page.getByRole('menu', { name: 'Ouvrir le menu' });

  await trigger.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem')).toHaveText([
    /^Langue/,
    'Devenir prestataire',
    'Se connecter ou s’inscrire',
  ]);
  // Sous le bouton, aligné à droite, 320 à 360 px sur ordinateur ; adapté à l'écran sur téléphone.
  const triggerBox = (await trigger.boundingBox())!;
  const viewport = page.viewportSize()!;
  // On attend la fin de l'animation d'ouverture (léger zoom) avant de mesurer.
  await expect
    .poll(async () => {
      const b = (await menu.boundingBox())!;
      return Math.round(b.x + b.width - (triggerBox.x + triggerBox.width));
    })
    .toBe(0);
  const box = (await menu.boundingBox())!;
  expect(box.y).toBeGreaterThan(triggerBox.y + triggerBox.height);
  if (isMobile) {
    expect(box.x).toBeGreaterThanOrEqual(15);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width - 15);
  } else {
    expect(box.width).toBeGreaterThanOrEqual(320);
    expect(box.width).toBeLessThanOrEqual(360);
  }

  // Échap, puis clic extérieur, puis deuxième clic sur le bouton.
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await trigger.click();
  await expect(menu).toBeVisible();
  // Radix écoute le clic extérieur juste après l'ouverture : on laisse finir l'animation (un humain n'est pas plus rapide).
  await page.waitForTimeout(300);
  await page.mouse.click(10, viewport.height - 150);
  await expect(menu).toBeHidden();
  await trigger.click();
  await expect(menu).toBeVisible();
  await trigger.click();
  await expect(menu).toBeHidden();

  // « Se connecter ou s'inscrire » ouvre la modal de connexion, sans changer de page.
  const url = page.url();
  await trigger.click();
  await menu.getByRole('menuitem', { name: 'Se connecter ou s’inscrire' }).click();
  await expect(page.getByRole('dialog', { name: 'Se connecter ou s’inscrire' })).toBeVisible();
  expect(page.url()).toBe(url);
});

/**
 * Menu Hamburger, connecté (07/12/2026) : plus de « Notre mission » ni de « Mon espace » ;
 * « Se déconnecter » (avec son icône) ferme la session et ramène à l'accueil.
 */
test('menu connecté : « Se déconnecter » (avec confirmation) remplace « Mon espace »', async ({
  page,
  isMobile,
}) => {
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/espace/demandes');

  await page.goto(isMobile ? '/prestataires/fiche-inconnue' : '/');
  await page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Notre mission' })).toHaveCount(0);
  await expect(menu.getByRole('link', { name: 'Mon espace' })).toHaveCount(0);

  // Une confirmation d'abord : « Annuler » garde la session.
  await menu.getByRole('button', { name: 'Se déconnecter' }).click();
  const confirm = page.getByRole('dialog', { name: 'Se déconnecter ?' });
  await expect(confirm).toBeVisible();
  await expect(menu).toBeHidden();
  await confirm.getByRole('button', { name: 'Annuler' }).click();
  await expect(confirm).toBeHidden();

  await page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' }).click();
  await menu.getByRole('button', { name: 'Se déconnecter' }).click();
  await confirm.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL('/');
  await expect(confirm).toBeHidden();
  // La session est bien fermée : l'espace client renvoie vers la connexion.
  await page.goto('/espace/demandes');
  await expect(page).toHaveURL('/connexion?retour=%2Fespace%2Fdemandes');
});

/** L'avatar à côté du Hamburger, connecté : un lien direct vers le profil (« Mon compte »), sans menu (07/12/2026). */
test('connecté : l’avatar mène directement au profil', async ({ page, isMobile }) => {
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/espace/demandes');

  await page.goto(isMobile ? '/prestataires/saveurs-de-dakar' : '/');
  await page.getByRole('banner').getByRole('link', { name: 'Profil de Aïssatou' }).click();
  await expect(page).toHaveURL('/espace/compte');
  await expect(page.getByRole('menu')).toHaveCount(0);
});
