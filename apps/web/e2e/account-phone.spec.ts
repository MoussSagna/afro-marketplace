import { expect, test, type Page } from '@playwright/test';

/**
 * « Mon compte » sur téléphone, façon app : un accueil (photo, nom, cartes de rubriques, « Se déconnecter »),
 * puis chaque rubrique en plein écran avec « ← titre ». Sur ordinateur, la page n'a pas changé.
 * Les captures sont jointes au rapport Playwright (rien dans le dépôt).
 */

async function signInAs(page: Page, account: string, retour: string) {
  await page.goto('/deconnexion');
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: `Se connecter : ${account}` }).click();
  await expect(page).toHaveURL(retour);
}

const home = (page: Page) => page.getByTestId('account-home');
const noHorizontalScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

test.describe('téléphone', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'Parcours téléphone (projet « mobile »)');
  });

  test('cliente : « Mes demandes » et « Mes réservations » depuis le Profil (question n° 80)', async ({
    page,
  }, testInfo) => {
    await signInAs(page, 'Aïssatou, cliente', '/espace/compte');
    const tabs = page.getByRole('navigation', { name: 'Onglets' });

    await home(page)
      .getByRole('link', { name: /^Mes demandes/ })
      .click();
    await expect(page).toHaveURL('/espace/demandes');
    await expect(page.getByRole('heading', { level: 1, name: 'Mes demandes' })).toBeVisible();
    // On reste dans l'onglet « Profil » : le toucher ramène à l'accueil du compte.
    await expect(tabs.getByRole('link', { name: 'Profil' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    // Ni les grands onglets de l'espace client : la flèche « ← » ramène au Profil.
    await expect(page.getByRole('navigation', { name: 'Espace client' })).toBeHidden();
    await expect(page.getByRole('link', { name: 'Retour à Mon compte' })).toBeVisible();
    await testInfo.attach('mes-demandes', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await page.getByRole('link', { name: 'Retour à Mon compte' }).click();
    await expect(home(page)).toBeVisible();
    await home(page)
      .getByRole('link', { name: /^Mes réservations/ })
      .click();
    await expect(page).toHaveURL('/espace/reservations');
    await expect(tabs.getByRole('link', { name: 'Profil' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('heading', { level: 1, name: 'Mes réservations' })).toBeVisible();
    await page.getByRole('link', { name: 'Retour à Mon compte' }).click();
    await expect(page).toHaveURL('/espace/compte');
    await noHorizontalScroll(page);
  });

  test('cliente : l’accueil du compte, chaque rubrique puis retour', async ({ page }, testInfo) => {
    await signInAs(page, 'Aïssatou, cliente', '/espace/compte');

    // Pas de bannière ni de titre visible ; un h1 pour les lecteurs d'écran.
    await expect(home(page)).toBeVisible();
    await expect(page.getByTestId('account-banner')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Mon compte' })).toBeAttached();
    await expect(page.getByRole('navigation', { name: 'Rubriques du compte' })).toHaveCount(0);
    // Ni la rangée de liens de l'espace client en haut, ni flèche de retour.
    await expect(page.getByRole('navigation', { name: 'Espace client' })).toBeHidden();
    await expect(page.getByRole('link', { name: 'Retour à Mon compte' })).toHaveCount(0);

    // En haut : photo (crayon), nom, e-mail, badge, ville et date d'inscription.
    await expect(
      home(page).getByRole('button', { name: 'Changer la photo de profil' }),
    ).toBeVisible();
    await expect(home(page).getByText('aissatou.ndiaye@example.com')).toBeVisible();
    await expect(home(page).getByTestId('account-type-badge')).toHaveText('Particulier');
    await expect(home(page).getByText(/membre depuis \p{L}+ \d{4}/iu)).toBeVisible();

    // Les trois cartes (plus de « Mon activité »), et pas de « Devenir prestataire ».
    for (const title of ['Demandes et réservations', 'Mon compte', 'Aide']) {
      await expect(home(page).getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    await expect(home(page).getByRole('heading', { level: 2, name: 'Mon activité' })).toHaveCount(
      0,
    );
    await expect(home(page).getByRole('link', { name: /Questions fréquentes/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Devenir prestataire/ })).toHaveCount(0);

    // La barre d'onglets du bas reste là, « Profil » actif.
    const tabs = page.getByRole('navigation', { name: 'Onglets' });
    await expect(tabs.getByRole('link', { name: 'Profil' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await noHorizontalScroll(page);
    await testInfo.attach('accueil du compte, cliente', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });

    for (const [label, query] of [
      ['Informations personnelles', 'informations'],
      ['Notifications', 'notifications'],
      ['Sécurité', 'securite'],
      ['Préférences', 'preferences'],
    ] as const) {
      await home(page)
        .getByRole('link', { name: new RegExp(`^${label}`) })
        .click();
      await expect(page).toHaveURL(`/espace/compte?rubrique=${query}`);
      await expect(page.getByRole('heading', { level: 1, name: label })).toBeVisible();
      await expect(tabs.getByRole('link', { name: 'Profil' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await noHorizontalScroll(page);
      if (query === 'notifications') {
        // Sur le site : E-mail et SMS, pas « Application ».
        await expect(
          page.getByRole('switch', { name: 'Nouveaux messages par e-mail' }),
        ).toBeVisible();
        await expect(page.getByRole('switch', { name: 'Nouveaux messages par sms' })).toBeVisible();
        await expect(page.getByRole('switch', { name: /par application/ })).toHaveCount(0);
        await testInfo.attach('rubrique Notifications', {
          body: await page.screenshot({ fullPage: true }),
          contentType: 'image/png',
        });
      }
      await page.getByRole('link', { name: 'Retour à Mon compte' }).click();
      await expect(page).toHaveURL('/espace/compte');
      await expect(home(page)).toBeVisible();
    }

    // Le bloc du haut ouvre aussi les informations personnelles.
    await home(page)
      .getByRole('link', { name: /informations personnelles$/ })
      .click();
    await expect(page).toHaveURL('/espace/compte?rubrique=informations');
  });

  test('cliente : « Se déconnecter » demande confirmation', async ({ page }, testInfo) => {
    await signInAs(page, 'Aïssatou, cliente', '/espace/compte');
    await home(page).getByRole('button', { name: 'Se déconnecter' }).click();
    const dialog = page.getByRole('dialog', { name: 'Se déconnecter ?' });
    await expect(dialog).toBeVisible();
    // Un panneau qui monte du bas de l'écran (on attend la fin de l'animation).
    await expect
      .poll(async () => {
        const box = (await dialog.boundingBox())!;
        return Math.round(box.y + box.height);
      })
      .toBe(page.viewportSize()!.height);
    await testInfo.attach('confirmation de déconnexion', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await dialog.getByRole('button', { name: 'Annuler' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL('/espace/compte');

    await home(page).getByRole('button', { name: 'Se déconnecter' }).click();
    await page
      .getByRole('dialog', { name: 'Se déconnecter ?' })
      .getByRole('button', { name: 'Se déconnecter' })
      .click();
    await expect(page).toHaveURL('/');
  });

  test('prestataire : accueil sans « Mon activité » ni « Préférences »', async ({
    page,
  }, testInfo) => {
    await signInAs(page, 'Saveurs de Dakar, prestataire', '/pro');
    await page.goto('/pro/compte');
    await expect(home(page)).toBeVisible();
    await expect(home(page).getByTestId('account-type-badge')).toHaveText('Prestataire');
    await expect(home(page).getByRole('heading', { level: 2, name: 'Mon activité' })).toHaveCount(
      0,
    );
    await expect(home(page).getByRole('link', { name: /^Préférences/ })).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Espace prestataire (mobile)' })).toHaveCount(
      0,
    );
    await noHorizontalScroll(page);
    await testInfo.attach('accueil du compte, prestataire', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });

    for (const [label, query] of [
      ['Informations personnelles', 'informations'],
      ['Notifications', 'notifications'],
      ['Sécurité', 'securite'],
    ] as const) {
      await home(page)
        .getByRole('link', { name: new RegExp(`^${label}`) })
        .click();
      await expect(page).toHaveURL(`/pro/compte?rubrique=${query}`);
      await expect(page.getByRole('heading', { level: 1, name: label })).toBeVisible();
      await page.getByRole('link', { name: 'Retour à Mon compte' }).click();
      await expect(page).toHaveURL('/pro/compte');
    }
  });
});

test('ordinateur : « Mon compte » n’a pas changé', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Vue ordinateur');
  await signInAs(page, 'Aïssatou, cliente', '/espace/compte');
  await expect(page.getByTestId('account-banner')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Mon compte' })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Rubriques du compte' });
  await expect(nav.getByRole('link', { name: 'Informations personnelles' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(
    page.getByRole('heading', { level: 2, name: 'Informations personnelles' }),
  ).toBeVisible();
  await expect(page.getByTestId('account-home')).toHaveCount(0);
  // Les trois canaux restent sur ordinateur.
  await nav.getByRole('link', { name: 'Notifications' }).click();
  await expect(
    page.getByRole('switch', { name: 'Nouveaux messages par application' }),
  ).toBeAttached();
});
