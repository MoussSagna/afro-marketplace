import { expect, test } from '@playwright/test';

/**
 * Espace pro sur ordinateur, sprint 2 (15/12/2026) : « Demandes reçues » en tableau, avec 5 onglets,
 * une recherche, un filtre de date et un tri (maquette `maquette-espace-pro/`, écran 2).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, 'ordinateur seulement (la version téléphone viendra après)');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/demandes')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/demandes');
});

test('onglets, recherche et « Faire un devis »', async ({ page }, testInfo) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Demandes reçues' })).toBeVisible();
  await expect(page.getByRole('tab', { name: /À traiter/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  const table = page.getByRole('table');
  await expect(table.getByRole('columnheader', { name: 'Budget' })).toBeVisible();
  await testInfo.attach('demandes', { body: await page.screenshot(), contentType: 'image/png' });

  // Recherche sans résultat, puis on efface.
  const search = page.getByRole('searchbox', { name: 'Chercher une demande' });
  await search.fill('zzz');
  await expect(page.getByText('Aucune demande ne correspond à ta recherche.')).toBeVisible();
  await page.getByRole('button', { name: 'Effacer la recherche' }).click();
  await expect(search).toHaveValue('');

  // Un autre onglet : gardé dans l'adresse.
  await page.getByRole('tab', { name: /Devis envoyés/ }).click();
  await expect(page).toHaveURL('/pro/demandes?onglet=devis-envoyes');
  await page.getByRole('tab', { name: /À traiter/ }).click();

  // « Faire un devis » ouvre directement le formulaire de devis.
  await table
    .getByRole('link', { name: /^Faire un devis à/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/pro\/demandes\/qr-[\w-]+\/devis$/);
});

test('détail d’une demande : en-tête photo, cases, actions et suivi (sprint 3)', async ({
  page,
}, testInfo) => {
  await page.getByRole('table').getByRole('row').nth(1).getByRole('link').first().click();
  await expect(page).toHaveURL(/\/pro\/demandes\/qr-[\w-]+$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^\S+ (de |d’)\S+$/);
  await expect(page.getByText('Ce jour-là', { exact: true })).toBeVisible();
  const actions = page.getByRole('region', { name: 'Que faire ?' });
  await expect(actions.getByRole('link', { name: 'Envoyer un devis' })).toBeVisible();
  await expect(actions.getByRole('button', { name: 'Refuser la demande' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Suivi' })).toBeVisible();
  // Le menu latéral garde « Demandes reçues » actif.
  await expect(
    page
      .getByRole('navigation', { name: 'Espace prestataire' })
      .getByRole('link', { name: /^Demandes reçues/ }),
  ).toHaveAttribute('aria-current', 'page');
  await testInfo.attach('detail', { body: await page.screenshot(), contentType: 'image/png' });

  await page.getByRole('navigation', { name: 'Fil d’Ariane' }).getByRole('link').click();
  await expect(page).toHaveURL('/pro/demandes');
});
