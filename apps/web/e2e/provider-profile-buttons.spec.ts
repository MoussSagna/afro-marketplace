import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Fiche prestataire (21/12/2026) : le bouton « Ajouter à un événement » a le même style que « Afficher le
 * numéro » (pilule, contour bordeaux léger, même hauteur et même texte), avec ou sans événement en cours
 * (`?evenement=`). Avant, depuis un événement, il était orangé et à coins carrés. Téléphone et ordinateur.
 */
async function signIn(page: Page, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(retour);
}

function look(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      height: Math.round(element.getBoundingClientRect().height),
      width: Math.round(element.getBoundingClientRect().width),
      radius: style.borderTopLeftRadius,
      background: style.backgroundColor,
      color: style.color,
      border: style.borderTopColor,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
    };
  });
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

    for (const { title, url, button } of [
      {
        title: 'sans événement',
        url: '/prestataires/afro-beats-by-kofi',
        button: 'Ajouter à un événement',
      },
      {
        title: 'depuis un événement',
        url: '/prestataires/afro-beats-by-kofi?evenement=evt-mariage-aissatou',
        button: /^Ajouter .+ à Mariage de Aïssatou$/,
      },
    ]) {
      test(`${title} : « Ajouter à un événement » a le style de « Afficher le numéro »`, async ({
        page,
      }) => {
        await signIn(page, url);
        const panel = page.locator('section[aria-labelledby="contact-title"]').first();
        const phone = panel.getByRole('button', { name: 'Afficher le numéro' });
        const addToEvent = panel.getByRole('button', { name: button });
        await expect(addToEvent).toBeVisible();
        expect(await look(addToEvent)).toEqual(await look(phone));
      });
    }
  });
}
