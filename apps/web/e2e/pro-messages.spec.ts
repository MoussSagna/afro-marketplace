import { expect, test } from '@playwright/test';

/**
 * Espace pro sur ordinateur, sprint 7 (16/12/2026) : la messagerie refaite (maquette
 * `maquette-espace-pro/messages/`). Liste et fil dans deux cartes, filtre « Demandes », carte de la demande.
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, 'ordinateur seulement (le téléphone garde sa liste et son fil plein écran)');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/messages')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/messages');
});

test('messagerie pro : filtre « Demandes », fil, carte « Faire un devis », envoi', async ({
  page,
}, testInfo) => {
  await expect(page.getByText('Échange avec tes clients et suis tes demandes.')).toBeVisible();
  const list = page.getByTestId('desktop-conversations');
  await list.getByRole('tab', { name: /^Demandes/ }).click();
  await expect(page).toHaveURL(/filtre=demandes/);
  const first = list.getByRole('list', { name: 'Conversations' }).getByRole('link').first();
  await expect(first).toContainText('À traiter');
  await first.click();
  await expect(page).toHaveURL(/\/pro\/messages\/[^/?]+/);

  const thread = page.getByRole('region', { name: /^Conversation avec / });
  await expect(thread.getByRole('link', { name: 'Voir la demande' })).toBeVisible();
  const card = thread.getByRole('link', { name: /Demande de devis reçue/ });
  await expect(card).toBeVisible();
  await testInfo.attach('messagerie pro, ordinateur', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  await thread
    .getByRole('textbox', { name: 'Ton message' })
    .fill('Bonjour, je regarde ta demande.');
  await thread.getByRole('button', { name: 'Envoyer' }).click();
  await expect(thread.getByText('Bonjour, je regarde ta demande.')).toBeVisible();

  await card.click();
  await expect(page).toHaveURL(/\/pro\/demandes\/[^/]+\/devis$/);
});
