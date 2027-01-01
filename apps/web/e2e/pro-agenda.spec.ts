import { expect, test } from '@playwright/test';

/**
 * Espace pro sur ordinateur, sprint 6 (16/12/2026) : l'agenda (écran 4 de la maquette `maquette-espace-pro/`).
 * Réservations, demandes et devis en attente, jours bloqués sur le même mois ; le réglage par jour en haut.
 */
test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, 'ordinateur seulement (téléphone : pro-agenda-mobile.spec.ts)');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/connexion?retour=${encodeURIComponent('/pro/agenda')}`);
  await page.getByRole('button', { name: 'Se connecter : Saveurs de Dakar, prestataire' }).click();
  await expect(page).toHaveURL('/pro/agenda');
});

test('agenda : légende, demandes en attente, jour bloqué, réglage par jour', async ({
  page,
}, testInfo) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Agenda' })).toBeVisible();
  const legend = page.getByRole('list', { name: 'Légende' });
  for (const key of ['Réservé', 'Demande ou devis en attente', 'Bloqué'])
    await expect(legend).toContainText(key);
  await expect(page.getByRole('button', { name: 'Aujourd’hui' })).toBeDisabled();

  // Une demande ou un devis en attente, dans les mois qui viennent : la case ouvre la demande.
  const pending = page.getByRole('link', { name: /demandes? en attente/ }).first();
  for (let i = 0; i < 6; i++) {
    if (
      await pending.waitFor({ timeout: 1500 }).then(
        () => true,
        () => false,
      )
    )
      break;
    await page.getByRole('button', { name: 'Mois suivant' }).click();
  }
  await expect(pending).toBeVisible();
  await testInfo.attach('agenda, ordinateur', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // Bloquer puis débloquer un jour libre.
  const free = page.getByRole('button', { name: /libre, cliquer pour bloquer/ }).last();
  const name = (await free.getAttribute('aria-label'))!.split(' : ')[0]!;
  await free.click();
  const blocked = page.getByRole('button', { name: `${name} : bloqué, cliquer pour débloquer` });
  await expect(blocked).toHaveAttribute('aria-pressed', 'true');
  await expect(blocked).toContainText('Bloqué');
  await blocked.click();
  await expect(
    page.getByRole('button', { name: `${name} : libre, cliquer pour bloquer` }),
  ).toBeVisible();

  // « Aujourd'hui » ramène au mois en cours. On le quitte d'abord : en début de mois, la demande en attente
  // tombe dans le mois affiché, et le bouton resterait désactivé.
  await page.getByRole('button', { name: 'Mois suivant' }).click();
  await page.getByRole('button', { name: 'Aujourd’hui' }).click();
  await expect(page.getByRole('button', { name: 'Aujourd’hui' })).toBeDisabled();

  // Le réglage par jour s'ouvre dans une fenêtre.
  await page.getByRole('button', { name: /max\. par jour/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Réservations par jour' });
  await expect(dialog.getByLabel('Réservations maximum par jour')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  // La case de la demande en attente ouvre la demande.
  await page.getByRole('button', { name: 'Mois suivant' }).click();
  const anyPending = page.getByRole('link', { name: /demandes? en attente|réservé/ }).first();
  for (let i = 0; i < 6; i++) {
    if (
      await anyPending.waitFor({ timeout: 1500 }).then(
        () => true,
        () => false,
      )
    )
      break;
    await page.getByRole('button', { name: 'Mois suivant' }).click();
  }
  await anyPending.click();
  await expect(page).toHaveURL(/\/pro\/demandes\/[^/]+$/);
});
