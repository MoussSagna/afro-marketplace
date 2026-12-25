import { expect, test, type Page } from '@playwright/test';

/*
 * Les parcours clés contre la vraie base (Supabase local) : connexion de démo, inscription avec le
 * code reçu par email (lu dans Mailpit), demande de devis, devis puis réservation.
 */

const MAILPIT = process.env.SUPABASE_MAILPIT_URL;

/** Le dernier code à 6 chiffres reçu à cette adresse (boîte mail locale). */
async function codeSentTo(email: string): Promise<string> {
  for (let attempt = 0; attempt < 50; attempt++) {
    const query = encodeURIComponent(`to:"${email}"`);
    const { messages } = (await (
      await fetch(`${MAILPIT}/api/v1/search?query=${query}&limit=1`)
    ).json()) as { messages: { ID: string }[] };
    if (messages[0]) {
      const { Text } = (await (
        await fetch(`${MAILPIT}/api/v1/message/${messages[0].ID}`)
      ).json()) as { Text: string };
      const code = /\b(\d{6})\b/.exec(Text)?.[1];
      if (code) return code;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Aucun code reçu par ${email}`);
}

async function signOut(page: Page) {
  await page.goto('/deconnexion');
  await expect(page).toHaveURL('/');
}

async function signInAsDemo(page: Page, account: string, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: `Se connecter : ${account}` }).click();
  await expect(page).toHaveURL(retour);
}

/** « AAAA-MM-JJ » dans `days` jours. */
const inDays = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

test.beforeAll(() => {
  if (!MAILPIT) throw new Error('Lance ces tests avec `pnpm test:e2e:supabase` (racine du dépôt).');
});

test('les comptes de démo arrivent dans leur espace, avec les données de la base', async ({
  page,
}) => {
  await signInAsDemo(page, 'Aïssatou, cliente', '/espace/demandes');
  await expect(page.getByRole('heading', { level: 1, name: 'Mes demandes' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Saveurs de Dakar' }).first()).toBeVisible();
  await signOut(page);

  await signInAsDemo(page, 'Saveurs de Dakar, prestataire', '/pro');
  await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible();
  await signOut(page);

  await signInAsDemo(page, 'Admin', '/admin');
  await expect(page.getByRole('heading', { level: 1, name: 'Vue d’ensemble' })).toBeVisible();
});

test('inscription avec le code reçu, demande de devis, devis puis réservation', async ({
  page,
}) => {
  const email = `e2e-${Date.now()}@example.com`;
  const password = 'Bonjour2026';

  // Inscription : le code à 6 chiffres arrive par email.
  await page.goto('/inscription');
  await page.getByLabel('Prénom').fill('Mariama');
  await page.getByLabel('Nom', { exact: true }).fill('Diallo');
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(password);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page.getByRole('heading', { name: 'Vérifiez votre e-mail' })).toBeVisible();
  await page.getByLabel('Code à 6 chiffres').fill(await codeSentTo(email));
  await page.getByRole('button', { name: 'Confirmer' }).click();
  await expect(page).toHaveURL('/espace/demandes');

  // Le tutoriel d'un compte neuf : passé, et retenu dans la base (il ne revient pas).
  const tutorial = page.getByRole('dialog', { name: 'Trouve le bon prestataire' });
  await expect(tutorial).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (response) => response.url().includes('/profiles') && response.request().method() === 'PATCH',
    ),
    tutorial.getByRole('button', { name: 'Passer' }).click(),
  ]);
  await expect(tutorial).toBeHidden();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mes demandes' })).toBeVisible();
  await expect(tutorial).toBeHidden();

  // La carte « Premiers pas » : masquée, et retenue dans la base elle aussi.
  const steps = page.getByRole('region', { name: '4 étapes pour bien démarrer' });
  await expect(steps).toContainText('1 sur 4');
  await Promise.all([
    page.waitForResponse(
      (response) => response.url().includes('/profiles') && response.request().method() === 'PATCH',
    ),
    steps.getByRole('button', { name: 'Masquer les premiers pas' }).click(),
  ]);
  await page.reload();
  await expect(page.getByTestId('stat-card')).toHaveCount(3);
  await expect(steps).toBeHidden();

  // Demande de devis à Saveurs de Dakar, à une date lointaine (libre).
  await page.goto('/prestataires/saveurs-de-dakar');
  await page.getByRole('link', { name: 'Envoyer une demande' }).click();
  await page.getByLabel('Type d’événement').selectOption('birthday');
  await page.getByLabel('Ville').fill('Créteil');
  await page.getByLabel('Code postal').fill('94000');
  await page
    .getByLabel('Ton message')
    .fill('Bonjour, je fête mes 30 ans et j’aimerais un buffet sénégalais pour 40 personnes.');
  await page.getByLabel('Date').fill(inDays(300 + Math.floor(Math.random() * 300)));
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
  await expect(page.getByText(/Ta demande est envoyée/)).toBeVisible();
  await signOut(page);

  // Le prestataire envoie un devis.
  await signInAsDemo(page, 'Saveurs de Dakar, prestataire', '/pro/demandes');
  // L'onglet « À traiter » (ouvert par défaut) : un tableau sur ordinateur, des cartes sur téléphone.
  await page
    .locator('tr, article')
    .filter({ hasText: 'Mariama' })
    .first()
    .getByRole('link')
    .first()
    .click();
  await page.getByRole('link', { name: 'Envoyer un devis' }).click();
  await page.getByLabel('Libellé de la ligne 1').fill('Buffet sénégalais');
  await page.getByLabel('Quantité ligne 1').fill('40');
  await page.getByLabel('Prix unitaire ligne 1').fill('25');
  await page.getByRole('button', { name: 'Envoyer le devis' }).click();
  await expect(page.getByRole('article', { name: 'Devis n° 1' })).toBeVisible();
  await signOut(page);

  // La cliente se reconnecte avec son mot de passe et accepte.
  await page.goto(`/connexion?retour=${encodeURIComponent('/espace/demandes')}`);
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
  await expect(page).toHaveURL('/espace/demandes');
  await page.getByRole('link', { name: 'Saveurs de Dakar' }).first().click();
  await page
    .getByRole('article', { name: 'Devis n° 1' })
    .getByRole('button', { name: 'Accepter le devis' })
    .click();
  await page.getByLabel('Adresse de l’événement').fill('3 rue Myrha, 75018 Paris');
  await page.getByRole('button', { name: 'Confirmer la réservation' }).click();
  await expect(page.getByRole('heading', { name: 'Réservation confirmée' })).toBeVisible();
});
