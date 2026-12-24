import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

/** Les noms des prestataires affichés dans les résultats. */
async function resultNames() {
  const results = await screen.findByRole('region', { name: 'Résultats' });
  await within(results).findAllByRole('heading', { level: 3 });
  return within(results)
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);
}

/** La recherche du haut (la pilule de l'accueil, tablette et ordinateur). */
function topSearch() {
  return screen.getByRole('search', { name: 'Rechercher un prestataire' });
}

/**
 * jsdom ne joue pas les animations : le panneau du bas (vaul) attendrait sans fin la fin de son
 * animation de sortie. On l'annonce comme le navigateur (même nom d'animation que celle en cours).
 */
function endCloseAnimation(element: HTMLElement) {
  const event = new Event('animationend', { bubbles: true });
  Object.assign(event, { animationName: getComputedStyle(element).animationName });
  act(() => {
    element.dispatchEvent(event);
  });
}

/** Ouvre une section repliable de la colonne de filtres (« Budget », « Note et confiance »…). */
async function openSection(title: string) {
  const button = await screen.findByRole('button', { name: new RegExp(`^${title}`) });
  if (button.getAttribute('aria-expanded') !== 'true') await userEvent.click(button);
  return button;
}

describe('Recherche (P2)', () => {
  it('affiche les prestataires publiés et leur nombre', async () => {
    renderRoute('/recherche');

    expect(await screen.findByText('33 prestataires')).toBeInTheDocument();
    expect(await resultNames()).toHaveLength(12); // première page
  });

  it('cocher « Sénégal » filtre les résultats et l’écrit dans l’adresse', async () => {
    const { router } = renderRoute('/recherche');
    await screen.findByText('33 prestataires');

    await openSection('Origine culturelle');
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Sénégal' }));

    expect(await screen.findByText('6 prestataires')).toBeInTheDocument();
    expect(await resultNames()).toContain('Saveurs de Dakar');
    expect(router.state.location.search).toBe('?origines=senegal');
  });

  it('lit les filtres depuis l’adresse (lien partagé)', async () => {
    renderRoute('/recherche?categorie=dj&tri=prix-croissant');

    expect(await screen.findByText('2 prestataires')).toBeInTheDocument();
    expect(await resultNames()).toEqual(['Afro Beats by Kofi', 'DJ Makossa Vibes']);
    expect(screen.getByLabelText('Trier par')).toHaveValue('price_asc');
  });

  it('applique la ville choisie dans la recherche du haut', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche');
    await screen.findByText('33 prestataires');
    const pill = topSearch();

    await user.click(within(pill).getByLabelText('Où ?'));
    await user.type(within(pill).getByLabelText('Où ?'), 'Cré');
    await user.click(within(pill).getByRole('option', { name: /Créteil/ }));
    await user.click(within(pill).getByRole('button', { name: 'Rechercher' }));

    expect(await screen.findByText('1 prestataire')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?ville=Cr%C3%A9teil');
  });

  it('affiche un message et un bouton quand rien ne correspond', async () => {
    renderRoute('/recherche?q=introuvable');

    expect(
      await screen.findByRole('heading', { name: 'Aucun prestataire ne correspond' }),
    ).toBeInTheDocument();
    await userEvent.click(
      within(screen.getByRole('region', { name: 'Résultats' })).getByRole('button', {
        name: 'Effacer les filtres',
      }),
    );
    expect(await screen.findByText('33 prestataires')).toBeInTheDocument();
  });

  it('affiche un message clair si l’API échoue', async () => {
    server.use(http.get('*/api/providers', () => new HttpResponse(null, { status: 500 })));
    renderRoute('/recherche');

    expect(await screen.findByRole('alert')).toHaveTextContent('La recherche n’a pas pu aboutir');
  });

  it('passe à la page suivante', async () => {
    const { router } = renderRoute('/recherche?page=2');
    await screen.findByText('Page 2 sur 3');
    const firstPage = await resultNames();

    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }));

    await waitFor(() => expect(router.state.location.search).toBe('?page=3'));
    expect(await screen.findByText('Page 3 sur 3')).toBeInTheDocument();
    await waitFor(async () => expect((await resultNames())[0]).not.toBe(firstPage[0]));
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeDisabled();
  });

  it('changer un filtre revient à la première page', async () => {
    const { router } = renderRoute('/recherche?page=2');
    await screen.findByText('Page 2 sur 3');

    await openSection('Note et confiance');
    await userEvent.click(
      await screen.findByRole('checkbox', { name: 'Pros vérifiés uniquement' }),
    );

    await waitFor(() => expect(router.state.location.search).toBe('?verifie=1'));
  });
});

