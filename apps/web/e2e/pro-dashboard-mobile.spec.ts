import { expect, test } from '@playwright/test';

/**
 * Espace pro sur téléphone, sprint T1 (16/12/2026) : le tableau de bord d'après la maquette
 * `maquette-espace-pro/telephone-tableau/` (en-tête logo + avatar, chiffres en 2 × 2, titres au-dessus des cartes,
 * flèches des prochaines dates, carte « Booste ta visibilité »).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro');
});

test('tableau de bord sur téléphone', async ({ page }, testInfo) => {
  const header = page.getByTestId('pro-phone-header');
  await expect(header.getByRole('img', { name: 'Wenzee' })).toBeVisible();
  await expect(header.getByRole('link', { name: 'Mon compte' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Espace prestataire' })).toBeHidden();
  await expect(page.getByRole('link', { name: /^Voir ma page/ })).toHaveText(
    /Voir ma page\s+publique/,
  );

  // Les 4 chiffres en 2 colonnes : les 2 premiers sur la même ligne.
  const first = page.getByText('demandes à traiter', { exact: true });
  const second = page.getByText('réservations à venir', { exact: true });
  await expect(first).toBeVisible();
  const [a, b] = [await first.boundingBox(), await second.boundingBox()];
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(4);
  expect(b!.x).toBeGreaterThan(a!.x + 100);

  // Pas de débordement horizontal.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  // Les flèches des prochaines dates.
  const next = page.getByRole('region', { name: 'Prochaines dates' });
  const label = next.getByText(/^Du /);
  const before = await label.textContent();
  await next.getByRole('button', { name: '7 jours suivants' }).click();
  await expect(label).not.toHaveText(before!);
  await next.getByRole('button', { name: '7 jours précédents' }).click();
  await expect(label).toHaveText(before!);

  await expect(page.getByTestId('pro-phone-promo')).toBeVisible();
  await testInfo.attach('tableau de bord, téléphone', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });

  // L'avatar ouvre « Mon compte ».
  await header.getByRole('link', { name: 'Mon compte' }).click();
  await expect(page).toHaveURL('/pro/compte');
});
