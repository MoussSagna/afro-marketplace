import { expect, test, type Page } from '@playwright/test';

/**
 * Onglet « Checklist » de « Mon événement » : prendre la liste proposée, ajouter une tâche, en cocher une, la
 * retrouver après un rechargement, puis chercher un prestataire. Démo : l'anniversaire n'a pas encore de checklist,
 * celle du mariage est commencée (23 tâches, 7 faites).
 */
const tab = (eventId: string) => `/evenements/${eventId}?onglet=checklist`;

async function signIn(page: Page, url: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(url)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(url);
}

for (const [label, size] of [
  ['téléphone (390 × 844)', { width: 390, height: 844 }],
  ['ordinateur (1280 × 800)', { width: 1280, height: 800 }],
] as const) {
  test(`sur ${label} : liste proposée, ajouter, cocher, retrouver`, async ({ page }) => {
    await page.setViewportSize(size);
    await signIn(page, tab('evt-anniversaire-30-ans'));
    const proposal = page.getByRole('region', { name: 'Ta checklist' });
    await expect(proposal).toContainText('14 tâches');
    await page.getByRole('button', { name: 'Utiliser cette liste' }).click();
    const progress = page.getByRole('region', { name: 'Progression de la checklist' });
    await expect(progress).toContainText('0 sur 14 faites');

    await page.getByRole('button', { name: 'Ajouter une tâche' }).click();
    const form = page.getByRole('dialog', { name: 'Ajouter une tâche' });
    await form.getByLabel('Qu’est-ce qu’il faut faire ?').fill('Louer des chaises');
    await form.getByText('Cette semaine').click();
    await form.getByLabel(/Qui s’en occupe/).fill('Moussa');
    await form.getByRole('button', { name: 'Ajouter' }).click();
    await expect(form).toBeHidden();
    const soon = page.getByRole('region', { name: 'Dans les 7 jours' });
    await expect(soon).toContainText('Moussa · Ajoutée par toi');

    await page.getByRole('checkbox', { name: 'Louer des chaises' }).click();
    await expect(progress).toContainText('1 sur 15 faites');

    // Le serveur (mock) garde tout : on relit après un rechargement.
    await expect(page.getByText('C’est fait', { exact: true })).toBeVisible();
    await page.waitForTimeout(500);
    await page.reload();
    await expect(progress).toContainText('1 sur 15 faites');
    await page.getByRole('button', { name: 'Faites (1)' }).click();
    await expect(page.getByRole('checkbox', { name: 'Louer des chaises' })).toBeChecked();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test(`sur ${label} : couper le rappel du lundi, le retrouver dans Mon compte`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await signIn(page, tab('evt-mariage-aissatou'));
    await page.getByRole('button', { name: 'Régler mes rappels' }).click();
    const settings = page.getByRole('dialog', { name: 'Mes rappels' });
    await expect(settings.getByRole('region', { name: 'Aperçu de l’e-mail' })).toContainText(
      /Cette semaine : \d+ choses pour ton mariage/,
    );
    await settings.getByRole('switch', { name: 'Un e-mail le lundi matin' }).click();
    await settings.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(settings).toBeHidden();
    await expect(page.getByText('Rappel du lundi coupé', { exact: true })).toBeVisible();

    await page.goto('/espace/compte?rubrique=notifications');
    await expect(
      page.getByRole('switch', { name: 'Rappel du lundi par e-mail' }),
    ).not.toBeChecked();
  });

  test(`sur ${label} : d’une tâche à la recherche, puis retour`, async ({ page }) => {
    await page.setViewportSize(size);
    await signIn(page, tab('evt-mariage-aissatou'));
    await page.getByRole('button', { name: /^Réserver le traiteur/ }).click();
    const task = page.getByRole('dialog', { name: 'Réserver le traiteur' });
    await task.getByRole('link', { name: 'Chercher un traiteur' }).click();
    await expect(page).toHaveURL(/\/recherche\?evenement=evt-mariage-aissatou/);
    // Le bandeau « Pour : … » : la recherche est bien affichée avant de revenir.
    await expect(page.getByText(/^Pour :/)).toBeVisible();
    await expect(task).toBeHidden();
    await page.goBack();
    await expect(page.getByRole('region', { name: 'En retard' })).toBeVisible();
  });

  test(`sur ${label} : la date du mariage change, les tâches suivent`, async ({ page }) => {
    await page.setViewportSize(size);
    await signIn(page, '/evenements/evt-mariage-aissatou');
    const upcoming = page.getByRole('region', { name: 'À faire bientôt' });
    await expect(upcoming.getByRole('checkbox')).toHaveCount(3);
    await page.getByRole('link', { name: 'Modifier', exact: true }).click();
    await page.getByRole('radio', { name: /Mariage/ }).waitFor();
    await page.getByRole('button', { name: 'Continuer' }).click();
    const date = page.getByLabel('Date', { exact: true });
    const later = new Date(`${await date.inputValue()}T00:00:00Z`);
    later.setUTCDate(later.getUTCDate() + 31);
    await date.fill(later.toISOString().slice(0, 10));
    for (let step = 2; step <= 5; step++) {
      await page.getByRole('button', { name: 'Continuer' }).click();
    }
    await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();

    const dialog = page.getByRole('dialog', { name: 'Décaler aussi tes tâches ?' });
    await expect(dialog).toContainText('Envoyer les invitations');
    await dialog.getByRole('button', { name: /^Décaler/ }).click();
    await expect(page).toHaveURL('/evenements/evt-mariage-aissatou');
    await expect(page.getByText('Ta checklist suit la nouvelle date.')).toBeVisible();
    // Plus rien dans les 7 jours : l'invitation est partie plus loin.
    await upcoming.getByRole('button', { name: /Tout voir/ }).click();
    await expect(page.getByRole('region', { name: 'En retard' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Dans les 7 jours' })).toBeHidden();
  });
}
