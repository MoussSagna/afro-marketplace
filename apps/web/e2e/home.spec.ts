import { expect, test, type Page } from '@playwright/test';

const feed = (page: Page) => page.getByTestId('masonry-feed');
const cards = (page: Page) => feed(page).getByTestId('feed-card');
const filter = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Filtrer les inspirations' }).getByRole('button', { name });

/** Le nombre de colonnes du masonry : les positions horizontales distinctes des photos. */
async function columnCount(page: Page) {
  const xs = await cards(page).evaluateAll((elements) =>
    elements.map((element) => Math.round(element.getBoundingClientRect().x)),
  );
  return new Set(xs).size;
}

test.describe('accueil : feed de découverte', () => {
  test('recherche, filtres et photos, sans hero ni prix', async ({ page, isMobile }) => {
    await page.goto('/');

    // La recherche guidée d'origine : pilule sur ordinateur, grand bouton sur téléphone.
    await expect(
      isMobile
        ? page.getByRole('button', { name: /Que recherchez-vous/ })
        : page.getByRole('search', { name: 'Rechercher un prestataire' }),
    ).toBeVisible();
    await expect(filter(page, 'Tout')).toHaveAttribute('aria-pressed', 'true');
    await expect(cards(page).first()).toBeVisible();
    await expect(feed(page).getByText(/€|Pro vérifié/)).toHaveCount(0);
    // Les photos ont toutes leurs dimensions dès le départ : aucune carte n'est plate.
    const heights = await cards(page).evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().height),
    );
    expect(Math.min(...heights)).toBeGreaterThan(80);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBe(0);
  });

  test('changer de filtre remplace les cartes avec une transition, sans garder les anciennes', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(feed(page).getByRole('link', { name: /^Compagnie Akwaba,/ })).toBeVisible();

    await filter(page, 'Traiteur').click();
    await expect(filter(page, 'Traiteur')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL('/?filtre=traiteur');
    await expect(feed(page)).toHaveAttribute('data-feed', 'traiteur');
    // Une seule grille à la fois : les cartes de « Tout » sont parties.
    await expect(page.getByTestId('masonry-feed')).toHaveCount(1);
    await expect(feed(page).getByRole('link', { name: /^Compagnie Akwaba,/ })).toHaveCount(0);
    await expect(feed(page).getByRole('link', { name: /^Saveurs de Dakar,/ })).toBeVisible();
    // Les nouvelles cartes finissent posées : opacité pleine, plus de décalage.
    await expect(cards(page).first()).toHaveCSS('opacity', '1');

    await filter(page, 'Tout').click();
    await expect(page).toHaveURL('/');
    await expect(feed(page).getByRole('link', { name: /^Compagnie Akwaba,/ })).toBeVisible();
  });

  test('clic sur une photo : transition animée de la carte vers la couverture de la fiche', async ({
    page,
  }) => {
    // On compte les transitions de page demandées au navigateur (View Transitions).
    await page.addInitScript(() => {
      const w = window as unknown as { viewTransitions: number };
      w.viewTransitions = 0;
      const start = document.startViewTransition?.bind(document);
      if (start) {
        document.startViewTransition = ((update: () => void) => {
          w.viewTransitions++;
          return start(update);
        }) as typeof document.startViewTransition;
      }
    });
    await page.goto('/');
    const link = feed(page).getByRole('link', { name: /^Saveurs de Dakar,/ });

    await link.click();
    await expect(page).toHaveURL('/prestataires/saveurs-de-dakar');
    await expect(page.getByRole('heading', { level: 1, name: 'Saveurs de Dakar' })).toBeVisible();
    expect(
      await page.evaluate(() => (window as unknown as { viewTransitions: number }).viewTransitions),
    ).toBe(1);
    // La couverture porte le nom partagé avec la photo de la carte.
    await expect(page.getByTestId('profile-cover')).toHaveCSS(
      'view-transition-name',
      'provider-cover',
    );
    // « Retour » rejoue la transition à l'envers ; une fois finie, la carte n'a plus de nom (unique par page).
    await page.goBack();
    await expect(link).toBeVisible();
    await expect
      .poll(() =>
        link
          .locator('xpath=..')
          .locator('img')
          .evaluate((img) => getComputedStyle(img).viewTransitionName),
      )
      .toBe('none');
  });

  test('une photo ouvre la fiche ; « Retour » retrouve le filtre', async ({ page }) => {
    await page.goto('/?filtre=traiteur');

    await feed(page)
      .getByRole('link', { name: /^Saveurs de Dakar,/ })
      .click();
    await expect(page).toHaveURL('/prestataires/saveurs-de-dakar');
    await expect(page.getByRole('heading', { level: 1, name: 'Saveurs de Dakar' })).toBeVisible();

    await page.goBack();
    await expect(filter(page, 'Traiteur')).toHaveAttribute('aria-pressed', 'true');
    await expect(feed(page).getByRole('link', { name: /^Saveurs de Dakar,/ })).toBeVisible();
  });

  test('sans compte, pas de cœur ; connecté, le cœur met en favori sans ouvrir la fiche', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(feed(page).getByRole('link', { name: /^Saveurs de Dakar,/ })).toBeVisible();
    await expect(feed(page).getByRole('button', { name: /^Favori :/ })).toHaveCount(0);

    await page.goto('/connexion?retour=%2F');
    await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
    await expect(page).toHaveURL('/');
    const heart = feed(page).getByRole('button', { name: 'Favori : Saveurs de Dakar' });
    await heart.click();
    await expect(heart).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL('/');

    await page.goto('/favoris');
    await expect(page.getByRole('link', { name: 'Saveurs de Dakar' }).first()).toBeVisible();
  });

  test('les informations sont affichées sur les cartes, sans survol', async ({ page }) => {
    await page.goto('/');
    const overlay = cards(page).first().getByTestId('feed-card-overlay');
    await expect(overlay).toBeVisible();
    await expect(overlay).toHaveCSS('opacity', '1');
  });

  test('les panneaux de la recherche s’ouvrent par-dessus les filtres', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'sur téléphone, la recherche s’ouvre en plein écran');
    await page.goto('/');
    const pill = page.getByRole('search', { name: 'Rechercher un prestataire' });

    for (const [field, panelName] of [
      ['Quoi ?', 'Prestations proposées'],
      ['Où ?', 'Villes proposées'],
    ] as const) {
      await pill.getByLabel(field).click();
      const panel = pill.getByRole('listbox', { name: panelName });
      await expect(panel).toBeVisible();
      // À l'endroit où passent les filtres, c'est bien le panneau de la recherche qui est au premier plan.
      const filters = (await page.getByTestId('feed-filters').boundingBox())!;
      const box = (await panel.boundingBox())!;
      const onTop = await page.evaluate(
        ([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('[role="search"]'),
        [box.x + 40, filters.y + filters.height / 2],
      );
      expect(onTop).toBe(true);
      await page.keyboard.press('Escape');
    }
  });

  test('la recherche compacte de la navbar se déplie sans faire sauter la page', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'sur téléphone, la recherche s’ouvre en plein écran');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(cards(page).first()).toBeVisible();
    // On descend sous la recherche, puis on remonte un peu : la navbar revient avec sa recherche compacte.
    await page.evaluate(() => window.scrollTo({ top: 1400, behavior: 'instant' }));
    await page.waitForTimeout(100);
    await page.evaluate(() => window.scrollTo({ top: 1250, behavior: 'instant' }));
    const header = page.getByRole('banner');
    const compact = header.getByRole('group', { name: 'Recherche rapide' });
    await expect(compact).toBeVisible();
    // La navbar redescend en glissant : on attend qu'elle soit entièrement à l'écran. Cliquer pendant qu'elle
    // dépasse encore en haut, c'est laisser Playwright faire défiler la page pour l'atteindre (CI lente : -400 à
    // -800 px), et c'est ce défilement-là qu'on mesurait, pas celui de la recherche.
    await expect
      .poll(() => header.evaluate((element) => element.getBoundingClientRect().top))
      .toBeGreaterThanOrEqual(0);
    const before = await page.evaluate(() => window.scrollY);

    await compact.getByRole('button', { name: /^Quoi/ }).click();
    const expanded = header.getByRole('search', { name: 'Rechercher un prestataire' });
    await expect(expanded).toBeVisible();
    await expect(expanded.getByLabel('Quoi ?')).toBeFocused();
    // Elle reste ouverte et la page n'a pas bougé (elle se déplie par-dessus, sans pousser le contenu).
    await page.waitForTimeout(600);
    await expect(expanded).toBeVisible();
    // (quelques pixels d'écart possibles, bien loin des 40 px qui refermeraient la recherche)
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(20);
    await expect(page.getByTestId('scroll-progress')).toHaveCSS('opacity', '0');

    await page.keyboard.type('trai');
    await expanded.getByRole('option', { name: /^Traiteurs/ }).click();
    await expect(expanded.getByLabel('Où ?')).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('search-backdrop')).toHaveCount(0);
    await expect(compact).toBeVisible();
  });

  test('la recherche guidée de l’accueil mène aux résultats', async ({ page, isMobile }) => {
    test.skip(isMobile, 'sur téléphone, la recherche plein écran (guided-search.spec.ts)');
    await page.goto('/');
    const pill = page.getByRole('search', { name: 'Rechercher un prestataire' });
    await pill.getByLabel('Quoi ?').fill('yassa');
    await pill.getByRole('button', { name: 'Rechercher' }).click();

    await expect(page).toHaveURL('/recherche?q=yassa');
    await expect(page.getByRole('link', { name: 'Saveurs de Dakar' }).first()).toBeVisible();
  });

  test('« réduire les animations » : les cartes sont là tout de suite', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await filter(page, 'Mariage').click();
    await expect(feed(page)).toHaveAttribute('data-feed', 'mariage');
    expect(
      await cards(page)
        .first()
        .evaluate((element) => getComputedStyle(element).opacity),
    ).toBe('1');
  });
});

