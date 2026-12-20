import { expect, test, type Page } from '@playwright/test';

/**
 * Messagerie sur téléphone, façon app (maquette du 10/12/2026) : liste avec filtres et recherche,
 * fil en plein écran. Sur ordinateur, la messagerie n'a pas changé.
 * Les captures sont jointes au rapport Playwright (rien dans le dépôt).
 */

async function signIn(page: Page) {
  await page.goto('/connexion?retour=%2Fespace%2Fmessages');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/espace/messages');
}

const list = (page: Page) => page.getByRole('list', { name: 'Conversations' });
const noHorizontalScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

test.describe('téléphone', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'Parcours téléphone (projet « mobile »)');
  });

  test('liste : filtres, recherche, barre d’onglets', async ({ page }, testInfo) => {
    await signIn(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Messages' })).toBeVisible();
    // Ni la rangée de liens de l'espace client, ni bouton « nouveau message ».
    await expect(page.getByRole('navigation', { name: 'Espace client' })).toBeHidden();
    // À côté de la loupe, le bouton « Options » (⋮) et son menu (voir messages-selection.spec.ts).
    await expect(page.getByRole('button', { name: 'Options' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );

    const tabs = page.getByRole('tablist', { name: 'Filtrer les conversations' });
    await expect(tabs.getByRole('tab')).toHaveText([
      'Toutes',
      /^Non lus/,
      'Devis',
      'Réservations',
      'Archivées',
    ]);
    await expect(tabs.getByRole('tab', { name: 'Toutes' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // On attend que les lignes (et les étiquettes d'état) soient affichées avant de compter.
    await expect(list(page).getByRole('listitem').nth(1)).toBeVisible();
    await expect(list(page)).toContainText(/Devis reçu|Réservé|Demande envoyée/);
    const all = await list(page).getByRole('listitem').count();

    // Chaque ligne est un lien d'au moins 72 px de haut.
    const first = list(page).getByRole('link').first();
    expect((await first.boundingBox())!.height).toBeGreaterThanOrEqual(72);

    // La barre d'onglets du bas reste là, « Messages » actif.
    await expect(
      page.getByRole('navigation', { name: 'Onglets' }).getByRole('link', { name: /^Messages/ }),
    ).toHaveAttribute('aria-current', 'page');
    await noHorizontalScroll(page);
    await testInfo.attach('liste des conversations', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await tabs.getByRole('tab', { name: /^Non lus/ }).click();
    await expect(page).toHaveURL('/espace/messages?filtre=non-lus');
    await expect(tabs.getByRole('tab', { name: /^Non lus/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const unread = await list(page).getByRole('listitem').count();
    expect(unread).toBeLessThan(all);
    await testInfo.attach('liste filtrée : non lus', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await tabs.getByRole('tab', { name: 'Toutes' }).click();
    await page.getByRole('button', { name: 'Rechercher une conversation' }).click();
    // Le champ se déplie en glissant depuis la loupe, et prend le focus.
    const search = page.getByRole('searchbox', { name: 'Rechercher un prestataire' });
    await expect(search).toBeFocused();
    await expect(page.getByRole('button', { name: 'Fermer la recherche' })).toBeVisible();
    await search.fill('dakar');
    await expect(list(page).getByRole('listitem')).toHaveCount(1);
    await expect(list(page)).toContainText('Saveurs de Dakar');

    // La croix referme le champ (il se replie) et remet toute la liste.
    await page.getByRole('button', { name: 'Fermer la recherche' }).click();
    await expect(search).toHaveCount(0);
    await expect(list(page).getByRole('listitem')).toHaveCount(all);
  });

  test('conversation : ouvrir, écrire, revenir', async ({ page }, testInfo) => {
    await signIn(page);
    await list(page)
      .getByRole('link', { name: /Saveurs de Dakar/ })
      .click();
    const thread = page.getByRole('region', { name: 'Conversation avec Saveurs de Dakar' });
    await expect(thread).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Onglets' })).toHaveCount(0);

    await expect(
      thread.getByRole('link', { name: 'Voir la fiche du prestataire' }),
    ).toHaveAttribute('href', '/prestataires/saveurs-de-dakar');
    await expect(thread.getByRole('link', { name: /Voir la demande/ })).toBeVisible();
    await expect(thread.locator('[data-day-separator]').first()).toBeVisible();

    const input = thread.getByRole('textbox', { name: 'Ton message' });
    await input.fill('Parfait, merci !');
    await thread.getByRole('button', { name: 'Envoyer' }).click();
    const sent = thread.getByRole('list', { name: 'Messages' }).getByText('Parfait, merci !');
    await expect(sent).toBeVisible();
    // Ma bulle : brun (#7a1f0e), texte clair.
    await expect(sent).toHaveCSS('background-color', 'rgb(122, 31, 14)');
    await expect(input).toBeInViewport();
    await noHorizontalScroll(page);
    await testInfo.attach('conversation', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await thread.getByRole('link', { name: 'Retour aux conversations' }).click();
    await expect(page).toHaveURL('/espace/messages');
    await expect(list(page)).toBeVisible();
  });
});

test('ordinateur : liste à gauche, fil à droite', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Vue ordinateur');
  await signIn(page);
  // Liste à gauche (avec ses pastilles de filtre et le bouton « Options »), fil à droite.
  await expect(page.getByRole('tablist', { name: 'Filtrer les conversations' })).toBeVisible();
  await expect(page.getByText('Choisis une conversation.')).toBeVisible();
  await list(page)
    .getByRole('link', { name: /Saveurs de Dakar/ })
    .click();
  const thread = page.getByRole('region', { name: 'Conversation avec Saveurs de Dakar' });
  await expect(thread).toBeVisible();
  await expect(list(page)).toBeVisible();
  await expect(thread.getByRole('link', { name: 'Voir la demande', exact: true })).toBeVisible();
  await expect(thread.getByRole('link', { name: 'Voir la fiche du prestataire' })).toHaveCount(0);
  // Depuis le 20/12/2026, la même messagerie que l'espace pro : séparateurs de jour et carte de la demande.
  await expect(thread.locator('[data-day-separator]').first()).toBeVisible();
  await expect(thread.locator('[data-request-card]')).toContainText('Demande de devis envoyée');
});