describe('Recherche (P2) : présentation des résultats', () => {
  it('la recherche du haut est celle de l’accueil et garde les autres filtres', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?origines=senegal&tri=note');
    await screen.findByText('6 prestataires');
    const pill = topSearch();

    await user.click(within(pill).getByLabelText('Quoi ?'));
    await user.type(within(pill).getByLabelText('Quoi ?'), 'trait');
    await user.click(await within(pill).findByRole('option', { name: /^Traiteurs/ }));
    await user.click(within(pill).getByRole('option', { name: /Paris/ }));
    await user.click(within(pill).getByRole('button', { name: 'Rechercher' }));

    await waitFor(() =>
      expect(router.state.location.search).toBe(
        '?categorie=traiteurs&origines=senegal&ville=Paris&tri=note',
      ),
    );
    expect(router.state.location.pathname).toBe('/recherche');
  });

  it('reprend la prestation, le mot-clé et la ville de l’adresse', async () => {
    renderRoute('/recherche?categorie=dj&ville=Paris');
    const pill = await screen.findByRole('search', { name: 'Rechercher un prestataire' });
    await waitFor(() => expect(within(pill).getByLabelText('Quoi ?')).toHaveValue('DJ'));
    expect(within(pill).getByLabelText('Où ?')).toHaveValue('Paris');
  });

  it('reprend un mot-clé libre dans « Quoi ? »', async () => {
    renderRoute('/recherche?q=Dakar');
    await waitFor(() => expect(within(topSearch()).getByLabelText('Quoi ?')).toHaveValue('Dakar'));
  });

  it('une carte montre la note, la ville, une phrase et les spécialités, sans prix', async () => {
    renderRoute('/recherche?q=Dakar');
    const results = await screen.findByRole('region', { name: 'Résultats' });
    const card = (await within(results).findByRole('link', { name: 'Saveurs de Dakar' })).closest(
      'article',
    )!;

    expect(within(card).getByRole('img', { name: /^Note : / })).toBeInTheDocument();
    expect(within(card).getByText('Paris')).toBeInTheDocument();
    expect(within(card).getByText(/Traiteur sénégalais depuis 2015/)).toBeInTheDocument();
    expect(within(card).getByRole('list', { name: 'Spécialités' })).toHaveTextContent('Sénégal');
    expect(card).not.toHaveTextContent(/€|Sur devis/);
    expect(within(card).queryByRole('link', { name: /Voir le profil/ })).not.toBeInTheDocument();
    // Toute la carte mène au profil : un seul lien.
    expect(within(card).getByRole('link')).toHaveAttribute(
      'href',
      '/prestataires/saveurs-de-dakar',
    );
  });

  it('le cœur ajoute un favori sans ouvrir le profil, et le garde au rechargement', async () => {
    const { router } = renderRoute('/recherche?q=Dakar');
    const heart = await screen.findByRole('button', { name: 'Favori : Saveurs de Dakar' });
    expect(heart).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(heart);

    expect(heart).toHaveAttribute('aria-pressed', 'true');
    expect(router.state.location.pathname).toBe('/recherche');
    expect(localStorage.getItem('afro-marketplace:favorites')).toContain('prov-saveurs-de-dakar');

    await userEvent.click(heart);
    expect(heart).toHaveAttribute('aria-pressed', 'false');
  });

  it('passe en liste puis en grille sans toucher à la recherche', async () => {
    const { router } = renderRoute('/recherche?origines=senegal&page=1');
    await screen.findByText('6 prestataires');
    const grid = screen.getByRole('button', { name: 'Grille' });
    const list = screen.getByRole('button', { name: 'Liste' });
    expect(grid).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(list);

    expect(list).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('region', { name: 'Résultats' }).querySelector('ul[data-view]'),
    ).toHaveAttribute('data-view', 'list');
    expect(router.state.location.search).toBe('?origines=senegal&page=1');
    expect(await resultNames()).toHaveLength(6);
    // Le choix est retenu pour la prochaine visite.
    expect(localStorage.getItem('afro-marketplace:results-view')).toContain('"list"');

    await userEvent.click(grid);
    expect(grid).toHaveAttribute('aria-pressed', 'true');
  });

  it('va directement à une page avec son numéro', async () => {
    const { router } = renderRoute('/recherche');
    await screen.findByText('Page 1 sur 3');
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Précédent' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }));

    await waitFor(() => expect(router.state.location.search).toBe('?page=3'));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute(
        'aria-current',
        'page',
      ),
    );
  });

  it('note minimale : une ligne de 5 étoiles, recliquer revient à toutes les notes', async () => {
    const { router } = renderRoute('/recherche');
    await screen.findByText('33 prestataires');
    await openSection('Note et confiance');

    const four = screen.getByRole('button', { name: '4 étoiles et plus' });
    await userEvent.click(four);

    await waitFor(() => expect(router.state.location.search).toBe('?note=4'));
    expect(four).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(screen.getByRole('group', { name: 'Note et confiance' })).getByText(
        '4 étoiles et plus',
        { selector: 'span' },
      ),
    ).toBeInTheDocument();

    await userEvent.click(four);
    await waitFor(() => expect(router.state.location.search).toBe(''));
    expect(four).toHaveAttribute('aria-pressed', 'false');
  });

  it('les sections se replient ; celles qui ont un filtre actif sont ouvertes', async () => {
    renderRoute('/recherche?note=4');
    await screen.findByText(/^\d+ prestataires?$/);

    const budget = screen.getByRole('button', { name: 'Budget' });
    expect(budget).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('slider', { name: 'Budget minimum' })).not.toBeInTheDocument();
    await userEvent.click(budget);
    expect(budget).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('slider', { name: 'Budget minimum' })).toBeInTheDocument();

    // La note est un filtre actif : sa section est ouverte d'office.
    expect(
      screen.getByRole('button', { name: /^Note et confiance\s*\(filtre actif\)$/ }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('budget : curseur à deux poignées, appliqué quand on lâche la poignée', async () => {
    const { router } = renderRoute('/recherche');
    await screen.findByText('33 prestataires');
    await openSection('Budget');

    const min = screen.getByRole('slider', { name: 'Budget minimum' });
    const max = screen.getByRole('slider', { name: 'Budget maximum' });
    expect(max).toHaveAttribute('aria-valuetext', expect.stringMatching(/^5\s000\s€ et \+$/));
    // L'histogramme des prix : 20 barres.
    expect(screen.getByTestId('price-histogram').children).toHaveLength(20);

    fireEvent.change(min, { target: { value: '50000' } });
    expect(screen.getByTestId('budget-min')).toHaveTextContent(/^500\s€$/);
    // Rien n'est appliqué tant qu'on fait glisser…
    expect(router.state.location.search).toBe('');
    fireEvent.keyUp(min);
    // Au clavier, la recherche part un court instant après la dernière touche.
    await waitFor(() => expect(router.state.location.search).toBe('?budget-min=500'));
    // La page s'est remise à jour (puce « Dès 500 € ») avant de bouger l'autre poignée.
    await screen.findByRole('button', { name: /^Retirer le filtre : Dès 500/ });

    fireEvent.change(max, { target: { value: '200000' } });
    fireEvent.pointerUp(max);
    await waitFor(() => expect(router.state.location.search).toBe('?budget-min=500&budget=2000'));
    // La poignée du minimum ne dépasse jamais celle du maximum.
    fireEvent.change(min, { target: { value: '400000' } });
    expect(min).toHaveValue('195000');
  });

  it('filtres rapides au-dessus des résultats : Profil vérifié et 4,5 et plus', async () => {
    const { router } = renderRoute('/recherche');
    await screen.findByText('33 prestataires');
    const quick = screen.getByRole('group', { name: 'Filtres rapides' });

    await userEvent.click(within(quick).getByRole('button', { name: 'Profil vérifié' }));
    await waitFor(() => expect(router.state.location.search).toBe('?verifie=1'));
    expect(within(quick).getByRole('button', { name: 'Profil vérifié' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await userEvent.click(within(quick).getByRole('button', { name: '4,5 et plus' }));
    await waitFor(() => expect(router.state.location.search).toBe('?note=4.5&verifie=1'));

    await userEvent.click(within(quick).getByRole('button', { name: 'Profil vérifié' }));
    await waitFor(() => expect(router.state.location.search).toBe('?note=4.5'));
  });

  it('filtres actifs : la croix en retire un, « Tout effacer » les retire tous', async () => {
    const { router } = renderRoute('/recherche?ville=Paris&budget-min=500&note=4');
    await screen.findByText(/^\d+ prestataires?$/);

    await userEvent.click(await screen.findByRole('button', { name: 'Retirer le filtre : Paris' }));
    await waitFor(() => expect(router.state.location.search).toBe('?budget-min=500&note=4'));

    await userEvent.click(screen.getByRole('button', { name: /^Retirer le filtre : Dès 500/ }));
    await waitFor(() => expect(router.state.location.search).toBe('?note=4'));

    await userEvent.click(screen.getByRole('button', { name: 'Tout effacer' }));
    await waitFor(() => expect(router.state.location.search).toBe(''));
    expect(screen.queryByRole('button', { name: /^Retirer le filtre/ })).not.toBeInTheDocument();
  });

  it('« Réinitialiser » efface tous les filtres', async () => {
    const { router } = renderRoute('/recherche?origines=senegal&ville=Paris&note=4');
    await screen.findByText(/^\d+ prestataires?$/);

    await userEvent.click(screen.getByRole('button', { name: 'Réinitialiser' }));

    await waitFor(() => expect(router.state.location.search).toBe(''));
    await waitFor(() => expect(within(topSearch()).getByLabelText('Où ?')).toHaveValue(''));
  });

  it('« Voir plus » déplie toutes les origines', async () => {
    renderRoute('/recherche');
    await openSection('Origine culturelle');
    const more = await screen.findByRole('button', { name: /^Voir plus/ });
    expect(screen.queryByRole('checkbox', { name: 'Haïti' })).not.toBeInTheDocument();

    await userEvent.click(more);

    expect(screen.getByRole('checkbox', { name: 'Haïti' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Voir moins/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});

describe('Filtres enrichis : plusieurs sous-catégories et langues', () => {
  it('Type de prestation : depuis « Traiteurs », ajouter « Pâtisserie » élargit la recherche', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?categorie=traiteurs');
    expect(await screen.findByText('5 prestataires')).toBeInTheDocument();

    await openSection('Type de prestation');
    const group = screen.getByRole('group', { name: 'Type de prestation' });
    expect(within(group).getByRole('button', { name: 'Traiteurs' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(within(group).getByRole('button', { name: 'Gâteaux & pâtisserie' }));

    expect(await screen.findByText('7 prestataires')).toBeInTheDocument();
    expect(await resultNames()).toContain('Douceurs Créoles');
    expect(router.state.location.search).toBe(
      '?categorie=traiteur-boissons&sous-categories=traiteurs%2Cpatisserie',
    );
    // Une puce par prestation dans les filtres actifs ; sa croix ne retire qu'elle.
    await user.click(
      screen.getByRole('button', { name: 'Retirer le filtre : Gâteaux & pâtisserie' }),
    );
    await waitFor(() =>
      expect(router.state.location.search).toBe(
        '?categorie=traiteur-boissons&sous-categories=traiteurs',
      ),
    );
    expect(await screen.findByText('5 prestataires')).toBeInTheDocument();
  });

  it('changer de prestation dans la recherche du haut retire les sous-catégories cochées', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute(
      '/recherche?categorie=traiteur-boissons&sous-categories=traiteurs,patisserie',
    );
    await resultNames();

    await user.click(
      screen.getByRole('button', { name: 'Retirer le filtre : Traiteur & boissons' }),
    );

    await waitFor(() => expect(router.state.location.search).toBe(''));
    expect(await screen.findByText('33 prestataires')).toBeInTheDocument();
  });

  it('pas de section Type de prestation sans catégorie', async () => {
    renderRoute('/recherche');
    await screen.findByText('33 prestataires');
    expect(screen.queryByRole('button', { name: /^Type de prestation/ })).not.toBeInTheDocument();
  });

  it('Langues parlées : cocher Wolof puis Lingala (« ou »), sans le français', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche');
    await screen.findByText('33 prestataires');

    await openSection('Langues parlées');
    expect(screen.queryByRole('checkbox', { name: 'Français' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Wolof' }));
    expect(await screen.findByText('3 prestataires')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Lingala' }));
    expect(await screen.findByText('7 prestataires')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?langues=wolof%2Clingala');
    expect(screen.getByRole('button', { name: 'Retirer le filtre : Parle wolof' })).toBeVisible();
  });

  it('Langues parlées : « Voir plus » déplie toute la liste', async () => {
    const user = userEvent.setup();
    renderRoute('/recherche');
    await openSection('Langues parlées');
    expect(screen.queryByRole('checkbox', { name: 'Yoruba' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Voir plus (7)' }));

    expect(screen.getByRole('checkbox', { name: 'Yoruba' })).toBeInTheDocument();
  });

  it('page d’un groupe : on peut cocher ses sous-catégories, la catégorie reste imposée', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/categories/traiteur-boissons');
    await resultNames();

    await openSection('Type de prestation');
    await user.click(
      within(screen.getByRole('group', { name: 'Type de prestation' })).getByRole('button', {
        name: 'Gâteaux & pâtisserie',
      }),
    );

    await waitFor(() => expect(router.state.location.search).toBe('?sous-categories=patisserie'));
    expect(router.state.location.pathname).toBe('/categories/traiteur-boissons');
    expect(await resultNames()).toEqual(['Douceurs Créoles', 'Fatou Gâteaux']);
  });

  it('page d’une sous-catégorie : pas de section Type de prestation', async () => {
    renderRoute('/categories/traiteurs');
    await resultNames();
    expect(screen.queryByRole('button', { name: /^Type de prestation/ })).not.toBeInTheDocument();
  });
});

describe('Filtres enrichis : zone de déplacement', () => {
  it('cocher « Se déplace jusqu’à Paris » ajoute les traiteurs d’ailleurs qui y viennent', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?categorie=traiteurs&ville=Paris');
    expect(await screen.findByText('1 prestataire')).toBeInTheDocument();

    await openSection('Zone de déplacement');
    await user.click(screen.getByRole('checkbox', { name: 'Se déplace jusqu’à Paris' }));

    expect(await screen.findByText('5 prestataires')).toBeInTheDocument();
    expect(await resultNames()).toContain('Chez Tantie Adjoua'); // Bobigny
    expect(router.state.location.search).toBe(
      '?categorie=traiteurs&ville=Paris&deplacement=48.8534%2C2.3488',
    );
    expect(screen.getByRole('checkbox', { name: 'Se déplace jusqu’à Paris' })).toBeChecked();
    // Filtre actif : sa croix ne retire que la zone.
    await user.click(
      screen.getByRole('button', { name: 'Retirer le filtre : Se déplace jusqu’à Paris' }),
    );
    expect(await screen.findByText('1 prestataire')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?categorie=traiteurs&ville=Paris');
  });

  it('filtre rapide « Se déplace jusqu’à Paris », seulement avec une ville', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?categorie=traiteurs');
    await resultNames();
    const quick = screen.getByRole('group', { name: 'Filtres rapides' });
    expect(within(quick).queryByRole('button', { name: /Se déplace/ })).not.toBeInTheDocument();

    await router.navigate('/recherche?categorie=traiteurs&ville=Paris');
    await user.click(
      await within(quick).findByRole('button', { name: 'Se déplace jusqu’à Paris' }),
    );

    expect(await screen.findByText('5 prestataires')).toBeInTheDocument();
    expect(within(quick).getByRole('button', { name: 'Se déplace jusqu’à Paris' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('retirer la ville retire aussi la zone de déplacement', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?ville=Paris&deplacement=48.8534,2.3488');
    await resultNames();

    await user.click(screen.getByRole('button', { name: 'Retirer le filtre : Paris' }));

    await waitFor(() => expect(router.state.location.search).toBe(''));
  });

  it('ville introuvable : un message, la case reste décochée', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?ville=Atlantide');
    await screen.findAllByText(/Aucun prestataire|0 prestataire/);

    await openSection('Zone de déplacement');
    await user.click(screen.getByRole('checkbox', { name: 'Se déplace jusqu’à Atlantide' }));

    expect(
      (await screen.findAllByRole('alert')).some((a) =>
        /Ville introuvable/.test(a.textContent ?? ''),
      ),
    ).toBe(true);
    expect(
      screen.getByRole('checkbox', { name: 'Se déplace jusqu’à Atlantide' }),
    ).not.toBeChecked();
    expect(router.state.location.search).toBe('?ville=Atlantide');
  });

  it('pas de section Zone de déplacement sans ville', async () => {
    renderRoute('/recherche');
    await screen.findByText('33 prestataires');
    expect(screen.queryByRole('button', { name: /^Zone de déplacement/ })).not.toBeInTheDocument();
  });
});

describe('Filtres enrichis : type d’événement', () => {
  it('cocher « Funérailles » ne garde que les traiteurs qui en font', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?categorie=traiteurs');
    expect(await screen.findByText('5 prestataires')).toBeInTheDocument();

    await openSection('Type d’événement');
    const group = screen.getByRole('group', { name: 'Type d’événement' });
    expect(within(group).queryByRole('button', { name: 'Autre' })).not.toBeInTheDocument();
    await user.click(within(group).getByRole('button', { name: 'Funérailles' }));

    expect(await screen.findByText('2 prestataires')).toBeInTheDocument();
    expect(await resultNames()).toEqual(
      expect.arrayContaining(['Saveurs de Dakar', 'Chez Tantie Adjoua']),
    );
    expect(router.state.location.search).toBe('?categorie=traiteurs&types-evenement=funerailles');
    await user.click(screen.getByRole('button', { name: 'Retirer le filtre : Funérailles' }));
    expect(await screen.findByText('5 prestataires')).toBeInTheDocument();
  });

  it('filtre rapide « Mariage »', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche');
    await screen.findByText('33 prestataires');

    await user.click(
      within(screen.getByRole('group', { name: 'Filtres rapides' })).getByRole('button', {
        name: 'Mariage',
      }),
    );

    expect(await screen.findByText('28 prestataires')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?types-evenement=mariage');
  });
});

describe('Page catégorie (P4)', () => {
  it('affiche le titre, les sous-catégories et les prestataires de la catégorie', async () => {
    renderRoute('/categories/musique-animation');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Musique & animation afro en Île-de-France',
      }),
    ).toBeInTheDocument();
    const subCategories = screen.getByRole('list', { name: 'Sous-catégories' });
    expect(within(subCategories).getByRole('link', { name: 'DJ' })).toHaveAttribute(
      'href',
      '/categories/dj',
    );
    const names = await resultNames();
    expect(names).toContain('DJ Makossa Vibes');
    expect(names).not.toContain('Saveurs de Dakar');
    // La catégorie est imposée : pas de liste « Catégorie » dans les filtres.
    expect(screen.queryByLabelText('Catégorie')).not.toBeInTheDocument();
  });

  it('« Rechercher » avec la même prestation reste sur la page catégorie', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/categories/traiteurs');
    await resultNames();
    const pill = topSearch();
    await waitFor(() => expect(within(pill).getByLabelText('Quoi ?')).toHaveValue('Traiteurs'));

    await user.click(within(pill).getByLabelText('Où ?'));
    await user.click(within(pill).getByRole('option', { name: /Paris/ }));
    await user.click(within(pill).getByRole('button', { name: 'Rechercher' }));

    await waitFor(() => expect(router.state.location.search).toBe('?ville=Paris'));
    expect(router.state.location.pathname).toBe('/categories/traiteurs');
  });

  it('« Rechercher » avec une autre prestation mène à la recherche générale', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/categories/traiteurs?origines=senegal');
    await resultNames();
    const pill = topSearch();

    await user.click(within(pill).getByLabelText('Quoi ?'));
    await user.clear(within(pill).getByLabelText('Quoi ?'));
    await user.type(within(pill).getByLabelText('Quoi ?'), 'DJ');
    await user.click(await within(pill).findByRole('option', { name: /^DJ/ }));
    await user.click(within(pill).getByRole('button', { name: 'Rechercher' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/recherche'));
    expect(router.state.location.search).toBe('?categorie=dj&origines=senegal');
  });

  it('donne un titre à l’onglet pour Google', async () => {
    renderRoute('/categories/traiteurs');

    await screen.findByRole('heading', { level: 1, name: 'Traiteurs afro en Île-de-France' });
    await waitFor(() => expect(document.title).toBe('Traiteurs afro en Île-de-France · Wenzee'));
  });

  it('affiche une 404 pour une catégorie inconnue', async () => {
    renderRoute('/categories/nimporte-quoi');

    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument();
  });
});

describe('Barre compacte du téléphone (façon Airbnb, comme l’app)', () => {
  it('sans critère : « Rechercher » et une invitation', async () => {
    renderRoute('/recherche');
    await screen.findByText('33 prestataires');

    const header = screen.getByTestId('compact-search-header');
    expect(
      within(header).getByRole('button', { name: 'Rechercher, Une inspiration, un prestataire…' }),
    ).toBeInTheDocument();
  });

  it('résume les critères renseignés seulement, dans l’ordre quoi · où · quand', async () => {
    renderRoute('/recherche?categorie=traiteurs&ville=Paris&date=2099-11-29');
    const header = screen.getByTestId('compact-search-header');

    expect(
      await within(header).findByRole('button', {
        name: 'Recherche en cours, Traiteurs · Paris · 29 nov.',
      }),
    ).toBeInTheDocument();
    expect(within(header).getByText('Recherche en cours')).toBeInTheDocument();
    expect(within(header).getByText('Traiteurs · Paris · 29 nov.')).toBeInTheDocument();
  });

  it('le résumé ouvre la recherche plein écran ; Filtres, le panneau des filtres', async () => {
    const user = userEvent.setup();
    renderRoute('/recherche?ville=Paris&note=4.5');
    await resultNames();
    const header = screen.getByTestId('compact-search-header');

    await user.click(within(header).getByRole('button', { name: /^Recherche en cours, Paris/ }));
    const search = await screen.findByRole('dialog', { name: 'Votre recherche' });
    await user.click(within(search).getByRole('button', { name: 'Fermer la recherche' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    const filters = within(header).getByRole('button', { name: 'Filtres, 2 actifs' });
    expect(filters).toHaveTextContent('2'); // la ville et la note
    await user.click(filters);
    expect(await screen.findByRole('dialog', { name: 'Filtres' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    // Le focus revient sur le bouton qui a ouvert le panneau.
    await waitFor(() => expect(filters).toHaveFocus());
  });

  it('Filtres ouvre le panneau du bas : un brouillon, appliqué seulement par « Afficher »', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?note=4');
    await resultNames();
    const header = screen.getByTestId('compact-search-header');
    const openSheet = async () => {
      await user.click(within(header).getByRole('button', { name: /^Filtres/ }));
      return screen.findByRole('dialog', { name: 'Filtres' });
    };

    let sheet = await openSheet();
    // La section Note a un filtre actif : ouverte d'office, sa valeur résumée dans l'en-tête.
    const note = within(sheet).getByRole('button', { name: /^Note, 4 étoiles et plus/ });
    expect(note).toHaveAttribute('aria-expanded', 'true');
    expect(within(sheet).getByRole('button', { name: /^Budget, Tous les prix/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    // Changer la note ne touche pas à l'adresse…
    await user.click(within(sheet).getByRole('button', { name: '5 étoiles' }));
    expect(within(sheet).getByRole('button', { name: /^Note, 5 étoiles/ })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?note=4');
    // …et fermer avec la croix ne l'applique pas.
    await user.click(within(sheet).getByRole('button', { name: 'Fermer les filtres' }));
    // jsdom ne joue pas l'animation de sortie : on annonce sa fin, comme le ferait le navigateur.
    await waitFor(() => expect(sheet).toHaveAttribute('data-state', 'closed'));
    endCloseAnimation(sheet);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(router.state.location.search).toBe('?note=4');

    // Rouvrir : le brouillon repart des filtres en cours.
    sheet = await openSheet();
    expect(within(sheet).getByRole('button', { name: '4 étoiles et plus' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // « Effacer » vide le brouillon seulement.
    await user.click(within(sheet).getByRole('button', { name: 'Effacer' }));
    expect(
      within(sheet).getByRole('button', { name: /^Note, Toutes les notes/ }),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe('?note=4');

    // Tri, puis « Afficher N prestataires » applique le brouillon.
    await user.click(within(sheet).getByRole('button', { name: /^Trier par/ }));
    await user.click(within(sheet).getByRole('radio', { name: 'Mieux notés' }));
    await user.click(
      await within(sheet).findByRole('button', { name: 'Afficher 33 prestataires' }),
    );
    await waitFor(() => expect(router.state.location.search).toBe('?tri=note'));
    await waitFor(() => expect(sheet).toHaveAttribute('data-state', 'closed'));
    expect(await screen.findByText('33 prestataires')).toBeInTheDocument();
  });

  it('panneau du bas : Prestations (après une catégorie) et Langues, appliquées par « Afficher »', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche');
    await resultNames();
    const header = screen.getByTestId('compact-search-header');
    await user.click(within(header).getByRole('button', { name: /^Filtres/ }));
    const sheet = await screen.findByRole('dialog', { name: 'Filtres' });

    // Pas de catégorie : pas de section Prestations.
    expect(within(sheet).queryByRole('button', { name: /^Prestations/ })).not.toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: /^Catégorie/ }));
    await user.click(within(sheet).getByRole('button', { name: 'Traiteur & boissons' }));
    await user.click(within(sheet).getByRole('button', { name: /^Prestations, Toutes/ }));
    await user.click(within(sheet).getByRole('button', { name: 'Traiteurs' }));
    await user.click(within(sheet).getByRole('button', { name: 'Gâteaux & pâtisserie' }));
    expect(
      within(sheet).getByRole('button', { name: /^Prestations, Traiteurs, Gâteaux & pâtisserie/ }),
    ).toBeInTheDocument();

    await user.click(within(sheet).getByRole('button', { name: /^Langues, Toutes/ }));
    await user.click(within(sheet).getByRole('button', { name: 'Wolof' }));
    expect(router.state.location.search).toBe('');

    await user.click(await within(sheet).findByRole('button', { name: 'Afficher 1 prestataire' }));
    await waitFor(() =>
      expect(router.state.location.search).toBe(
        '?categorie=traiteur-boissons&sous-categories=traiteurs%2Cpatisserie&langues=wolof',
      ),
    );
    await waitFor(() => expect(sheet).toHaveAttribute('data-state', 'closed'));
    expect(await screen.findByText('1 prestataire')).toBeInTheDocument();
  });

  it('panneau du bas : Lieu, « Se déplace jusqu’à Paris », appliqué par « Afficher »', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?categorie=traiteurs');
    await resultNames();
    await user.click(
      within(screen.getByTestId('compact-search-header')).getByRole('button', { name: /^Filtres/ }),
    );
    const sheet = await screen.findByRole('dialog', { name: 'Filtres' });

    await user.click(within(sheet).getByRole('button', { name: /^Lieu, Partout/ }));
    expect(within(sheet).queryByRole('checkbox', { name: /Se déplace/ })).not.toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: 'Paris' }));
    await user.click(within(sheet).getByRole('checkbox', { name: 'Se déplace jusqu’à Paris' }));
    expect(
      await within(sheet).findByRole('button', { name: /^Lieu, Paris \+ déplacements/ }),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe('?categorie=traiteurs');

    await user.click(await within(sheet).findByRole('button', { name: 'Afficher 5 prestataires' }));
    await waitFor(() =>
      expect(router.state.location.search).toBe(
        '?categorie=traiteurs&ville=Paris&deplacement=48.8534%2C2.3488',
      ),
    );
  });

  it('panneau du bas : Événement, appliqué par « Afficher »', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?categorie=traiteurs');
    await resultNames();
    await user.click(
      within(screen.getByTestId('compact-search-header')).getByRole('button', { name: /^Filtres/ }),
    );
    const sheet = await screen.findByRole('dialog', { name: 'Filtres' });

    await user.click(within(sheet).getByRole('button', { name: /^Événement, Tous/ }));
    await user.click(within(sheet).getByRole('button', { name: 'Funérailles' }));
    expect(
      within(sheet).getByRole('button', { name: /^Événement, Funérailles/ }),
    ).toBeInTheDocument();
    await user.click(await within(sheet).findByRole('button', { name: 'Afficher 2 prestataires' }));
    await waitFor(() =>
      expect(router.state.location.search).toBe('?categorie=traiteurs&types-evenement=funerailles'),
    );
  });

  it('la flèche quitte la recherche et revient à l’accueil', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/recherche?ville=Paris');
    await resultNames();

    await user.click(
      within(screen.getByTestId('compact-search-header')).getByRole('button', {
        name: 'Quitter la recherche',
      }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });
});