test.describe('accueil : grille et filtres sur ordinateur', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'grands écrans seulement');
  });

  for (const [width, height, columns] of [
    [1024, 768, 3],
    [1440, 900, 4],
    [1920, 1080, 5],
  ] as const) {
    test(`${width} × ${height} : ${columns} colonnes`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await expect(cards(page).first()).toBeVisible();
      expect(await columnCount(page)).toBe(columns);
    });
  }

  test('les filtres restent collés sous la navbar, puis en haut quand elle se cache', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(cards(page).first()).toBeVisible();
    const filters = page.getByTestId('feed-filters');
    const header = page.getByRole('banner');

    // On remonte un peu : la navbar (compacte, 72 px) revient, les filtres se calent dessous.
    await page.evaluate(() => window.scrollTo({ top: 1400, behavior: 'instant' }));
    await page.waitForTimeout(100);
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
    await expect(header).toHaveAttribute('data-hidden', 'false');
    await expect.poll(async () => Math.round((await filters.boundingBox())!.y)).toBe(72);

    // On descend : la navbar se cache, les filtres montent tout en haut.
    await page.evaluate(() => window.scrollTo({ top: 1800, behavior: 'instant' }));
    await expect(header).toHaveAttribute('data-hidden', 'true');
    await expect.poll(async () => Math.round((await filters.boundingBox())!.y)).toBe(0);
  });

  test('loin dans le feed, changer de filtre ramène en douceur au début du feed', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(cards(page).first()).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));

    await filter(page, 'Musique & DJ').click();
    await expect(feed(page)).toHaveAttribute('data-feed', 'musique');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(600);
    // Le début du feed est visible, juste sous les filtres.
    const filtersBottom = (await page.getByTestId('feed-filters').boundingBox())!;
    const firstCard = (await cards(page).first().boundingBox())!;
    expect(firstCard.y).toBeGreaterThanOrEqual(filtersBottom.y + filtersBottom.height - 1);
  });
});

test('une URL inconnue affiche la page 404', async ({ page }) => {
  await page.goto('/cette-page-n-existe-pas');

  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible();
  await page.getByRole('link', { name: 'Retour à l’accueil' }).click();
  await expect(page).toHaveURL('/');
});
