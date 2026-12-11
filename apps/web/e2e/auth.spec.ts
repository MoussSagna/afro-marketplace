import { expect, test, type Page } from '@playwright/test';

/**
 * « Se connecter » depuis l'accueil : sur ordinateur, l'icône Profil de la navbar ouvre la modal de connexion,
 * dont le lien « comptes de test » mène à la page de connexion ; sur téléphone (pas de barre en haut, comme
 * l'app), l'onglet du bas « Connexion » (« Profil » une fois connecté), qui ouvre la connexion puis « Mon compte ».
 */
async function openLoginFromHome(page: Page, isMobile: boolean) {
  if (isMobile) {
    await page
      .getByRole('navigation', { name: 'Onglets' })
      .getByRole('link', { name: 'Connexion' })
      .click();
    await expect(page).toHaveURL('/connexion?retour=%2Fespace%2Fcompte');
  } else {
    await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'comptes de test' }).click();
    await expect(page).toHaveURL('/connexion');
  }
}

test.describe('connexion de démo', () => {
  for (const { account, url, title } of [
    { account: 'Aïssatou, cliente', url: '/espace/demandes', title: 'Mes demandes' },
    { account: 'Saveurs de Dakar, prestataire', url: '/pro', title: 'Tableau de bord' },
    { account: 'Admin', url: '/admin', title: 'Vue d’ensemble' },
  ]) {
    test(`« ${account} » arrive dans son espace`, async ({ page, isMobile }) => {
      await page.goto('/');
      await openLoginFromHome(page, isMobile);
      await page.getByRole('button', { name: `Se connecter : ${account}` }).click();

      if (isMobile) {
        // Venu de l'onglet Profil : retour sur « Mon compte » (côté client). Un prestataire n'entre pas
        // dans l'espace client (V2-1a) : il arrive sur son tableau de bord.
        await expect(page).toHaveURL(url === '/pro' ? '/pro' : '/espace/compte');
        return;
      }
      await expect(page).toHaveURL(url);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    });
  }

  test('une page protégée renvoie vers la connexion puis revient', async ({ page }) => {
    await page.goto('/espace/reservations');
    await expect(page).toHaveURL('/connexion?retour=%2Fespace%2Freservations');

    await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
    await expect(page).toHaveURL('/espace/reservations');

    // La session survit au rechargement de la page.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Mes réservations' })).toBeVisible();
  });

  test('se déconnecter ramène à l’accueil', async ({ page, isMobile }) => {
    await page.goto('/connexion');
    await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
    await expect(page).toHaveURL('/espace/demandes');

    if (isMobile) {
      // Téléphone : pas de menu du compte en haut ; « Se déconnecter » est sur l'accueil de « Mon compte ».
      await page.goto('/espace/compte');
      await page
        .getByTestId('account-home')
        .getByRole('button', { name: 'Se déconnecter' })
        .click();
      await page
        .getByRole('dialog', { name: 'Se déconnecter ?' })
        .getByRole('button', { name: 'Se déconnecter' })
        .click();
    } else {
      // Ordinateur : le menu Hamburger, avec sa confirmation.
      await page.getByRole('banner').getByRole('button', { name: 'Ouvrir le menu' }).click();
      await page
        .getByRole('dialog', { name: 'Menu' })
        .getByRole('button', { name: 'Se déconnecter' })
        .click();
      await page
        .getByRole('dialog', { name: 'Se déconnecter ?' })
        .getByRole('button', { name: 'Se déconnecter' })
        .click();
    }

    await expect(page).toHaveURL('/');
    if (!isMobile) {
      await expect(page.getByRole('button', { name: 'Se connecter', exact: true })).toBeVisible();
    }
  });
});

test('« Continuer avec Google » (démo) : retour sur la page demandée, connecté', async ({
  page,
  isMobile,
}) => {
  await page.goto('/connexion?retour=%2Ffavoris');
  await page.getByRole('button', { name: 'Continuer avec Google' }).click();
  // Le faux serveur simule Google : retour immédiat sur /connexion/google, puis la page demandée.
  await expect(page).toHaveURL('/favoris');
  // Le compte Google de démo (Awa) est connecté.
  await page.goto('/espace/compte');
  await expect(page).toHaveURL('/espace/compte');
  // L'avatar (lien vers le profil) est dans la navbar du haut, absente sur téléphone (comme l'app).
  if (!isMobile) await expect(page.getByRole('link', { name: 'Profil de Awa' })).toBeVisible();
});

