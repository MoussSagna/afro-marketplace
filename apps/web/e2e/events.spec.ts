import { expect, test, type Page } from '@playwright/test';

/**
 * Planificateur d'événements (page « Événements », 27/11/2026) : créer un événement, y ajouter un
 * prestataire, lui demander un devis (une vraie demande), supprimer puis annuler.
 */
async function signInAsClient(page: Page, retour = '/evenements') {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(retour);
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Une date à 3 mois, au format des champs date (AAAA-MM-JJ). */
const inThreeMonths = () => new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10);

const continueButton = (page: Page) => page.getByRole('button', { name: /^Continuer/ });

/**
 * Le parcours « Créer un événement » (5 étapes + récapitulatif), depuis /evenements/nouveau, jusqu'à
 * l'écran « Ton événement est prêt ! ». Budget 4 500 €, prestations suggérées pour le type.
 */
async function createThroughFlow(page: Page, { name, type }: { name: string; type: RegExp }) {
  await page.getByRole('radio', { name: type }).check();
  await continueButton(page).click();
  await page.getByLabel('Nom de l’événement').fill(name);
  await page.getByLabel('Date', { exact: true }).fill(inThreeMonths());
  await page.getByLabel('Ville', { exact: true }).fill('Montreuil');
  await page.getByLabel('Code postal').fill('93100');
  await continueButton(page).click();
  await page.getByRole('button', { name: '50', exact: true }).click();
  await page.getByRole('button', { name: 'Plus 10 invités' }).click();
  await expect(page.getByLabel('Nombre d’invités')).toHaveValue('60');
  await continueButton(page).click();
  await page.getByLabel(/Montant précis/).fill('4500');
  await expect(page.getByText(/Fourchette vue par les prestataires/)).toContainText(
    '3 000 – 5 000 €',
  );
  await continueButton(page).click();
  await expect(page.getByRole('checkbox', { name: /Traiteur & boissons/ })).toBeChecked();
  await continueButton(page).click();
  await expect(page.getByRole('heading', { name: 'Tout est bon ?' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole('button', { name: 'Créer mon événement' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Ton événement est prêt !' }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
}

test('« Événements » ouvre « Mes événements » (connexion demandée)', async ({ page, isMobile }) => {
  await page.goto('/evenements');
  // Déconnecté : « Connecte-toi » sur place (SignInRequired), qui ouvre la modal de connexion (11/12/2026).
  await page.getByTestId('sign-in-required').getByRole('link', { name: 'Se connecter' }).click();
  const dialog = page.getByRole('dialog', { name: 'Se connecter ou s’inscrire' });
  await dialog.getByLabel('Adresse e-mail').fill('aissatou.ndiaye@example.com');
  await dialog.getByLabel('Mot de passe', { exact: true }).fill('Wenzee2026');
  await dialog.getByRole('button', { name: 'Se connecter', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL('/evenements');
  await expect(page.getByRole('heading', { level: 1, name: 'Mes événements' })).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Mes événements' }).getByTestId('event-card'),
  ).toHaveCount(4);
  // Sur téléphone, l'onglet « Événements » de la barre du bas est actif (navbar V2).
  if (isMobile) {
    await expect(
      page.getByRole('navigation', { name: 'Onglets' }).getByRole('link', { name: /Événements/ }),
    ).toHaveAttribute('aria-current', 'page');
  }
  await expectNoHorizontalOverflow(page);
});

test('créer un événement, ajouter un prestataire, lui demander un devis', async ({ page }) => {
  await signInAsClient(page);
  await page.getByRole('link', { name: /Créer/ }).first().click();
  await expect(page).toHaveURL('/evenements/nouveau');

  await createThroughFlow(page, { name: 'Anniversaire de Moussa', type: /Anniversaire/ });
  await page.getByRole('link', { name: 'Voir mon événement' }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Anniversaire de Moussa' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Aucun prestataire pour l’instant' }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  // Ajouter un prestataire depuis la recherche du site, « pour cet événement » (ville et date).
  await page.getByRole('link', { name: 'Ajouter un prestataire' }).first().click();
  await expect(page).toHaveURL(/\/recherche\?evenement=.+&ville=Montreuil/);
  await expect(page.getByTestId('event-search-banner')).toContainText('Anniversaire de Moussa');
  await page
    .getByRole('button', { name: 'Ajouter Douceurs Créoles à Anniversaire de Moussa' })
    .click();
  await expect(page.getByText('Ajouté à Anniversaire de Moussa')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Douceurs Créoles est dans Anniversaire de Moussa' }),
  ).toBeDisabled();
  await expectNoHorizontalOverflow(page);

  // Demander le devis : une vraie demande, visible dans « Mes demandes ».
  // Ordinateur : un lien au-dessus du titre ; téléphone : le bouton Retour de l'en-tête de page.
  await page
    .getByRole('link', { name: 'Retour à l’événement' })
    .or(page.getByRole('button', { name: 'Retour à l’événement' }))
    .click();
  await page.getByRole('link', { name: 'Demander les devis' }).first().click();
  await expect(page.getByText('1 prestataire sélectionné')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole('button', { name: 'Envoyer les demandes de devis' }).first().click();
  await expect(page.getByText('Demande de devis envoyée')).toBeVisible();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Douceurs Créoles' }).getByText('Devis demandé'),
  ).toBeVisible();

  await page.goto('/espace/demandes');
  await expect(page.getByRole('link', { name: /Douceurs Créoles/ }).first()).toBeVisible();
});

test('supprimer un événement, puis « Annuler »', async ({ page }) => {
  await signInAsClient(page, '/evenements/evt-anniversaire-30-ans');
  await page.getByRole('button', { name: 'Options' }).click();
  await page.getByRole('menuitem', { name: 'Supprimer l’événement' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click();
  await expect(page).toHaveURL('/evenements');
  await expect(
    page.getByRole('list', { name: 'Mes événements' }).getByTestId('event-card'),
  ).toHaveCount(3);
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByText('Événement restauré')).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Mes événements' }).getByTestId('event-card'),
  ).toHaveCount(4);
});

test('depuis une fiche prestataire : « Ajouter à un événement »', async ({ page }) => {
  await signInAsClient(page, '/prestataires/glow-by-aminata');
  await page.getByRole('button', { name: 'Ajouter à un événement' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Ajouter à Mariage de Aïssatou' })
    .click();
  await expect(page.getByText('Prestataire ajouté')).toBeVisible();

  // 5 prestataires : l'aperçu n'en montre que 3, l'onglet Prestataires les montre tous.
  await page.goto('/evenements/evt-mariage-aissatou?onglet=prestataires');
  await expect(page.getByRole('link', { name: 'Glow by Aminata' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test.describe('parcours « Créer un événement » (refonte, 5 étapes)', () => {
  test('sur téléphone (390 × 844) : plein écran, « Étape x sur 5 », « Continuer » en bas', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'parcours téléphone');
    await page.setViewportSize({ width: 390, height: 844 });
    await signInAsClient(page, '/evenements/nouveau');
    await expect(page.getByText('Étape 1 sur 5')).toBeVisible();
    // La barre d'onglets du site est remplacée par le bouton « Continuer ».
    await expect(page.getByRole('navigation', { name: 'Onglets' })).toBeHidden();
    const cta = continueButton(page);
    const box = await cta.boundingBox();
    expect(box!.y + box!.height).toBeGreaterThan(844 - 120);
    await createThroughFlow(page, { name: 'Baptême de Kofi', type: /Baptême/ });
    // « Prestataires à trouver » : la recherche « pour cet événement », filtrée sur la famille et la ville.
    await page.getByRole('link', { name: /Photo & vidéo/ }).click();
    await expect(page).toHaveURL(/\/recherche\?evenement=.+&categorie=photo-video&ville=Montreuil/);
    await expect(page.getByTestId('event-search-banner')).toContainText('Baptême de Kofi');
  });

  test('sur téléphone : clavier ouvert, la barre « Continuer » se cache (retour de test du 11/12)', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'parcours téléphone');
    await page.setViewportSize({ width: 390, height: 844 });
    await signInAsClient(page, '/evenements/nouveau');
    await page.getByRole('radio', { name: /Mariage/ }).check();
    await continueButton(page).click();
    const actions = page.getByTestId('phone-flow-actions');
    await expect(actions).toBeVisible();

    // Le navigateur de test n'a pas de clavier virtuel : on simule ce qu'il fait, la partie visible de la
    // page (`visualViewport`) rétrécit de la hauteur du clavier.
    const setVisibleHeight = (height: number) =>
      page.evaluate((h) => {
        Object.defineProperty(window.visualViewport, 'height', {
          configurable: true,
          get: () => h,
        });
        window.visualViewport!.dispatchEvent(new Event('resize'));
      }, height);

    await page.getByLabel('Nom de l’événement').focus();
    await setVisibleHeight(480);
    await expect(actions).toBeHidden();
    // Clavier toujours ouvert sur le champ suivant : la barre reste cachée.
    await page.getByLabel('Code postal').focus();
    await expect(actions).toBeHidden();
    await setVisibleHeight(844);
    await expect(actions).toBeVisible();

    // « Suivant » du clavier (Entrée) valide l'étape même barre cachée.
    await page.getByLabel('Date', { exact: true }).fill(inThreeMonths());
    await page.getByLabel('Ville', { exact: true }).fill('Montreuil');
    await page.getByLabel('Code postal').fill('93100');
    await setVisibleHeight(480);
    await expect(actions).toBeHidden();
    await page.getByLabel('Code postal').press('Enter');
    await expect(page.getByText('Étape 3 sur 5')).toBeVisible();
    await setVisibleHeight(844);
    await expect(continueButton(page)).toBeVisible();
  });

  test('sur ordinateur (1280 × 800) : colonne des étapes, retour à une étape faite', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'parcours ordinateur');
    await page.setViewportSize({ width: 1280, height: 800 });
    await signInAsClient(page, '/evenements/nouveau');
    const steps = page.getByRole('navigation', { name: 'Étapes' });
    await expect(steps).toBeVisible();
    await page.getByRole('radio', { name: /Conférence/ }).check();
    await continueButton(page).click();
    await expect(steps.getByRole('button', { name: /Type/ })).toContainText('Conférence');
    await steps.getByRole('button', { name: /Type/ }).click();
    await expect(page.getByRole('radio', { name: /Conférence/ })).toBeChecked();
    await page.getByRole('radio', { name: /Soirée/ }).check();
    await createThroughFlow(page, { name: 'Soirée des 10 ans', type: /Soirée/ });
    await page.getByRole('link', { name: 'Voir mon événement' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Soirée des 10 ans' })).toBeVisible();
  });

  test('modifier un événement existant : même parcours, récapitulatif, enregistrement', async ({
    page,
  }) => {
    await signInAsClient(page, '/evenements/evt-mariage-aissatou/modifier?etape=6');
    await expect(page.getByRole('heading', { name: 'Tout est bon ?' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Récapitulatif' })).toContainText('15 000 €');
    await page.getByRole('button', { name: 'Modifier : Invités' }).click();
    await page.getByRole('button', { name: 'Plus 10 invités' }).click();
    await continueButton(page).click();
    await expect(page.getByRole('list', { name: 'Récapitulatif' })).toContainText('160 invités');
    await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
    await expect(page).toHaveURL('/evenements/evt-mariage-aissatou');
    await expect(page.getByText('Modifications enregistrées')).toBeVisible();
  });
});

test.describe('« Mon événement » : jauge du budget (refonte, PR 3)', () => {
  const WEDDING = '/evenements/evt-mariage-aissatou';
  const ring = (page: Page) => page.getByRole('img', { name: /^Budget engagé/ });

  for (const [label, size] of [
    ['téléphone (390 × 844)', { width: 390, height: 844 }],
    ['ordinateur (1280 × 800)', { width: 1280, height: 800 }],
  ] as const) {
    test(`sur ${label} : 0 %, puis 4 % une fois le devis de 550 € accepté`, async ({ page }) => {
      await page.setViewportSize(size);
      await signInAsClient(page, WEDDING);
      // Aucun devis accepté : rien d'engagé ; le devis reçu de Compagnie Akwaba est à part.
      await expect(ring(page)).toHaveAccessibleName(/^Budget engagé : 0\s%, 0\s€ sur 15\s000\s€$/);
      await expect(ring(page)).toBeVisible();
      await expect(page.getByText(/Devis reçus : 550\s€/)).toBeVisible();
      await expect(page.getByRole('heading', { name: 'À trouver' })).toBeVisible();
      await expectNoHorizontalOverflow(page);

      // La cliente accepte le devis de Compagnie Akwaba (550 €).
      await page.goto('/espace/demandes');
      await page.getByRole('link', { name: 'Compagnie Akwaba' }).first().click();
      await page
        .getByRole('article', { name: 'Devis n° 2' })
        .getByRole('button', { name: 'Accepter le devis' })
        .click();
      await page.getByLabel('Adresse de l’événement').fill('12 rue Oberkampf, 75011 Paris');
      await page.getByRole('button', { name: 'Confirmer la réservation' }).click();
      await expect(page.getByRole('heading', { name: 'Réservation confirmée' })).toBeVisible();

      // 550 € sur 15 000 € : 3,67 %, arrondi à 4 %.
      await page.goto(WEDDING);
      await expect(ring(page)).toHaveAccessibleName(
        /^Budget engagé : 4\s%, 550\s€ sur 15\s000\s€$/,
      );
      await expect(page.getByText(/Devis reçus/)).toBeHidden();
      await page.getByRole('button', { name: /Voir le détail du budget/ }).click();
      await expect(page).toHaveURL(`${WEDDING}?onglet=budget`);
      const music = page.getByTestId('budget-post').filter({ hasText: 'Musique & animation' });
      await music.getByRole('button', { name: /Musique & animation/ }).click();
      await expect(music.getByRole('button', { name: /Compagnie Akwaba/ })).toContainText(
        'Devis accepté',
      );
      await expectNoHorizontalOverflow(page);
    });
  }
});
