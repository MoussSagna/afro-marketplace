import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Accessibilité : axe-core analyse chaque page clé (contrastes, libellés, titres, rôles ARIA…).
 * On vise zéro violation « serious » ou « critical » (WCAG 2.1 AA).
 */
async function expectNoSeriousViolations(page: Page) {
  // On attend la fin des fondus d'apparition (motion) : en plein fondu, axe mesurerait
  // des contrastes trop faibles qui n'existent pas une fois la page affichée.
  // (Écrit en texte : ce code s'exécute dans le navigateur, pas dans Node.)
  await page.waitForFunction("document.getAnimations().every((a) => a.playState !== 'running')");
  await page.waitForTimeout(600);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .exclude('[data-mobile-tab-bar]')
    .analyze();
  // La barre d'onglets du bas (téléphone) est un verre translucide à 45 %, comme dans l'app (choix de Mouss,
  // 06/12/2026) : le contraste de ses libellés dépend de ce qui passe derrière. Elle est auditée à part, avec
  // toutes les règles sauf le contraste.
  const tabBar = (await page.locator('[data-mobile-tab-bar]').count())
    ? await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .include('[data-mobile-tab-bar]')
        .disableRules(['color-contrast'])
        .analyze()
    : { violations: [] };
  const serious = [...results.violations, ...tabBar.violations].filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    serious.map(
      (v) => `${v.id} : ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
    ),
  ).toEqual([]);
}

const PUBLIC_PAGES: [string, string][] = [
  ['/', 'Inspirations et prestataires afro'],
  ['/recherche', 'Rechercher un prestataire'],
  ['/prestataires/saveurs-de-dakar', 'Saveurs de Dakar'],
  ['/connexion', 'Bon retour sur Wenzee'],
  ['/inscription', 'Créer un compte'],
  ['/mot-de-passe-oublie', 'Mot de passe oublié'],
  ['/faq', 'Questions fréquentes'],
  ['/devenir-prestataire', 'ton talent'],
];

for (const [path, heading] of PUBLIC_PAGES) {
  test(`accessibilité : ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(
      page.getByRole('heading', { level: 1, name: new RegExp(heading, 'i') }),
    ).toBeVisible();
    await expectNoSeriousViolations(page);
  });
}

test('accessibilité : espace client (Mon compte, réservations)', async ({ page, isMobile }) => {
  await page.goto('/connexion?retour=%2Fespace%2Fcompte');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mon compte' })).toBeAttached();
  await expectNoSeriousViolations(page);

  if (isMobile) {
    // Téléphone : chaque rubrique s'ouvre en plein écran, sous « ← titre ».
    for (const rubrique of ['informations', 'notifications', 'securite', 'preferences']) {
      await page.goto(`/espace/compte?rubrique=${rubrique}`);
      await expect(page.getByRole('link', { name: 'Retour à Mon compte' })).toBeVisible();
      await expectNoSeriousViolations(page);
    }
  }

  for (const path of ['/espace/reservations', '/espace/avis']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(page);
  }
});

test('accessibilité : messagerie (liste filtrée, recherche, fil)', async ({ page }) => {
  await page.goto('/connexion?retour=%2Fespace%2Fmessages');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  const list = page.getByRole('list', { name: 'Conversations' });
  await expect(list).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.goto('/espace/messages?filtre=non-lus');
  await expect(list).toBeVisible();
  await expectNoSeriousViolations(page);

  await list.getByRole('link').first().click();
  await expect(page.getByRole('region', { name: /^Conversation avec/ })).toBeVisible();
  await expectNoSeriousViolations(page);
});

