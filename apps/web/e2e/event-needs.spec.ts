import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * « Publier un besoin », côté client (PR 2) : depuis « À trouver », formulaire, aperçu, besoin en ligne ; puis les
 * propositions reçues, « Demander le devis », décliner et fermer. Téléphone (390 × 844) et ordinateur (1280 × 800).
 */
const WEDDING = '/evenements/evt-mariage-aissatou';
const GEO_API = 'https://geo.api.gouv.fr/**';

async function signIn(page: Page, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(retour);
}

/** Rien ne dépasse de l'écran, et aucune erreur d'accessibilité grave. */
async function expectCleanPage(page: Page) {
  await page.waitForFunction("document.getAnimations().every((a) => a.playState !== 'running')");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .exclude('[data-mobile-tab-bar]')
    .analyze();
  const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    serious.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([]);
}

for (const { name, mobile, size } of [
  { name: 'téléphone (390 × 844)', mobile: true, size: { width: 390, height: 844 } },
  { name: 'ordinateur (1280 × 800)', mobile: false, size: { width: 1280, height: 800 } },
]) {
  test.describe(name, () => {
    test.beforeEach(async ({ page, isMobile }) => {
      test.skip(isMobile !== mobile, mobile ? 'téléphone seulement' : 'ordinateur seulement');
      await page.setViewportSize(size);
      // L'API Géo en panne ne doit pas empêcher de publier.
      await page.route(GEO_API, (route) => route.abort());
    });

    test('publier un besoin depuis « À trouver »', async ({ page }) => {
      await signIn(page, `${WEDDING}?onglet=prestataires`);
      await expect(page.getByRole('region', { name: 'Mes besoins publiés (1)' })).toBeVisible();
      await expectCleanPage(page);

      await page.getByRole('link', { name: 'Publier un besoin : Beauté & soins' }).click();
      await expect(page).toHaveURL(`${WEDDING}/besoins/nouveau?prestation=beaute-soins`);
      await page
        .getByRole('group', { name: 'Que cherches-tu ?' })
        .getByRole('button')
        .first()
        .click();
      await page.getByLabel('Titre').fill('Coiffure et maquillage de la mariée');
      await page
        .getByLabel('Décris ton besoin')
        .fill('Des tresses et un maquillage léger, à l’hôtel, le matin du mariage.');
      await page.getByLabel('Budget minimum (€)').fill('150');
      await page.getByLabel('Budget maximum (€)').fill('300');
      await expectCleanPage(page);

      if (mobile) {
        await page.getByRole('button', { name: 'Voir l’aperçu' }).click();
        await expect(
          page.getByRole('dialog', { name: 'Ce que verront les prestataires' }),
        ).toContainText('Aïssatou N.');
      }
      await page.getByRole('button', { name: 'Publier mon besoin' }).click();
      await expect(page).toHaveURL(`${WEDDING}?onglet=prestataires`);
      const needs = page.getByRole('region', { name: 'Mes besoins publiés (2)' });
      await expect(needs).toContainText('Coiffure et maquillage de la mariée');
      await expect(needs).toContainText('En attente de propositions');
    });

    test('lire les propositions, demander un devis, décliner, fermer', async ({ page }) => {
      const need = `${WEDDING}/besoins/need-dj-mariage`;
      await signIn(page, `${WEDDING}?onglet=prestataires`);
      await page.getByRole('link', { name: /^Voir : DJ afro/ }).click();
      await expect(page).toHaveURL(need);
      await expect(page.getByRole('heading', { name: '2 propositions' })).toBeVisible();
      await expectCleanPage(page);

      await page.getByRole('link', { name: 'Demander le devis à DJ Makossa Vibes' }).click();
      await expect(page.getByTestId('event-summary')).toContainText('Mariage de Aïssatou');
      await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
      await expect(page).toHaveURL(/\/espace\/messages\/conv-.+\?envoyee=1/);

      await page.goto(need);
      await expect(page.getByRole('link', { name: 'Voir la demande' })).toBeVisible();
      await page
        .getByRole('button', { name: 'Décliner la proposition de Afro Beats by Kofi' })
        .click();
      await page.getByRole('dialog').getByRole('button', { name: 'Décliner' }).click();
      await expect(page.getByRole('heading', { name: '1 proposition' })).toBeVisible();

      await page.getByRole('button', { name: 'J’ai trouvé, fermer ce besoin' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Fermer le besoin' }).click();
      await expect(page.getByText('Fermé', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Modifier le besoin' })).toHaveCount(0);
    });
  });
}
