import { expect, test, type Page } from '@playwright/test';

/**
 * « Ajouter un prestataire » à un événement passe par la vraie recherche du site, « pour cet événement »
 * (`/recherche?evenement=<id>&…`, 10/12/2026) : bandeau « Pour : … », bouton « Ajouter » sur chaque carte.
 * Mêmes parcours sur téléphone (390 × 844) et sur ordinateur (1280 × 800), sur le mariage d'Aïssatou.
 */
const WEDDING_ID = 'evt-mariage-aissatou';
const WEDDING = `/evenements/${WEDDING_ID}`;

async function signIn(page: Page, retour: string) {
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

const banner = (page: Page) => page.getByTestId('event-search-banner');

for (const { name, mobile, size } of [
  { name: 'téléphone (390 × 844)', mobile: true, size: { width: 390, height: 844 } },
  { name: 'ordinateur (1280 × 800)', mobile: false, size: { width: 1280, height: 800 } },
]) {
  test.describe(name, () => {
    test.beforeEach(async ({ page, isMobile }) => {
      test.skip(isMobile !== mobile, mobile ? 'téléphone seulement' : 'ordinateur seulement');
      await page.setViewportSize(size);
    });

    test('« Ajouter un prestataire » mène à la recherche avec le bandeau', async ({ page }) => {
      await signIn(page, WEDDING);
      await expect(
        page.getByRole('heading', { level: 1, name: 'Mariage de Aïssatou' }),
      ).toBeVisible();
      // Téléphone : le « + » de la barre du bas ; ordinateur : le bouton de la colonne.
      const add = page.getByRole('link', { name: 'Ajouter un prestataire' });
      await (mobile ? add.last() : add.first()).click();

      await expect(page).toHaveURL(
        new RegExp(`/recherche\\?evenement=${WEDDING_ID}&ville=Paris&date=`),
      );
      await expect(banner(page)).toContainText('Pour : Mariage de Aïssatou');
      await expect(page.getByText('7 prestataires', { exact: true })).toBeVisible();
      // Sous la barre de recherche (compacte sur téléphone, pilule sur ordinateur).
      const top = page.locator('[data-search-top]');
      expect((await banner(page).boundingBox())!.y).toBeGreaterThan((await top.boundingBox())!.y);
      // Un prestataire déjà dans l'événement : « Ajouté ».
      await expect(
        page.getByRole('button', { name: 'Saveurs de Dakar est dans Mariage de Aïssatou' }),
      ).toBeDisabled();
      await expectNoHorizontalOverflow(page);
    });

    test('« Chercher » une famille, ajouter depuis une carte, retour à l’événement', async ({
      page,
    }) => {
      await signIn(page, WEDDING);
      await page.getByRole('link', { name: 'Chercher : Organisation & lieux' }).click();
      await expect(page).toHaveURL(/categorie=organisation-lieux/);
      await expect(banner(page)).toBeVisible();

      const add = page.getByRole('button', {
        name: 'Ajouter Jour J by Mariama à Mariage de Aïssatou',
      });
      await add.scrollIntoViewIfNeeded();
      await add.click();
      await expect(page.getByText('Ajouté à Mariage de Aïssatou')).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Jour J by Mariama est dans Mariage de Aïssatou' }),
      ).toBeDisabled();
      await expect(page).toHaveURL(/\/recherche\?/);
      await expectNoHorizontalOverflow(page);

      await banner(page).getByRole('link', { name: 'Retour à l’événement' }).click();
      await expect(page).toHaveURL(WEDDING);
      await page.getByRole('tab', { name: 'Prestataires' }).click();
      await expect(page.getByRole('link', { name: 'Jour J by Mariama' })).toBeVisible();
    });

    test('l’ancienne adresse /ajouter redirige vers la recherche', async ({ page }) => {
      await signIn(page, WEDDING);
      await page.goto(`${WEDDING}/ajouter?categorie=traiteur-boissons`);
      await expect(page).toHaveURL(
        new RegExp(`/recherche\\?evenement=${WEDDING_ID}&categorie=traiteur-boissons&ville=Paris`),
      );
      await expect(banner(page)).toBeVisible();
    });
  });
}

test('régression : la recherche sans contexte n’a ni bandeau ni bouton « Ajouter »', async ({
  page,
}) => {
  await signIn(page, '/recherche?ville=Paris');
  await expect(
    page.getByRole('region', { name: 'Résultats' }).getByRole('heading', { level: 3 }).first(),
  ).toBeVisible();
  await expect(banner(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Ajouter / })).toHaveCount(0);
});