test('accessibilité : messagerie, mode sélection et confirmation de suppression', async ({
  page,
}) => {
  await page.goto('/connexion?retour=%2Fespace%2Fmessages');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page.getByRole('list', { name: 'Conversations' })).toBeVisible();
  await page.getByRole('button', { name: 'Options' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.getByRole('menuitem', { name: 'Choisir des discussions' }).click();
  await page.getByRole('checkbox').first().click();
  await expectNoSeriousViolations(page);

  await page
    .getByRole('toolbar', { name: 'Actions sur les discussions choisies' })
    .getByRole('button', { name: 'Supprimer' })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectNoSeriousViolations(page);
});

test('accessibilité : « Mon événement » (aperçu, onglet Budget, menu Options)', async ({
  page,
}) => {
  await page.goto('/connexion?retour=%2Fevenements%2Fevt-mariage-aissatou');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page.getByRole('img', { name: /^Budget engagé/ })).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.getByRole('tab', { name: 'Budget' }).click();
  await expect(page.getByRole('list', { name: 'Postes du budget' })).toBeVisible();
  await expectNoSeriousViolations(page);
  for (const name of ['Répartir', 'Ajouter une dépense']) {
    await page.getByRole('button', { name }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoSeriousViolations(page);
    await page.getByRole('button', { name: 'Annuler' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  }

  // Une grosse dépense avec un acompte : alerte de dépassement, « À payer », ses paiements, noter le solde, en retirer un.
  await page.getByRole('button', { name: 'Ajouter une dépense' }).click();
  await page.getByLabel('C’est pour quoi ?').fill('Salle');
  await page.getByLabel('Montant', { exact: true }).fill('16000');
  await page.getByText('Un acompte').click();
  await page.getByLabel('Acompte versé').fill('300');
  await page.getByRole('dialog').getByRole('button', { name: 'Ajouter' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText(/Tu dépasses ton budget de/)).toBeVisible();
  await expectNoSeriousViolations(page);
  await page
    .getByRole('region', { name: 'À payer' })
    .getByRole('button', { name: /Salle/ })
    .click();
  const payments = page.getByRole('dialog', { name: 'Salle' });
  await payments.getByRole('button', { name: /Retirer le paiement/ }).click();
  await payments.getByRole('button', { name: 'J’ai payé le solde' }).click();
  await expect(payments.getByRole('form', { name: 'Noter un paiement' })).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.keyboard.press('Escape');
  await expect(payments).toBeHidden();

  await page.getByRole('button', { name: 'Options' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expectNoSeriousViolations(page);
});

test('accessibilité : onglet « Checklist » (tâches, fenêtres, liste proposée)', async ({
  page,
}) => {
  await page.goto(
    `/connexion?retour=${encodeURIComponent('/evenements/evt-mariage-aissatou?onglet=checklist')}`,
  );
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page.getByRole('region', { name: 'En retard' })).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.getByRole('button', { name: /^Réserver le traiteur/ }).click();
  await expect(page.getByRole('dialog', { name: 'Réserver le traiteur' })).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.getByRole('button', { name: /changer la date/ }).click();
  await expect(page.getByRole('dialog', { name: 'Modifier la tâche' })).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.getByRole('button', { name: /^Faites/ }).click();
  await expect(page.getByRole('region', { name: 'Tâches faites' })).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.goto('/evenements/evt-anniversaire-30-ans?onglet=checklist');
  await expect(page.getByRole('button', { name: 'Utiliser cette liste' })).toBeVisible();
  await expectNoSeriousViolations(page);
});

test('accessibilité : onglet « Invités » (liste, formulaire, suppression, sélection)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Version ordinateur (le téléphone a son propre test, plus bas).');
  await page.goto('/connexion?retour=%2Fevenements%2Fevt-mariage-aissatou%3Fonglet%3Dinvites');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page.getByTestId('guest-row')).toHaveCount(14);
  await expectNoSeriousViolations(page);

  // Fenêtre d'import CSV : étape « Fichier » puis « Vérification ».
  await page.getByRole('button', { name: 'Importer un fichier CSV' }).click();
  const dialog = page.getByRole('dialog', { name: 'Importer des invités' });
  await expect(dialog).toBeVisible();
  await expectNoSeriousViolations(page);
  await dialog.getByLabel('Choisir un fichier CSV').setInputFiles({
    name: 'invites.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('Prénom;Nom;E-mail\nNdèye;Fall;ndeye.fall@gmail.com\n;Mbaye;\n', 'utf8'),
  });
  await dialog.getByRole('button', { name: 'Vérifier les lignes' }).click();
  await expect(dialog.getByTestId('import-line')).toHaveCount(2);
  await expectNoSeriousViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Modifier Mariama Bah' }).click();
  await expect(page.getByRole('heading', { name: 'Modifier l’invité' })).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.getByRole('button', { name: 'Supprimer Aminata Diop' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.getByRole('button', { name: 'Annuler' }).click();

  await page.getByRole('checkbox', { name: 'Sélectionner Awa Coulibaly' }).check();
  await expect(
    page.getByRole('toolbar', { name: 'Actions sur les invités sélectionnés' }),
  ).toBeVisible();
  await expectNoSeriousViolations(page);
});

test('accessibilité : onglet « Invités » sur téléphone (cartes, fiche, formulaire, sélection, import)', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Version téléphone.');
  await page.goto('/connexion?retour=%2Fevenements%2Fevt-mariage-aissatou%3Fonglet%3Dinvites');
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page.getByTestId('guest-card')).toHaveCount(14);
  await expectNoSeriousViolations(page);

  await page.getByRole('button', { name: 'Fiche de Aminata Diop' }).click();
  await expect(page.getByRole('dialog', { name: 'Aminata Diop' })).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Ajouter un invité' }).click();
  await expect(page.getByRole('dialog', { name: 'Ajouter un invité' })).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Trier et filtrer' }).click();
  await expect(page.getByRole('dialog', { name: 'Trier et filtrer' })).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.keyboard.press('Escape');

  // Mode sélection, puis l'import en plein écran (étape « Vérification », lignes en cartes).
  await page.getByRole('button', { name: 'Sélectionner', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Sélectionner Awa Coulibaly' }).check();
  await expectNoSeriousViolations(page);
  await page.getByRole('button', { name: 'Annuler la sélection' }).click();

  await page.getByRole('button', { name: 'Importer', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Importer des invités' })).toBeVisible();
  await expectNoSeriousViolations(page);
  await page.getByRole('button', { name: /Un fichier CSV/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Importer des invités' });
  await dialog.getByLabel('Choisir un fichier CSV').setInputFiles({
    name: 'invites.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('Prénom;Nom;E-mail\nNdèye;Fall;ndeye.fall@gmail.com\n;Mbaye;\n', 'utf8'),
  });
  await expectNoSeriousViolations(page);
  await dialog.getByRole('button', { name: 'Vérifier les lignes' }).click();
  await expect(dialog.getByTestId('import-line')).toHaveCount(2);
  await expectNoSeriousViolations(page);
});

test('accessibilité : les trois fenêtres du tutoriel', async ({ page }) => {
  await page.goto('/deconnexion');
  await page.goto(`/connexion?retour=${encodeURIComponent('/espace/compte')}`);
  await page.getByRole('button', { name: /^Se connecter : Aïssatou/ }).click();
  await page.getByRole('button', { name: /^Revoir le tutoriel/ }).click();
  for (const title of ['Trouve le bon prestataire', 'Demande un devis', 'Organise tout']) {
    await expect(page.getByRole('dialog', { name: title })).toBeVisible();
    await expectNoSeriousViolations(page);
    const next = page.getByRole('button', { name: 'Suivant' });
    if (await next.isVisible()) await next.click();
  }
});
