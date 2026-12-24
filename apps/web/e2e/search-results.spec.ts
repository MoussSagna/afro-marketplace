import { expect, test } from '@playwright/test';

/**
 * Page de résultats (refonte du 26/11/2026) : grille de cartes à grande photo, mode Liste,
 * favoris, pagination numérotée, filtres en colonne (ordinateur) ou en panneau (téléphone).
 */

test('grille par défaut, bascule Liste / Grille sans toucher à la recherche', async ({
  page,
  isMobile,
}) => {
  await page.goto('/recherche?origines=senegal');
  await expect(page.getByText('6 prestataires', { exact: true })).toBeVisible();
  // La liste des cartes (pas celle des puces « Filtres actifs » au-dessus).
  const results = page.getByRole('region', { name: 'Résultats' }).locator('ul[data-view]');

  // Grille : 3 colonnes sur ordinateur (1280 px), 1 sur téléphone.
  const columns = await results.evaluate(
    (list) => getComputedStyle(list).gridTemplateColumns.split(' ').length,
  );
  expect(columns).toBe(isMobile ? 1 : 3);

  await page.getByRole('button', { name: 'Liste' }).click();
  await expect(results).toHaveAttribute('data-view', 'list');
  await expect(page).toHaveURL('/recherche?origines=senegal');

  // Le choix est retenu au rechargement.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Liste' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Grille' }).click();
  await expect(results).toHaveAttribute('data-view', 'grid');
});

test('une carte : pas de prix, un cœur qui ne change pas de page, un clic qui ouvre le profil', async ({
  page,
}) => {
  await page.goto('/recherche?q=Dakar');
  const card = page.getByRole('article').filter({ hasText: 'Saveurs de Dakar' });
  await expect(card).toBeVisible();
  await expect(card).not.toContainText('€');

  const heart = card.getByRole('button', { name: 'Favori : Saveurs de Dakar' });
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL('/recherche?q=Dakar');

  // Clic sur la photo (pas sur le nom) : toute la carte mène au profil.
  await card.click({ position: { x: 120, y: 200 } });
  await expect(page).toHaveURL('/prestataires/saveurs-de-dakar');
});

test('clavier : Tab atteint le cœur puis le nom, Entrée ouvre le profil', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Parcours clavier : ordinateur seulement');
  await page.goto('/recherche?q=Dakar');
  const link = page.getByRole('link', { name: 'Saveurs de Dakar' });
  await expect(link).toBeVisible();

  // Le cœur est en haut de la photo : il vient avant le nom, dans l'ordre de lecture.
  await page.getByRole('button', { name: 'Grille' }).focus();
  await page.keyboard.press('Tab');
  const heart = page.getByRole('button', { name: 'Favori : Saveurs de Dakar' });
  await expect(heart).toBeFocused();
  await page.keyboard.press('Space');
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/prestataires/saveurs-de-dakar');
});

test('pagination numérotée', async ({ page }) => {
  await page.goto('/recherche');
  await page.getByRole('button', { name: 'Page 3' }).click();
  await expect(page).toHaveURL('/recherche?page=3');
  await expect(page.getByRole('button', { name: 'Page 3' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.getByRole('button', { name: 'Suivant' })).toBeDisabled();
});

test('téléphone : filtres dans un panneau, sans débordement horizontal', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Panneau de filtres : téléphone seulement');
  await page.goto('/recherche');
  await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);

  // Le panneau du bas (comme l'app) : la note s'applique par « Afficher N prestataires ».
  await page.getByRole('button', { name: /^Filtres/ }).click();
  const panel = page.getByRole('dialog', { name: 'Filtres' });
  await panel.getByRole('button', { name: /^Note/ }).click();
  await panel.getByRole('button', { name: '4 étoiles et plus' }).click();
  await expect(page).toHaveURL('/recherche');
  await panel.getByRole('button', { name: /^Afficher \d+ prestataires?$/ }).click();
  await expect(panel).toBeHidden();
  await expect(page).toHaveURL('/recherche?note=4');
  await expect(page.getByRole('button', { name: /^Filtres/ })).toContainText('1');
});

