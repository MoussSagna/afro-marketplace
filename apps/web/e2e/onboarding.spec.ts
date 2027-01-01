import { expect, test, type Page } from '@playwright/test';

async function signInAs(page: Page, account: string, retour: string) {
  await page.goto('/deconnexion');
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: `Se connecter : ${account}` }).click();
  await expect(page).toHaveURL(new RegExp(`^[^?]*${retour}`));
}

test('parcours 5 : une nouvelle prestataire crée son profil et l’envoie en validation', async ({
  page,
}) => {
  // V2-1a : Khadija vient de s'inscrire comme prestataire, sans profil. À sa connexion, elle arrive
  // sur son tableau de bord, qui l'envoie créer son profil : le brouillon se crée tout seul.
  await signInAs(page, 'Khadija, nouvelle prestataire', '/pro');
  await expect(page).toHaveURL('/pro/onboarding');
  const next = page.getByRole('button', { name: 'Continuer' });

  // 1. Identité
  await page.getByLabel('Nom commercial').fill('Les Délices de Khadija');
  await next.click();
  // 2. Catégories
  await expect(page.getByRole('heading', { name: 'Ce que tu proposes' })).toBeVisible();
  await page
    .getByRole('group', { name: 'Catégories' })
    .getByText('Traiteurs', { exact: true })
    .click();
  await next.click();
  // 3. Zone
  await expect(page.getByRole('heading', { name: 'Où interviens-tu ?' })).toBeVisible();
  await page.getByLabel('Ville', { exact: true }).fill('Montreuil');
  await page.getByLabel('Code postal').fill('93100');
  await next.click();
  // 4. Photos et présentation
  await expect(page.getByRole('heading', { name: 'Présentation et photos' })).toBeVisible();
  // Trois vrais fichiers choisis d'un coup, comme depuis la pellicule d'un téléphone.
  await page
    .getByLabel('Ajouter des photos')
    .setInputFiles([
      'public/og-wenzee.jpg',
      'public/images/hero/celebration.webp',
      'public/images/hero/celebration-900.webp',
    ]);
  for (let i = 1; i <= 3; i++) {
    const photo = page.getByRole('img', { name: `Photo ${i}` });
    await expect(photo).toBeVisible();
    // L'image enregistrée a gardé une vraie taille (pas 0, 1 ou 2 pixels).
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(500);
  }
  await page.getByLabel('Présente-toi').fill('Cuisine sénégalaise faite maison, depuis 10 ans.');
  await next.click();
  // 5. Formules
  await page.getByRole('button', { name: 'Ajouter une formule' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Titre de la formule').fill('Buffet thiéboudienne');
  await dialog.getByLabel('Prix (€)').fill('22,50');
  await dialog.getByLabel('Invités minimum').fill('30');
  await dialog.getByRole('button', { name: 'Enregistrer la formule' }).click();
  await expect(page.getByText('Buffet thiéboudienne')).toBeVisible();
  await next.click();
  // 6. Disponibilités, 7. Annulation
  await expect(page.getByRole('heading', { name: 'Tes disponibilités' })).toBeVisible();
  await next.click();
  await page.getByText('Souple', { exact: true }).click();
  await next.click();

  // 8. Récapitulatif (règle n° 2) puis envoi
  await expect(page.getByText('Étape 8 sur 8')).toBeVisible();
  await page.getByRole('button', { name: 'Envoyer mon profil en validation' }).click();
  await expect(page.getByRole('heading', { name: 'Ton profil est envoyé !' })).toBeVisible();

  // Le tableau de bord rappelle que la validation est en cours.
  await page.goto('/pro');
  await expect(page.getByText(/en cours de validation/)).toBeVisible();
});
