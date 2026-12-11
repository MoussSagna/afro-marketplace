import { expect, test, type Page } from '@playwright/test';

/**
 * Déconnecté : le dernier onglet du bas s'appelle « Connexion » (téléphone), et Événements / Messages montrent
 * un bloc « Connecte-toi » sur place (SignInRequired, comme l'app) au lieu de rediriger.
 * Joué sur les deux projets (ordinateur et téléphone Pixel 7).
 */

const tabBar = (page: Page) => page.getByRole('navigation', { name: 'Onglets' });

/** La modal « Se connecter ou s'inscrire », onglet « Se connecter », avec le compte de démo d'Aïssatou. */
async function signInInModal(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Se connecter ou s’inscrire' });
  await dialog.getByLabel('Adresse e-mail').fill('aissatou.ndiaye@example.com');
  await dialog.getByLabel('Mot de passe', { exact: true }).fill('Wenzee2026');
  await dialog.getByRole('button', { name: 'Se connecter', exact: true }).click();
  await expect(dialog).toHaveCount(0);
}

test('téléphone : déconnecté « Connexion », connecté « Profil »', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'La barre d’onglets n’existe que sur téléphone');
  await page.goto('/');
  await expect(tabBar(page).getByRole('link', { name: 'Connexion' })).toBeVisible();
  await expect(tabBar(page).getByRole('link', { name: 'Profil' })).toHaveCount(0);

  // La même modal que sur ordinateur (11/12/2026) : on reste sur la page.
  await tabBar(page).getByRole('link', { name: 'Connexion' }).click();
  await signInInModal(page);
  await expect(page).toHaveURL('/');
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
    await signInInModal(page);

    await expect(page).toHaveURL(url);
    await expect(block).toHaveCount(0);
    if (isMobile) {
      await expect(tabBar(page).getByRole('link', { name: 'Profil' })).toBeVisible();
    }
  });
}
