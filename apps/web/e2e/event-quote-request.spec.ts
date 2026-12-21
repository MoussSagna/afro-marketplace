import { expect, test, type Page } from '@playwright/test';

/**
 * Demande de devis reprise de l'événement (20/12/2026) : depuis la recherche « pour un événement », la fiche
 * garde `?evenement=` et la page de demande reprend l'événement (rien à ressaisir). Le prestataire est ajouté
 * à l'événement avec le statut « Devis demandé ». Téléphone (390 × 844) et ordinateur (1280 × 800).
 */
const WEDDING = '/evenements/evt-mariage-aissatou';

async function signIn(page: Page, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(retour);
}

for (const { name, mobile, size } of [
  { name: 'téléphone (390 × 844)', mobile: true, size: { width: 390, height: 844 } },
  { name: 'ordinateur (1280 × 800)', mobile: false, size: { width: 1280, height: 800 } },
]) {
  test.describe(name, () => {
    test.beforeEach(async ({ page, isMobile }) => {
      test.skip(isMobile !== mobile, mobile ? 'téléphone seulement' : 'ordinateur seulement');
      await page.setViewportSize(size);
    });

    test('depuis un événement : la demande reprend l’événement et y ajoute le prestataire', async ({
      page,
    }) => {
      await signIn(page, '/prestataires/wax-and-wedding-deco?evenement=evt-mariage-aissatou');
      await page.getByRole('link', { name: 'Envoyer une demande' }).first().click();
      await expect(page).toHaveURL(
        '/prestataires/wax-and-wedding-deco/demande?evenement=evt-mariage-aissatou',
      );

      const summary = page.getByTestId('event-summary');
      await expect(summary).toContainText('Mariage de Aïssatou');
      await expect(summary).toContainText('Paris (75011)');
      await expect(page.getByLabel('Ville')).toHaveCount(0);
      await expect(page.getByRole('radio', { name: /Sans événement/ })).toHaveCount(0);
      await expect(page.getByLabel('Ton message')).toHaveValue(/Mariage de Aïssatou/);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
      await expect(page).toHaveURL(/\/espace\/messages\/conv-.+\?envoyee=1/);

      await page.goto(`${WEDDING}?onglet=prestataires`);
      await expect(page.getByText('Wax & Wedding Déco').first()).toBeVisible();
      await expect(page.getByText('Devis demandé').first()).toBeVisible();
    });
  });
}
