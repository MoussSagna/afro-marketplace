import { expect, test, type Page } from '@playwright/test';

/*
 * « Publier un besoin » contre la vraie base (Supabase local) : besoin publié, deux propositions, devis demandé,
 * devis accepté, besoin « Pourvu ». À la fin, les e-mails préparés par la base (table `notifications`).
 */

const CLIENT = 'aissatou.ndiaye@example.com';
const DJ = 'dj-makossa-vibes@example.com';
const KOFI = 'afro-beats-by-kofi@example.com';
const PASSWORD = 'Wenzee2026';
const MESSAGE = 'Bonjour ! Afrobeats, zouk et mbalax, je viens avec ma sono et mes lumières.';

/** À date lointaine et au hasard : la même base peut servir plusieurs fois. */
const eventDate = new Date(Date.now() + (400 + Math.floor(Math.random() * 300)) * 86_400_000)
  .toISOString()
  .slice(0, 10);

async function signInAs(page: Page, email: string, retour: string) {
  await page.goto('/deconnexion');
  await expect(page).toHaveURL('/');
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
  await expect(page).toHaveURL(retour);
}

/** La table `notifications`, avec la clé secrète du Supabase LOCAL. */
async function notificationsTable(query: string, method = 'GET') {
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/notifications?${query}`, {
    method,
    headers: { apikey: process.env.SUPABASE_SECRET_KEY ?? '' },
  });
  expect(response.ok).toBe(true);
  return response;
}

async function notificationsOf(needId: string) {
  const response = await notificationsTable(`select=type&payload->>needId=eq.${needId}`);
  return (await response.json()) as { type: string }[];
}

// Un prestataire reçoit 5 e-mails « nouveau besoin » par jour au plus : les autres tests, lancés avant sur la même base,
// ont pu épuiser cette limite.
test.beforeEach(async () => {
  await notificationsTable('type=eq.new_need', 'DELETE');
});

test('besoin publié, propositions, devis accepté : le besoin est pourvu', async ({ page }) => {
  test.setTimeout(90_000);
  // La position de Paris, sans dépendre du vrai service.
  await page.route('https://geo.api.gouv.fr/**', (route) =>
    route.fulfill({
      json: [
        {
          nom: 'Paris',
          code: '75056',
          codesPostaux: ['75011'],
          departement: { code: '75', nom: 'Paris' },
          centre: { type: 'Point', coordinates: [2.347, 48.8589] },
        },
      ],
    }),
  );
  // Des lettres seulement : une suite de chiffres serait masquée comme un numéro de téléphone.
  const title = `DJ afro ${Math.random()
    .toString(36)
    .replace(/[^a-z]/g, '')}`;

  // La cliente crée un événement, puis publie un besoin.
  await signInAs(page, CLIENT, '/evenements/nouveau');
  const next = page.getByRole('button', { name: /^Continuer/ });
  await page.getByRole('radio', { name: /Anniversaire/ }).check();
  await next.click();
  await page.getByLabel('Nom de l’événement').fill('Fête test');
  await page.getByLabel('Date', { exact: true }).fill(eventDate);
  await page.getByLabel('Ville', { exact: true }).fill('Paris');
  await page.getByLabel('Code postal').fill('75011');
  await next.click();
  await page.getByRole('button', { name: '50', exact: true }).click();
  await next.click();
  await next.click();
  await next.click();
  await page.getByRole('button', { name: 'Créer mon événement' }).click();
  await page.getByRole('link', { name: 'Voir mon événement' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Fête test' })).toBeVisible();
  const eventPath = new URL(page.url()).pathname;

  await page.goto(`${eventPath}/besoins/nouveau?prestation=dj`);
  await page.getByLabel('Titre').fill(title);
  await page
    .getByLabel('Décris ton besoin')
    .fill('Un DJ pour la soirée, avec sa sono, de 20 h à 2 h.');
  await page.getByRole('button', { name: 'Publier mon besoin' }).click();
  await page.getByRole('link', { name: `Voir : ${title}` }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  const needPath = new URL(page.url()).pathname;
  const needId = needPath.split('/').pop()!;

  // Deux prestataires concernés se proposent.
  for (const email of [DJ, KOFI]) {
    await signInAs(page, email, '/pro/opportunites');
    await page.getByRole('link', { name: `Voir le besoin : ${title}` }).click();
    await page.getByLabel(/Ton message/).fill(MESSAGE);
    await page.getByRole('button', { name: 'Envoyer ma proposition' }).click();
    await expect(page.getByRole('complementary', { name: 'Ma proposition' })).toContainText(
      'Envoyée',
    );
  }

  // La cliente demande un devis au DJ, qui l'envoie.
  await signInAs(page, CLIENT, needPath);
  await expect(page.getByRole('heading', { name: '2 propositions' })).toBeVisible();
  await page.getByRole('link', { name: 'Demander le devis à DJ Makossa Vibes' }).click();
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
  await expect(page).toHaveURL(/envoyee=1/);
  await signInAs(page, DJ, `/pro/opportunites/${needId}`);
  await page.getByRole('link', { name: 'Voir la demande de devis' }).click();
  await expect(page.getByText('Vient de ta proposition')).toBeVisible();
  await page.getByRole('link', { name: 'Envoyer un devis' }).click();
  await page.getByLabel('Libellé de la ligne 1').fill('Soirée DJ');
  await page.getByLabel('Quantité ligne 1').fill('1');
  await page.getByLabel('Prix unitaire ligne 1').fill('600');
  await page.getByRole('button', { name: 'Envoyer le devis' }).click();
  await expect(page.getByRole('article', { name: 'Devis n° 1' })).toBeVisible();

  // Elle accepte : le besoin est pourvu.
  await signInAs(page, CLIENT, needPath);
  await page.getByRole('link', { name: 'Voir la demande' }).click();
  await page.getByRole('button', { name: 'Accepter le devis' }).click();
  await page.getByLabel('Adresse de l’événement').fill('3 rue Myrha, 75018 Paris');
  await page.getByRole('button', { name: 'Confirmer la réservation' }).click();
  await expect(page.getByRole('heading', { name: 'Réservation confirmée' })).toBeVisible();
  await page.goto(needPath);
  await expect(page.getByText('Pourvu', { exact: true })).toBeVisible();

  // L'autre prestataire le voit aussi.
  await signInAs(page, KOFI, `/pro/opportunites/${needId}`);
  await expect(page.getByRole('complementary', { name: 'Ma proposition' })).toContainText(
    'Besoin pourvu',
  );

  // Les e-mails préparés : deux propositions pour la cliente, un seul « pourvu » (pas pour le DJ choisi).
  const types = (await notificationsOf(needId)).map((n) => n.type);
  expect(types.filter((t) => t === 'new_need').length).toBeGreaterThan(0);
  expect(types.filter((t) => t === 'new_proposal')).toHaveLength(2);
  expect(types.filter((t) => t === 'need_filled')).toHaveLength(1);
});
