import { expect, test } from '@playwright/test';

// Téléphone : plus de navbar côté client et visiteur (10/12/2026), donc plus de menu Hamburger : ces tests ne
// concernent que les grands écrans.
test.skip(({ isMobile }) => isMobile, 'navbar absente sur téléphone');

/**
 * Menu Hamburger V2, visiteur (non connecté) : Langue, Devenir prestataire, Se connecter ou s'inscrire.
 * Grands écrans seulement : sur téléphone, plus de navbar côté client et visiteur (10/12/2026).
 */
test('menu visiteur : trois entrées, ouverture, fermeture et modal de connexion', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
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
 * Menu Hamburger, connecté (08/12/2026) : Recherche, Favoris, Événements, Messages (20/12/2026), Profil | Notifications, Langue |
 * Se déconnecter (en rouge, avec confirmation), qui ferme la session et ramène à l'accueil.
 */
test('menu connecté : ordre, séparateurs, « Se déconnecter » en rouge et sa confirmation', async ({
  page,
}) => {
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/espace/demandes');

  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  const nav = menu.getByRole('navigation', { name: 'Navigation principale' });
  // L'ordre exact, séparateurs compris.
  expect(
    await nav.locator('a, button, [role="separator"]').evaluateAll((elements) =>
      elements.map((el) => {
        if (el.getAttribute('role') === 'separator') return '—';
        // La pastille des non-lus de « Messages » n'entre pas dans le libellé.
        const copy = el.cloneNode(true) as Element;
        copy.querySelector('[data-testid="menu-unread"]')?.remove();
        return copy.textContent;
      }),
    ),
  ).toEqual([
    'Recherche',
    'Favoris',
    'Événements',
    'Messages',
    'Profil',
    '—',
    'Notifications',
    'LangueFrançais',
    '—',
    'Se déconnecter',
  ]);
  // Des séparateurs fins et visibles (1 px).
  for (const separator of await nav.getByRole('separator').all()) {
    await expect(separator).toBeVisible();
    expect(Math.round((await separator.boundingBox())!.height)).toBe(1);
  }
  await expect(menu.getByRole('link', { name: 'Notre mission' })).toHaveCount(0);
  await expect(menu.getByRole('link', { name: 'Mon espace' })).toHaveCount(0);

  // « Se déconnecter » : le rouge du thème (--destructive), pour le texte et l'icône.
  const signOut = menu.getByRole('button', { name: 'Se déconnecter' });
  const red = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--destructive)';
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(red).toBe('rgb(180, 35, 24)');
  // Tout en bas du menu (la marge intérieure du panneau : 24 px), une fois l'ouverture animée terminée.
  await page.waitForFunction("document.getAnimations().every((a) => a.playState !== 'running')");
  const panel = (await menu.boundingBox())!;
  const button = (await signOut.boundingBox())!;
  expect(Math.round(panel.y + panel.height - (button.y + button.height))).toBe(24);
  await expect(signOut).toHaveCSS('color', red);
  await expect(signOut.locator('svg')).toHaveCSS('color', red);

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
test('connecté : l’avatar mène directement au profil', async ({ page }) => {
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/espace/demandes');

  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: 'Profil de Aïssatou' }).click();
  await expect(page).toHaveURL('/espace/compte');
  await expect(page.getByRole('menu')).toHaveCount(0);
});

/**
 * « Messages » dans le menu (20/12/2026, choix de Mouss) : la pastille des non-lus, puis la messagerie,
 * page à part sans les grands onglets de l'espace client (qui gardent Mes demandes, Réservations, Mes avis, Mon compte).
 */
test('menu connecté : « Messages » ouvre la messagerie, sortie des onglets de l’espace', async ({
  page,
}) => {
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/espace/demandes');
  await expect(
    page.getByRole('navigation', { name: 'Espace client' }).getByRole('link'),
  ).toHaveText(['Mes demandes', 'Réservations', 'Mes avis', 'Mon compte']);

  await page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  const messages = menu.getByRole('link', { name: /^Messages/ });
  await expect(messages.getByTestId('menu-unread')).toContainText('non lu');
  await messages.click();

  await expect(page).toHaveURL('/espace/messages');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('list', { name: 'Conversations' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Espace client' })).toHaveCount(0);
});
