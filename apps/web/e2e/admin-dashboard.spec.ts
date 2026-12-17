import { expect, test, type Page } from '@playwright/test';

/**
 * Back-office admin (refonte du 27/11/2026) : en-tête « application », menu latéral (tiroir sur
 * téléphone), 4 chiffres, tâches prioritaires, activité récente, accès rapides ; pages secondaires.
 */
async function signInAsAdmin(page: Page, retour = '/admin') {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Admin' }).click();
  await expect(page).toHaveURL(retour);
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test('vue d’ensemble : chiffres, tâches, activité, accès rapides, sans débordement', async ({
  page,
  isMobile,
}) => {
  await signInAsAdmin(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Vue d’ensemble' })).toBeVisible();
  const stats = page.getByTestId('admin-stat');
  await expect(stats).toHaveCount(4);
  await expect(stats.first()).toContainText(/\d+profils à valider/);

  // Ordinateur : 4 chiffres sur une ligne et menu latéral visible ; téléphone : 2 par ligne, tiroir.
  const tops = await stats.evaluateAll((cards) =>
    cards.map((card) => Math.round(card.getBoundingClientRect().top)),
  );
  expect(new Set(tops).size).toBe(isMobile ? 2 : 1);
  await expect(page.getByRole('navigation', { name: 'Administration' })).toBeVisible({
    visible: !isMobile,
  });

  await expect(
    page.getByRole('list', { name: 'Tâches à traiter' }).getByRole('listitem'),
  ).toHaveCount(3);
  await expect(
    page.getByRole('list', { name: 'Derniers événements' }).getByRole('listitem'),
  ).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Gérer les utilisateurs' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});

test('menu : chaque entrée ouvre sa page (tiroir sur téléphone)', async ({ page, isMobile }) => {
  await signInAsAdmin(page);
  for (const [label, url, title] of [
    ['Prestataires', '/admin/prestataires', 'Prestataires'],
    ['Signalements', '/admin/signalements', 'Signalements'],
    ['Utilisateurs', '/admin/utilisateurs', 'Utilisateurs'],
    ['Vue d’ensemble', '/admin', 'Vue d’ensemble'],
  ] as const) {
    if (isMobile) {
      await page.getByRole('button', { name: 'Ouvrir le menu d’administration' }).click();
      await page.getByRole('dialog').getByRole('link', { name: label }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
    } else {
      await page
        .getByRole('navigation', { name: 'Administration' })
        .getByRole('link', { name: label })
        .click();
    }
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});

test('« Examiner » un signalement amène sa carte à l’écran', async ({ page }) => {
  await signInAsAdmin(page);
  const tasks = page.getByRole('list', { name: 'Tâches à traiter' }).getByRole('listitem');
  await tasks
    .nth(2)
    .getByRole('link', { name: /^Examiner/ })
    .click();
  await expect(page).toHaveURL(/\/admin\/signalements#rep-/);
  const id = new URL(page.url()).hash.slice(1);
  const card = page.locator(`article[id="${id}"]`);
  await expect(card).toBeFocused();
  await expect(card).toBeInViewport();
});

test('ce qui reste à traiter : pastilles du menu brun (ordinateur), cloche (téléphone)', async ({
  page,
  isMobile,
}) => {
  await signInAsAdmin(page);
  if (isMobile) {
    await page.getByRole('button', { name: 'Notifications : 3 à traiter' }).click();
    await page.getByRole('menuitem', { name: '2 signalements à traiter' }).click();
  } else {
    // Ordinateur (17/12/2026) : plus de barre en haut, le menu brun porte les pastilles et le compte.
    await expect(page.getByRole('banner')).toBeHidden();
    const nav = page.getByRole('navigation', { name: 'Administration' });
    await expect(nav.getByRole('link', { name: /^Prestataires\s*1/ })).toBeVisible();
    await expect(page.getByTestId('admin-account').getByText('admin@example.com')).toBeVisible();
    await nav.getByRole('link', { name: /^Signalements\s*2/ }).click();
  }
  await expect(page).toHaveURL('/admin/signalements');
});

test('menu brun réductible (ordinateur), gardé d’une page à l’autre', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Sur téléphone, le menu est dans le tiroir, toujours ouvert.');
  await signInAsAdmin(page);
  const aside = page.locator('aside[data-collapsed]');
  await page.getByRole('button', { name: 'Réduire le menu' }).click();
  await expect(aside).toHaveAttribute('data-collapsed', 'true');
  await expect.poll(() => aside.evaluate((el) => el.getBoundingClientRect().width)).toBe(76);
  await page.reload();
  await expect(aside).toHaveAttribute('data-collapsed', 'true');
  await page.getByRole('button', { name: 'Développer le menu' }).click();
  await expect(aside).toHaveAttribute('data-collapsed', 'false');
});

test('signalements : les 4 onglets sur une seule ligne (qui défile sur téléphone), lien vers le dossier', async ({
  page,
}) => {
  await signInAsAdmin(page, '/admin/signalements');
  const group = page.getByRole('group', { name: 'Filtrer par statut' });
  const tops = new Set<number>();
  for (const name of [/^À traiter/, /^Traités/, /^Classés sans suite/, /^Tous/]) {
    tops.add(Math.round((await group.getByRole('button', { name }).boundingBox())!.y));
  }
  expect(tops.size).toBe(1);
  await expectNoHorizontalOverflow(page);

  const card = page.getByRole('article', { name: /^Signalement : Profil/ });
  await card.getByRole('link', { name: 'Voir le dossier' }).click();
  await expect(page).toHaveURL(/\/admin\/prestataires\/.+/);
});

test('signalements : avertir l’auteur d’un avis, qui est masqué ; l’avertissement est au journal de sa fiche', async ({
  page,
}) => {
  await signInAsAdmin(page, '/admin/signalements');
  const card = page.getByRole('article', { name: /^Signalement : Avis/ });
  const author = card.getByRole('link', { name: /^Mariam/ });
  const authorHref = (await author.getAttribute('href'))!;
  await card.getByRole('button', { name: 'Avertir l’auteur…' }).click();
  const dialog = page.getByRole('dialog', { name: /^Avertir Mariam/ });
  await dialog.getByLabel(/Message/).fill('Merci de ne parler que de la prestation reçue.');
  await dialog.getByRole('checkbox', { name: 'Masquer aussi l’avis' }).check();
  await expectNoHorizontalOverflow(page);
  await dialog.getByRole('button', { name: 'Envoyer l’avertissement' }).click();
  await expect(page.getByText('Avertissement envoyé : le signalement est traité.')).toBeVisible();

  await page.goto(authorHref);
  await expect(page.getByRole('list', { name: 'Historique de modération' })).toContainText(
    'Avertissement envoyé',
  );
});

test('fiche à valider sur téléphone : la barre du bas mène au bloc « Décision »', async ({
  page,
  isMobile,
}) => {
  await signInAsAdmin(page, '/admin/prestataires');
  await page.getByRole('link', { name: 'Examiner' }).first().click();
  const bar = page.getByTestId('decision-bar');
  if (!isMobile) {
    // Ordinateur : le bloc est à droite, collé en haut ; pas de barre.
    await expect(page.getByRole('heading', { name: 'Décision' })).toBeInViewport();
    await expect(bar).toHaveCount(0);
    return;
  }
  await expect(bar).toBeVisible();
  await bar.getByRole('button', { name: 'Prendre une décision' }).click();
  await expect(page.getByRole('button', { name: 'Valider et publier' })).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Décision' })).toBeFocused();
  await expect(bar).toHaveCount(0);
});

test('validation d’un profil : message, liste et chiffres à jour', async ({ page }) => {
  await signInAsAdmin(page, '/admin/prestataires');
  await page.getByRole('row').nth(1).getByRole('link', { name: 'Examiner' }).click();
  await page.getByRole('button', { name: 'Valider et publier' }).click();
  await expect(page).toHaveURL('/admin/prestataires');
  await expect(page.getByRole('status')).toContainText('est validé et publié');
  await expect(page.getByText('Rien à valider')).toBeVisible();

  await page.goto('/admin');
  await expect(page.getByTestId('admin-stat').first()).toContainText('0profils à valider');
  await expect(
    page.getByRole('list', { name: 'Derniers événements' }).getByRole('listitem').first(),
  ).toContainText('Profil validé');
});

test('page « Prestataires » : onglet « En ligne » depuis la vue d’ensemble, recherche, sans débordement', async ({
  page,
}) => {
  await signInAsAdmin(page);
  await page.getByTestId('admin-stat').filter({ hasText: 'prestataires en ligne' }).click();
  await expect(page).toHaveURL('/admin/prestataires?onglet=en-ligne');
  await expect(page.getByRole('heading', { level: 1, name: 'Prestataires' })).toBeVisible();
  await expect(
    page
      .getByRole('group', { name: 'Filtrer par statut' })
      .getByRole('button', { name: /^En ligne/ }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Rechercher un prestataire').fill('dakar');
  await expect(page.getByRole('link', { name: 'Saveurs de Dakar' })).toBeVisible();
  await expect(page.getByText(/^1 prestataire$/)).toBeVisible();
  await page.getByRole('link', { name: 'Dossier' }).first().click();
  await expect(page).toHaveURL(/\/admin\/prestataires\/.+/);
  await expectNoHorizontalOverflow(page);
});

test('page « Prestataires » : menu ⋮, dépublier puis remettre en ligne (panneau du bas sur téléphone)', async ({
  page,
  isMobile,
}) => {
  await signInAsAdmin(page, '/admin/prestataires?onglet=en-ligne');
  await page.getByLabel('Rechercher un prestataire').fill('dakar');
  await expect(page.getByText(/^1 prestataire$/)).toBeVisible();
  await page.getByRole('button', { name: 'Actions pour Saveurs de Dakar' }).click();
  const item = (name: string) =>
    isMobile
      ? page.getByRole('dialog').getByRole('button', { name })
      : page.getByRole('menuitem', { name });
  await item('Dépublier…').click();
  const dialog = page.getByRole('dialog', { name: 'Dépublier « Saveurs de Dakar »' });
  await dialog.getByLabel(/Motif/).fill('Photos trompeuses signalées');
  await dialog.getByRole('button', { name: 'Dépublier' }).click();
  await expect(page.getByText('« Saveurs de Dakar » est dépublié.')).toBeVisible();
  await expect(page.getByText('Aucun prestataire ne correspond à cette recherche.')).toBeVisible();

  await page
    .getByRole('group', { name: 'Filtrer par statut' })
    .getByRole('button', { name: /^Refusés/ })
    .click();
  await page.getByRole('button', { name: 'Actions pour Saveurs de Dakar' }).click();
  await item('Remettre en ligne').click();
  await expect(page.getByText('« Saveurs de Dakar » est de nouveau en ligne.')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('page « Utilisateurs » : onglets par type, filtre de statut, sans débordement', async ({
  page,
}) => {
  await signInAsAdmin(page, '/admin/utilisateurs');
  const tabs = page.getByRole('group', { name: 'Filtrer par type de compte' });
  await expect(tabs.getByRole('button', { name: /^Tous/ })).toHaveAttribute('aria-pressed', 'true');
  await tabs.getByRole('button', { name: /^Prestataires/ }).click();
  await expect(page).toHaveURL('/admin/utilisateurs?type=prestataires');
  await page.getByLabel('Rechercher un compte').fill('dakar');
  await expect(page.getByText(/^1 compte$/)).toBeVisible();
  await expect(page.getByText('Saveurs de Dakar')).toBeVisible();
  await page.getByLabel('Rechercher un compte').fill('');
  await page.getByLabel('Statut').selectOption('suspended');
  await expect(page.getByText('Aucun compte trouvé')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('fiche d’un compte : ouverte depuis la liste, actions (barre du bas sur téléphone), sans débordement', async ({
  page,
  isMobile,
}) => {
  await signInAsAdmin(page, '/admin/utilisateurs');
  await page.getByLabel('Rechercher un compte').fill('aissatou');
  await expect(page.getByText(/^1 compte$/)).toBeVisible();
  await page.getByRole('link', { name: 'Voir la fiche de Aïssatou Ndiaye' }).click();
  await expect(page).toHaveURL(/\/admin\/utilisateurs\/.+/);
  await expect(page.getByRole('heading', { level: 1, name: 'Aïssatou Ndiaye' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Demandes envoyées' })).toBeVisible();
  const suspend = page
    .getByRole('button', { name: 'Suspendre le compte…' })
    .filter({ visible: true });
  await expect(suspend).toHaveCount(1);
  if (isMobile) {
    const box = (await suspend.boundingBox())!;
    expect(box.y + box.height).toBeGreaterThan((page.viewportSize()?.height ?? 0) - 100);
  }
  await expectNoHorizontalOverflow(page);
});
