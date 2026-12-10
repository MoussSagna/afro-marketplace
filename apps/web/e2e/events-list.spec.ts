import { expect, test, type Page } from '@playwright/test';

/**
 * « Mes événements » (maquettes « 0. Mes événements » et « 5. Mes événements (ordinateur) ») : filtres par
 * période dans l'adresse, recherche, ouverture d'un événement, suppression par le menu ⋮.
 *
 * Les nombres vérifiés ne dépendent pas de l'heure : le seed date ses événements en UTC et la page lit le jour
 * à Paris, donc entre minuit à Paris et minuit UTC, « Soirée entre amies » (du jour) passe dans « Passés ».
 */
async function openEvents(page: Page, retour = '/evenements') {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(retour);
}

const list = (page: Page) => page.getByRole('list', { name: 'Mes événements' });
const cards = (page: Page) => list(page).getByTestId('event-card');
const tab = (page: Page, name: RegExp) =>
  page.getByRole('tablist', { name: 'Filtrer par période' }).getByRole('tab', { name });

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Le parcours commun : filtrer, ouvrir, revenir (le filtre est gardé), supprimer par ⋮. */
async function filterOpenDelete(page: Page) {
  await expect(cards(page)).toHaveCount(4);
  await expect(tab(page, /Tous/)).toHaveText('Tous(4)');

  // Filtre « Passés » : dans l'adresse, et gardé au retour depuis le détail.
  await tab(page, /Passés/).click();
  await expect(page).toHaveURL('/evenements?filtre=passes');
  const past = cards(page).filter({ hasText: 'Les 60 ans de maman' });
  await expect(past).toContainText('Budget final');
  await expect(cards(page).filter({ hasText: 'Mariage de Aïssatou' })).toHaveCount(0);
  await list(page).getByRole('link', { name: 'Les 60 ans de maman' }).click();
  await expect(page).toHaveURL('/evenements/evt-anniversaire-maman');
  await page.goBack();
  await expect(page).toHaveURL('/evenements?filtre=passes');
  await expect(tab(page, /Passés/)).toHaveAttribute('aria-selected', 'true');

  // Toute la carte mène au détail (lien étiré) : un clic sur la photo ouvre l'événement.
  await tab(page, /À venir/).click();
  await expect(cards(page)).toHaveCount(2);
  const wedding = cards(page).filter({ hasText: 'Mariage de Aïssatou' });
  // (le lien couvre la photo : c'est lui qui reçoit le clic).
  await wedding.click({ position: { x: 40, y: 40 } });
  await expect(page).toHaveURL('/evenements/evt-mariage-aissatou');
  await page.goBack();
  await expect(page).toHaveURL('/evenements?filtre=a-venir');

  // ⋮ → Supprimer → confirmation : la carte disparaît, on reste sur la liste.
  await wedding.getByRole('button', { name: "Options de l'événement" }).click();
  await page.getByRole('menuitem', { name: 'Supprimer' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click();
  await expect(page.getByText('Événement supprimé')).toBeVisible();
  await expect(cards(page)).toHaveCount(1);
  await expect(tab(page, /À venir/)).toHaveText('À venir(1)');
  await expect(page).toHaveURL('/evenements?filtre=a-venir');
}

test.describe('téléphone (390 × 844)', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, 'téléphone seulement');
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test('en-tête : titre, loupe et « + » ; la loupe déplie la recherche', async ({ page }) => {
    await openEvents(page);
    await expect(cards(page)).toHaveCount(4);
    await expectNoHorizontalOverflow(page);
    // Photo à gauche sur téléphone.
    const first = cards(page).first();
    const photo = (await first.locator('img').boundingBox())!;
    const title = (await first.getByRole('heading').boundingBox())!;
    expect(photo.x + photo.width).toBeLessThanOrEqual(title.x);

    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rechercher un événement' }).click();
    const search = page.getByRole('searchbox', { name: 'Rechercher un événement' });
    await expect(search).toBeFocused();
    await search.fill('MAMAN');
    await expect(cards(page)).toHaveCount(1);
    await expect(tab(page, /Tous/)).toHaveText('Tous(1)');
    await search.fill('zzz');
    await expect(page.getByRole('heading', { name: 'Aucun événement trouvé' })).toBeVisible();
    await page.getByRole('button', { name: 'Effacer la recherche' }).click();
    await expect(cards(page)).toHaveCount(4);
    // Refermer (la croix) efface la recherche.
    await search.fill('soiree');
    await page.getByRole('button', { name: 'Fermer la recherche' }).click();
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(cards(page)).toHaveCount(4);

    await page.getByRole('link', { name: 'Créer un événement' }).click();
    await expect(page).toHaveURL('/evenements/nouveau');
  });

  test('filtrer, ouvrir, supprimer par ⋮', async ({ page }) => {
    await openEvents(page);
    await filterOpenDelete(page);
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('ordinateur (1280 × 800)', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, 'ordinateur seulement');
    await page.setViewportSize({ width: 1280, height: 800 });
  });

  test('grille de 3 cartes, recherche toujours visible, « Créer un événement »', async ({
    page,
  }) => {
    await openEvents(page);
    await expect(cards(page)).toHaveCount(4);
    // Trois cartes sur la première ligne, photo en haut.
    const tops = await cards(page).evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(tops[0]).toBe(tops[1]);
    expect(tops[1]).toBe(tops[2]);
    expect(tops[3]).toBeGreaterThan(tops[0]!);
    const first = cards(page).first();
    const photo = (await first.locator('img').boundingBox())!;
    const title = (await first.getByRole('heading').boundingBox())!;
    expect(photo.y + photo.height).toBeLessThanOrEqual(title.y);

    const search = page.getByRole('searchbox', { name: 'Rechercher un événement' });
    await expect(search).toBeVisible();
    await search.fill('saint-denis');
    await expect(cards(page)).toHaveCount(1);
    await expect(cards(page).first()).toContainText('Anniversaire 30 ans');
    await expect(
      cards(page).first().getByRole('link', { name: 'Ajouter un budget' }),
    ).toBeVisible();
    await search.fill('');
    await expect(page.getByRole('link', { name: 'Créer un événement' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test('filtrer, ouvrir, supprimer par ⋮', async ({ page }) => {
    await openEvents(page);
    await filterOpenDelete(page);
  });
});
