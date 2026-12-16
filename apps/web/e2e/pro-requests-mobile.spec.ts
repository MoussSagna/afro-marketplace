import { expect, test } from '@playwright/test';

/**
 * Espace pro sur téléphone, sprint T2 (16/12/2026) : « Demandes reçues » d'après la maquette
 * `maquette-espace-pro/telephone-demandes/` (sans titre visible, en-tête dynamique, cartes, panneau des filtres).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/demandes')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/demandes');
});

test('demandes reçues sur téléphone : en-tête dynamique, cartes, filtres', async ({
  page,
}, testInfo) => {
  const header = page.getByTestId('requests-phone-header');
  const search = header.getByRole('searchbox', { name: 'Chercher une demande' });
  await expect(search).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Demandes reçues' })).not.toBeInViewport(
    {
      ratio: 0.5,
    },
  );
  const card = page.getByRole('tabpanel').getByRole('article').first();
  await expect(card.getByRole('link', { name: /^Faire un devis à / })).toBeVisible();
  await expect(card.getByRole('link', { name: /^Écrire à / })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await testInfo.attach('demandes, téléphone, en haut', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // On descend : l'en-tête reste en haut, la recherche se replie en icône.
  await page.mouse.wheel(0, 500);
  await expect(header).toHaveAttribute('data-collapsed', 'true');
  await expect(search).not.toBeInViewport();
  // Les pastilles restent visibles en haut de l'écran.
  await expect(header.getByRole('tab', { name: /^À traiter/ })).toBeInViewport();
  await testInfo.attach('demandes, téléphone, en descendant', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  // L'icône rouvre la recherche, avec le curseur dedans.
  await header.getByRole('button', { name: 'Chercher une demande' }).click();
  await expect(search).toBeFocused();

  // Le panneau « Filtrer et trier ».
  await header
    .getByRole('button', { name: /^Filtrer et trier/ })
    .first()
    .click();
  const sheet = page.getByRole('dialog', { name: 'Filtrer et trier' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('radio', { name: 'Plus récentes' }).check();
  await testInfo.attach('demandes, téléphone, filtres', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await sheet.getByRole('button', { name: /^Voir \d+ demande/ }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText(/· plus récentes$/)).toBeVisible();
  await expect(
    header.getByRole('button', { name: 'Filtrer et trier (filtres actifs)' }),
  ).toBeVisible();
});
