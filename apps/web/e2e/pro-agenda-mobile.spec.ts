import { expect, test } from '@playwright/test';

/**
 * Espace pro sur téléphone, sprint T5 (17/12/2026) : l'agenda d'après la maquette
 * `maquette-espace-pro/telephone-agenda/` (calendrier compact, toucher = sélectionner, détail du jour dessous).
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'téléphone seulement');
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/agenda')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/agenda');
});

test('agenda sur téléphone : sélectionner, bloquer, débloquer, réglage par jour', async ({
  page,
}) => {
  await expect(page.getByTestId('agenda-phone')).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByRole('button', { name: 'Mois suivant' }).click();
  const free = page.getByRole('button', { name: / : libre$/ }).last();
  const name = (await free.getAttribute('aria-label'))!.split(' : ')[0]!;
  await free.click();
  await expect(free).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Bloquer ce jour' }).click();
  await expect(page.getByRole('button', { name: `${name} : bloqué` })).toBeVisible();
  await page.getByRole('button', { name: 'Débloquer ce jour' }).click();
  await expect(page.getByRole('button', { name: `${name} : libre` })).toBeVisible();

  await page.getByRole('button', { name: /max\. par jour/ }).click();
  await expect(page.getByRole('dialog', { name: 'Réservations par jour' })).toBeVisible();
});