test.describe('page de connexion (refonte du 27/11/2026)', () => {
  test('écran partagé : photo sur toute la hauteur à gauche, formulaire à droite', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/connexion');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Bon retour sur Wenzee' }),
    ).toBeVisible();
    const photo = (await page.getByRole('complementary', { name: 'Wenzee' }).boundingBox())!;
    const form = (await page
      .getByRole('form', { name: 'Se connecter avec un e-mail' })
      .boundingBox())!;
    const viewport = page.viewportSize()!;

    if (isMobile) {
      // Téléphone : la photo en bandeau, le formulaire dessous, sur toute la largeur.
      expect(photo.width).toBe(viewport.width);
      expect(photo.height).toBeLessThan(viewport.height / 2);
      expect(form.y).toBeGreaterThan(photo.y + photo.height);
    } else {
      expect(photo).toMatchObject({
        x: 0,
        y: 0,
        width: viewport.width / 2,
        height: viewport.height,
      });
      expect(form.x).toBeGreaterThan(viewport.width / 2);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await expect(page.getByRole('link', { name: 'Créer un compte' })).toBeVisible();
  });

  test('connexion par email et mot de passe (simulée)', async ({ page }) => {
    await page.goto('/connexion?retour=%2Fespace%2Fmessages');
    await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
    await expect(page.getByText('Adresse email invalide')).toBeVisible();

    await page.getByLabel('Adresse e-mail').fill('aissatou.ndiaye@example.com');
    await page.getByLabel('Mot de passe', { exact: true }).fill('Faux2026');
    await page.getByRole('button', { name: 'Afficher le mot de passe' }).click();
    await expect(page.getByLabel('Mot de passe', { exact: true })).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText('Email ou mot de passe incorrect.');

    await page.getByLabel('Mot de passe', { exact: true }).fill('Wenzee2026');
    await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
    await expect(page).toHaveURL('/espace/messages');
  });

  test('« Créer un compte » : inscription complète avec le code de démo', async ({ page }) => {
    await page.goto('/connexion');
    await page.getByRole('link', { name: 'Créer un compte' }).click();
    await expect(page).toHaveURL('/inscription');

    await page.getByLabel('Prénom').fill('Fatou');
    await page.getByLabel('Nom', { exact: true }).fill('Diallo');
    await page.getByLabel('Adresse e-mail').fill('fatou.e2e@example.com');
    await page.getByLabel('Mot de passe', { exact: true }).fill('Bonjour2026');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Créer mon compte' }).click();

    await expect(page.getByRole('heading', { name: 'Vérifiez votre e-mail' })).toBeVisible();
    await page.getByLabel('Code à 6 chiffres').fill('123456');
    await page.getByRole('button', { name: 'Confirmer' }).click();
    await expect(page).toHaveURL('/espace/demandes');
  });
});

test('le menu du compte s’ouvre sans bloquer le défilement ni décaler la page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'pas de barre en haut sur téléphone (navbar V2, comme l’app)');
  await page.goto('/connexion');
  // Le menu du compte (avatar qui ouvre un menu) ne reste que dans le back-office.
  await page.getByRole('button', { name: 'Se connecter : Admin' }).click();
  await expect(page).toHaveURL('/admin');
  const avatar = page.getByRole('button', { name: 'Menu de Nadia' });
  const before = (await avatar.boundingBox())!;

  await avatar.click();
  await expect(page.getByRole('menuitem', { name: 'Se déconnecter' })).toBeVisible();
  // Un menu modal poserait `data-scroll-locked` (et retirerait la barre de défilement : la page bougeait).
  await expect(page.locator('body')).not.toHaveAttribute('data-scroll-locked');
  expect((await avatar.boundingBox())!.x).toBe(before.x);
  // Le panneau s'ouvre sous la navbar, sans la chevaucher.
  const navbarBottom = await page
    .getByRole('banner')
    .evaluate((el) => el.getBoundingClientRect().bottom);
  expect((await page.getByRole('menu').boundingBox())!.y).toBeGreaterThanOrEqual(navbarBottom - 1);
});
