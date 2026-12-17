import { expect, test, type Page } from '@playwright/test';

/**
 * Espace prestataire sur téléphone (15/12/2026) : la barre d'onglets du bas du mode pro de l'app (Tableau,
 * Demandes, Messages, Agenda, Profil) remplace la navbar et la rangée de liens du haut. « Mon profil » et
 * « Avis » s'ouvrent depuis « Profil » (« Mon compte », groupe « Mon espace pro »).
 */
const tabs = (page: Page) => page.getByRole('navigation', { name: 'Onglets' });

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro');
});

test('prestataire : on circule entre les 5 onglets du mode pro', async ({ page }, testInfo) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible();
  await expect(page.getByTestId('navbar-bar')).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Espace prestataire (mobile)' })).toHaveCount(
    0,
  );
  await expect(tabs(page).getByRole('link', { name: 'Tableau' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  // Des demandes de démo attendent une réponse : la pastille est sur « Demandes ».
  await expect(tabs(page).getByTestId('tab-pending')).toBeVisible();
  await testInfo.attach('tableau de bord, téléphone', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  for (const [label, url, heading] of [
    ['Demandes', '/pro/demandes', 'Demandes reçues'],
    ['Messages', '/pro/messages', 'Messages'],
    ['Agenda', '/pro/agenda', 'Agenda'],
  ] as const) {
    await tabs(page)
      .getByRole('link', { name: new RegExp(`^${label}`) })
      .click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }

  await tabs(page).getByRole('link', { name: 'Profil' }).click();
  await expect(page).toHaveURL('/pro/compte');
  const home = page.getByTestId('account-home');
  await expect(home.getByRole('heading', { level: 2, name: 'Mon espace pro' })).toBeVisible();
  await home.getByRole('link', { name: /^Avis reçus/ }).click();
  await expect(page).toHaveURL('/pro/avis');
  await expect(tabs(page).getByRole('link', { name: 'Profil' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.goBack();
  await page
    .getByTestId('account-home')
    .getByRole('link', { name: /^Ma fiche prestataire/ })
    .click();
  await expect(page).toHaveURL('/pro/profil');
});

test('prestataire : pas d’onglets sur le détail ni sur le formulaire de devis, Retour ramène à la demande', async ({
  page,
}) => {
  await tabs(page)
    .getByRole('link', { name: /^Demandes/ })
    .click();
  await page
    .getByRole('main')
    .getByRole('article')
    // Une demande à traiter (son étiquette dépend de la date du jour : « Nouvelle », « À traiter », « Expire… ») :
    // c'est celle qui propose « Faire un devis ».
    .filter({ has: page.getByRole('link', { name: /^Faire un devis à / }) })
    .first()
    .getByRole('link')
    .first()
    .click();
  await expect(page).toHaveURL(/\/pro\/demandes\/[^/]+$/);
  await page.getByRole('link', { name: 'Envoyer un devis' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Envoyer un devis' })).toBeVisible();
  await expect(tabs(page)).toHaveCount(0);
  await page.getByTestId('phone-fallback-header').getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL(/\/pro\/demandes\/[^/]+$/);
  // Le détail d'une demande n'a pas non plus d'onglets (sprint T3) : sa barre d'action à la place.
  await expect(tabs(page)).toHaveCount(0);
  await expect(page.getByTestId('request-action-bar')).toBeVisible();
  await page.getByRole('button', { name: 'Retour aux demandes' }).click();
  await expect(page).toHaveURL(/\/pro\/demandes(\?.*)?$/);
  await expect(tabs(page)).toBeVisible();
});
