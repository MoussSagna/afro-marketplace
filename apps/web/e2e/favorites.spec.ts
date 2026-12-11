import { expect, test } from '@playwright/test';

/**
 * Favoris (02/12/2026) : « Favoris » remplace « Offres & Deals » dans la navbar ;
 * on met un cœur dans la recherche, on le retrouve sur la page Favoris, on le retire.
 */
test('un cœur dans la recherche se retrouve sur la page Favoris', async ({ page, isMobile }) => {
  await page.goto('/recherche?q=Dakar');
  await page.getByRole('button', { name: 'Favori : Saveurs de Dakar' }).click();

  // Visiteur (navbar V2) : l'onglet « Favoris » du bas sur téléphone, le pied de page sur ordinateur.
  if (isMobile) {
    const tabs = page.getByRole('navigation', { name: 'Onglets' });
    await tabs.getByRole('link', { name: 'Favoris' }).click();
    await expect(tabs.getByRole('link', { name: 'Favoris' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  } else {
    await page.getByRole('contentinfo').getByRole('link', { name: 'Favoris' }).click();
  }
  await expect(page).toHaveURL('/favoris');
  await expect(page.getByRole('heading', { level: 1, name: 'Favoris' })).toBeVisible();

  const list = page.getByRole('list', { name: 'Mes favoris' });
  await expect(list.getByRole('link', { name: 'Saveurs de Dakar', exact: true })).toBeVisible();
  await expect(
    list.getByRole('link', { name: 'Demander un devis à Saveurs de Dakar' }),
  ).toHaveAttribute('href', '/prestataires/saveurs-de-dakar/demande');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBe(0);

  // Gardé au rechargement (navigateur), puis retiré d'un clic sur le cœur.
  await page.reload();
  await page.getByRole('button', { name: 'Favori : Saveurs de Dakar' }).click();
  await expect(page.getByRole('heading', { name: 'Aucun favori pour l’instant' })).toBeVisible();
});

test('le pied de page n’affiche plus Contact ni Offres & Deals', async ({ page }) => {
  await page.goto('/faq');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: 'Favoris' })).toHaveAttribute('href', '/favoris');
  await expect(footer.getByRole('link', { name: 'Contactez-nous' })).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'Offres & Deals' })).toHaveCount(0);
});
