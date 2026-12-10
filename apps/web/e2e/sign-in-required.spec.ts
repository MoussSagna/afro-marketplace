import { expect, test, type Page } from '@playwright/test';

/**
 * Déconnecté : le dernier onglet du bas s'appelle « Connexion » (téléphone), et Événements / Messages montrent
 * un bloc « Connecte-toi » sur place (SignInRequired, comme l'app) au lieu de rediriger.
 * Joué sur les deux projets (ordinateur et téléphone Pixel 7).
 */

const tabBar = (page: Page) => page.getByRole('navigation', { name: 'Onglets' });

test('téléphone : déconnecté « Connexion », connecté « Profil »', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'La barre d’onglets n’existe que sur téléphone');
  await page.goto('/');
  await expect(tabBar(page).getByRole('link', { name: 'Connexion' })).toBeVisible();
  await expect(tabBar(page).getByRole('link', { name: 'Profil' })).toHaveCount(0);

  await tabBar(page).getByRole('link', { name: 'Connexion' }).click();
  await expect(page).toHaveURL('/connexion?retour=%2Fespace%2Fcompte');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL('/espace/compte');
  await page.goto('/');
  await expect(tabBar(page).getByRole('link', { name: 'Profil' })).toBeVisible();
  await expect(tabBar(page).getByRole('link', { name: 'Connexion' })).toHaveCount(0);
});

for (const { url, title, reason, tab } of [
  {
    url: '/evenements',
    title: 'Événements',
    reason: 'Connecte-toi pour planifier tes événements.',
    tab: 'Événements',
  },
  {
    url: '/espace/messages',
    title: 'Messages',
    reason: 'Connecte-toi pour discuter avec les prestataires.',
    tab: 'Messages',
  },
]) {
  test(`${url} déconnecté : « Connecte-toi » sur place, puis retour après connexion`, async ({
    page,
    isMobile,
  }) => {
    await page.goto(url);
    const block = page.getByTestId('sign-in-required');
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(block.getByText(reason)).toBeVisible();
    await expect(page).toHaveURL(url);
    if (isMobile) {
      await expect(tabBar(page).getByRole('link', { name: tab })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await expect(tabBar(page).getByRole('link', { name: 'Connexion' })).toBeVisible();
    }

    await block.getByRole('link', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL(`/connexion?retour=${encodeURIComponent(url)}`);
    await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();

    await expect(page).toHaveURL(url);
    await expect(block).toHaveCount(0);
    if (isMobile) {
      await expect(tabBar(page).getByRole('link', { name: 'Profil' })).toBeVisible();
    }
  });
}