test('ordinateur : budget à deux poignées, étoiles, filtres rapides et filtres actifs', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Colonne de filtres : ordinateur seulement');
  await page.goto('/recherche');
  await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
  const column = page.getByRole('complementary');

  // Budget : la section s'ouvre, l'histogramme et les deux poignées apparaissent.
  const budget = column.getByRole('button', { name: 'Budget' });
  await expect(budget).toHaveAttribute('aria-expanded', 'false');
  await budget.click();
  await expect(budget).toHaveAttribute('aria-expanded', 'true');
  await expect(column.getByTestId('price-histogram').locator('span')).toHaveCount(20);

  // Au clavier : 10 pas de 50 € sur la poignée du minimum → dès 500 €.
  const min = column.getByRole('slider', { name: 'Budget minimum' });
  await min.focus();
  for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
  await expect(column.getByTestId('budget-min')).toHaveText(/^500\s€$/);
  await expect(page).toHaveURL('/recherche?budget-min=500');
  // Le maximum : Fin puis 60 pas en arrière → 2 000 €.
  const max = column.getByRole('slider', { name: 'Budget maximum' });
  await max.focus();
  for (let i = 0; i < 60; i += 1) await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL('/recherche?budget-min=500&budget=2000');

  // Les étoiles : 4e étoile = 4 étoiles et plus.
  await column.getByRole('button', { name: 'Note et confiance' }).click();
  await column.getByRole('button', { name: '4 étoiles et plus' }).click();
  await expect(page).toHaveURL('/recherche?budget-min=500&budget=2000&note=4');

  // Filtre rapide au-dessus des résultats.
  await page
    .getByRole('group', { name: 'Filtres rapides' })
    .getByRole('button', { name: 'Profil vérifié' })
    .click();
  await expect(page).toHaveURL('/recherche?budget-min=500&budget=2000&note=4&verifie=1');

  // Filtres actifs : la croix du budget le retire, les poignées reviennent aux bouts.
  await page.getByRole('button', { name: /^Retirer le filtre : 500/ }).click();
  await expect(page).toHaveURL('/recherche?note=4&verifie=1');
  await expect(column.getByTestId('budget-min')).toHaveText(/^0\s€$/);

  await page.getByRole('button', { name: 'Tout effacer' }).click();
  await expect(page).toHaveURL('/recherche');
  await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
});

