import { expect, test, type Page } from '@playwright/test';
import { expectNoSeriousViolations } from './axe';

/** Crée un compte neuf, client ou prestataire, avec le code de démo. */
async function signUp(page: Page, query = '') {
  await page.goto(`/inscription${query}`);
  await page.getByLabel('Prénom').fill('Aminata');
  await page.getByLabel('Nom', { exact: true }).fill('Diallo');
  await page.getByLabel('Adresse e-mail').fill('aminata.tutoriel@example.com');
  await page.getByRole('textbox', { name: 'Mot de passe' }).fill('Bonjour2026');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await page.getByLabel('Code à 6 chiffres').fill('123456');
  await page.getByRole('button', { name: 'Confirmer' }).click();
}

test('client neuf : trois fenêtres, une première action, et le tutoriel ne revient pas', async ({
  page,
  isMobile,
}) => {
  await signUp(page);
  const dialog = page.getByTestId('tutorial');
  await expect(dialog).toHaveAccessibleName('Trouve le bon prestataire');

  // Téléphone : plein écran, et « Suivant » reste au même endroit d'une fenêtre à l'autre.
  const next = dialog.getByRole('button', { name: 'Suivant' });
  if (isMobile) {
    const box = (await dialog.boundingBox())!;
    expect(box).toMatchObject({ x: 0, y: 0, ...page.viewportSize()! });
  }
  // Tout tient à l'écran, sans défilement.
  expect(await dialog.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
  const before = (await next.boundingBox())!;
  await next.click();
  await expect(dialog).toHaveAccessibleName('Demande un devis, c’est gratuit');
  expect(Math.abs((await next.boundingBox())!.y - before.y)).toBeLessThanOrEqual(1);
  await next.click();
  await expect(dialog).toHaveAccessibleName('Organise tout au même endroit');

  await dialog.getByRole('button', { name: 'Créer mon événement' }).click();
  await expect(page).toHaveURL('/evenements/nouveau');
  await expect(dialog).toBeHidden();

  await page.goto('/evenements');
  await expect(page.getByRole('heading', { name: 'Mes événements' })).toBeVisible();
  await expect(dialog).toBeHidden();
});

test('prestataire neuf : « Créer ma page » mène à la première étape', async ({ page }) => {
  await signUp(page, '?type=prestataire&retour=%2Fpro%2Fonboarding');
  const dialog = page.getByTestId('tutorial');
  await expect(dialog).toHaveAccessibleName('Crée ta page en 10 minutes');
  await dialog.getByRole('button', { name: 'Suivant' }).click();
  await dialog.getByRole('button', { name: 'Suivant' }).click();
  await dialog.getByRole('button', { name: 'Créer ma page' }).click();
  await expect(page.getByRole('heading', { name: 'Qui es-tu ?' })).toBeVisible();
});

test('« Revoir le tutoriel » depuis « Mon compte »', async ({ page }) => {
  await page.goto('/deconnexion');
  await page.goto(`/connexion?retour=${encodeURIComponent('/espace/compte')}`);
  await page.getByRole('button', { name: /^Se connecter : Aïssatou/ }).click();
  await page.getByRole('button', { name: /^Revoir le tutoriel/ }).click();
  const dialog = page.getByTestId('tutorial');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/espace/compte');
});

test('client neuf : la carte « Premiers pas » se coche toute seule, puis se masque', async ({
  page,
}) => {
  await signUp(page, '?retour=%2Fespace%2Fdemandes');
  await page.getByTestId('tutorial').getByRole('button', { name: 'Passer' }).click();
  const card = page.getByRole('region', { name: '4 étapes pour bien démarrer' });
  await expect(card).toContainText('1 sur 4');
  await expectNoSeriousViolations(page);

  // Un favori : l'étape est faite au retour.
  await card.getByRole('link', { name: /^Chercher/ }).click();
  await page
    .getByRole('button', { name: /favori/i })
    .first()
    .click();
  await page.goto('/espace/demandes');
  await expect(card).toContainText('2 sur 4');

  await card.getByRole('button', { name: 'Masquer les premiers pas' }).click();
  await expect(card).toBeHidden();
  await expect(page.getByTestId('stat-card')).toHaveCount(3);
  await page.reload();
  await expect(page.getByTestId('stat-card')).toHaveCount(3);
  await expect(card).toBeHidden();
});

test('prestataire neuf : la carte remplace le bandeau du tableau de bord', async ({ page }) => {
  await signUp(page, '?type=prestataire&retour=%2Fpro%2Fonboarding');
  const dialog = page.getByTestId('tutorial');
  await dialog.getByRole('button', { name: 'Suivant' }).click();
  await dialog.getByRole('button', { name: 'Suivant' }).click();
  await dialog.getByRole('button', { name: 'Plus tard' }).click();
  const card = page.getByRole('region', { name: '4 étapes avant ta première demande' });
  await expect(card).toContainText('1 sur 4');
  await expectNoSeriousViolations(page);
  await card.getByRole('link', { name: /^(Commencer|Continuer)/ }).click();
  await expect(page).toHaveURL('/pro/onboarding');
});