test('ordinateur : plusieurs sous-catégories (Type de prestation) et langues parlées', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Colonne de filtres : ordinateur seulement');
  await page.goto('/recherche?categorie=traiteurs');
  await expect(page.getByText('5 prestataires', { exact: true })).toBeVisible();
  const column = page.getByRole('complementary');

  // « Traiteurs » est déjà cochée ; ajouter la pâtisserie élargit la recherche au groupe.
  await column.getByRole('button', { name: 'Type de prestation' }).click();
  const types = column.getByRole('group', { name: 'Type de prestation' });
  await expect(types.getByRole('button', { name: 'Traiteurs' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await types.getByRole('button', { name: 'Gâteaux & pâtisserie' }).click();
  await expect(page).toHaveURL(
    '/recherche?categorie=traiteur-boissons&sous-categories=traiteurs%2Cpatisserie',
  );
  await expect(page.getByText('7 prestataires', { exact: true })).toBeVisible();

  // Langues : le français n'est pas proposé ; « Wolof » ne garde que les traiteurs qui le parlent.
  await column.getByRole('button', { name: 'Langues parlées' }).click();
  await expect(column.getByRole('checkbox', { name: 'Français' })).toHaveCount(0);
  // (`click` et pas `check` : la case suit l'adresse, elle se coche un instant après.)
  await column.getByRole('checkbox', { name: 'Wolof' }).click();
  await expect(column.getByRole('checkbox', { name: 'Wolof' })).toBeChecked();
  await expect(page.getByText('1 prestataire', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Saveurs de Dakar' })).toBeVisible();

  // Filtres actifs : une puce par prestation et par langue.
  await page.getByRole('button', { name: 'Retirer le filtre : Parle wolof' }).click();
  await expect(page.getByText('7 prestataires', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Retirer le filtre : Traiteur & boissons' }).click();
  await expect(page).toHaveURL('/recherche');
  await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
});

test('ordinateur : zone de déplacement, les traiteurs d’ailleurs qui viennent à Paris', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Colonne de filtres : ordinateur seulement');
  await page.goto('/recherche?categorie=traiteurs&ville=Paris');
  await expect(page.getByText('1 prestataire', { exact: true })).toBeVisible();
  const column = page.getByRole('complementary');

  await column.getByRole('button', { name: 'Zone de déplacement' }).click();
  await column.getByRole('checkbox', { name: 'Se déplace jusqu’à Paris' }).click();
  await expect(page).toHaveURL(/deplacement=48\.8534%2C2\.3488/);
  await expect(page.getByText('5 prestataires', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Chez Tantie Adjoua' })).toBeVisible();
  // Le filtre rapide suit, pressé.
  await expect(
    page
      .getByRole('group', { name: 'Filtres rapides' })
      .getByRole('button', { name: 'Se déplace jusqu’à Paris' }),
  ).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Retirer le filtre : Se déplace jusqu’à Paris' }).click();
  await expect(page).toHaveURL('/recherche?categorie=traiteurs&ville=Paris');
  await expect(page.getByText('1 prestataire', { exact: true })).toBeVisible();
});

test('ordinateur : type d’événement (section et filtre rapide « Mariage »)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Colonne de filtres : ordinateur seulement');
  await page.goto('/recherche?categorie=traiteurs');
  await expect(page.getByText('5 prestataires', { exact: true })).toBeVisible();
  const column = page.getByRole('complementary');

  await column.getByRole('button', { name: 'Type d’événement' }).click();
  await column
    .getByRole('group', { name: 'Type d’événement' })
    .getByRole('button', { name: 'Funérailles' })
    .click();
  await expect(page).toHaveURL('/recherche?categorie=traiteurs&types-evenement=funerailles');
  await expect(page.getByText('2 prestataires', { exact: true })).toBeVisible();

  // Le filtre rapide « Mariage » s'ajoute (« ou ») ; sa puce active se retire seule.
  await page
    .getByRole('group', { name: 'Filtres rapides' })
    .getByRole('button', { name: 'Mariage' })
    .click();
  await expect(page).toHaveURL(
    '/recherche?categorie=traiteurs&types-evenement=funerailles%2Cmariage',
  );
  await page.getByRole('button', { name: 'Retirer le filtre : Funérailles' }).click();
  await expect(page).toHaveURL('/recherche?categorie=traiteurs&types-evenement=mariage');
});

test('ordinateur : la colonne de filtres reste à l’écran pendant le défilement', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Colonne de filtres : ordinateur seulement');
  await page.goto('/recherche');
  await expect(page.getByText('33 prestataires', { exact: true })).toBeVisible();
  const filters = page.getByRole('complementary');
  const before = (await filters.boundingBox())!.y;

  await page.mouse.wheel(0, 900);
  await expect.poll(async () => (await filters.boundingBox())!.y).toBe(96);
  expect(before).toBeGreaterThan(96);
  await expect(filters.getByRole('heading', { name: 'Filtres' })).toBeInViewport();
});

test('la recherche du haut est celle de l’accueil et garde les filtres', async ({
  page,
  isMobile,
}) => {
  await page.goto('/recherche?origines=senegal');
  await expect(page.getByText('6 prestataires', { exact: true })).toBeVisible();
  // Téléphone : la barre compacte (« Rechercher » + invitation : les origines ne sont pas résumées).
  if (isMobile)
    await page
      .getByRole('button', { name: 'Rechercher, Une inspiration, un prestataire…' })
      .click();
  const search = isMobile
    ? page.getByRole('dialog', { name: 'Votre recherche' })
    : page.getByRole('search', { name: 'Rechercher un prestataire' });
  await search
    .getByRole('combobox', { name: isMobile ? 'Prestation recherchée' : 'Quoi ?' })
    .fill('Traiteurs');
  await search.getByRole('option', { name: /^Traiteurs/ }).click();
  await search.getByRole('button', { name: 'Rechercher' }).click();
  await expect(page).toHaveURL('/recherche?categorie=traiteurs&origines=senegal');
  await expect(page.getByText('1 prestataire', { exact: true })).toBeVisible();
});

test('téléphone : barre compacte façon Airbnb (retour, résumé, filtres) en 360, 390 et 430 px', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Barre compacte : téléphone seulement');
  await page.goto('/recherche?categorie=traiteurs&ville=Paris');
  const header = page.getByTestId('compact-search-header');
  const pill = header.getByRole('button', { name: 'Recherche en cours, Traiteurs · Paris' });
  await expect(pill).toBeVisible();

  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 800 });
    const box = (await pill.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(64);
    const back = (await header
      .getByRole('button', { name: 'Quitter la recherche' })
      .boundingBox())!;
    expect(back.width).toBeGreaterThanOrEqual(44);
    const filters = (await header.getByRole('button', { name: /^Filtres/ }).boundingBox())!;
    expect(filters.width).toBeGreaterThanOrEqual(48);
    expect(filters.x + filters.width).toBeLessThanOrEqual(width);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  }

  await pill.click();
  await expect(page.getByRole('dialog', { name: 'Votre recherche' })).toBeVisible();
  await page.getByRole('button', { name: 'Fermer la recherche' }).click();

  await header.getByRole('button', { name: 'Quitter la recherche' }).click();
  await expect(page).toHaveURL('/');
});
