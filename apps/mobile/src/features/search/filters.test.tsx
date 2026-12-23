import type { ProviderSearchFilters } from '@afro/common';
import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { demoApi, mockGeoApi, testProviders } from '@/test/demoApi';
import { ClientTabsLayout } from '../navigation/ClientTabsLayout';
import { useTabBarStore } from '../navigation/tabBarStore';
import { draftChanges, draftFrom, weekendDates } from './filterDraft';
import { SearchScreen } from './SearchScreen';

const Empty = () => null;
const routes = {
  '(tabs)/_layout': ClientTabsLayout,
  '(tabs)/index': SearchScreen,
  '(tabs)/favoris': Empty,
  '(tabs)/evenements': Empty,
  '(tabs)/messages': Empty,
  '(tabs)/compte': Empty,
};

/** Ouvre la Recherche ; `expected` : des recherches faites AVANT l'affichage (faux minuteurs). */
async function open(initialUrl: string, expected: ProviderSearchFilters[] = []) {
  const { db, api } = demoApi();
  const totals = await Promise.all(expected.map(async (f) => (await api.searchProviders(f)).total));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(api) });
  return { db, totals };
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const filtersButton = () => screen.queryByRole('button', { name: /^Filtres/ });
const plural = (count: number) => `${count} prestataire${count > 1 ? 's' : ''}`;

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Bouton Filtres : seulement pendant une recherche', () => {
  it('absent en découverte, présent dès qu’une recherche est lancée, absent au retour', async () => {
    await open('/');
    expect(screen.getByTestId('search-state-home')).toBeOnTheScreen();
    // La pilule est là, sans bouton Filtres.
    expect(screen.getByRole('search', { name: /^Que cherches-tu \?/ })).toBeOnTheScreen();
    expect(filtersButton()).toBeNull();

    // Lancer une recherche (une catégorie de l'accueil) : le bouton apparaît.
    await fireEvent.press(await screen.findByTestId('category-tile-beaute-soins'));
    expect(await screen.findByTestId('search-state-results')).toBeOnTheScreen();
    expect(filtersButton()).toBeOnTheScreen();

    // Modifier la recherche (une autre catégorie) : le bouton reste.
    await fireEvent.press(screen.getByRole('button', { name: 'Traiteur & boissons' }));
    expect(filtersButton()).toBeOnTheScreen();

    // Revenir en découverte : le bouton disparaît.
    await press('Effacer la recherche');
    expect(await screen.findByTestId('search-state-home')).toBeOnTheScreen();
    expect(filtersButton()).toBeNull();
  });

  it('ouvrir le champ de recherche ne suffit pas à montrer le bouton', async () => {
    await open('/');
    await fireEvent.press(screen.getByRole('search', { name: /^Que cherches-tu \?/ }));
    expect(screen.getByText('Ta recherche')).toBeOnTheScreen();
    expect(filtersButton()).toBeNull();
  });
});

describe('Panneau des filtres (bottom sheet)', () => {
  it('s’ouvre avec la liste des filtres et le nombre de résultats', async () => {
    const { totals } = await open('/?vue=resultats', [{}]);
    await press(/^Filtres/);
    expect(screen.getByRole('header', { name: 'Filtres' })).toBeOnTheScreen();
    for (const row of [
      'Catégorie, Toutes les catégories',
      'Lieu, Partout',
      'Date, Ajouter une date',
      'Budget, Toutes les tranches',
      'Note, Toutes les notes',
    ]) {
      expect(screen.getByRole('button', { name: row })).toBeOnTheScreen();
    }
    expect(screen.getByRole('switch', { name: 'Vérifiés uniquement' })).toBeOnTheScreen();
    expect(
      await screen.findByRole('button', { name: `Afficher ${plural(totals[0]!)}` }),
    ).toBeOnTheScreen();
  });

  it('choisit et retire une catégorie, une ville, une date et une note, puis les applique', async () => {
    const chosen = { category: 'beaute-soins', city: 'Paris', minRating: 4 };
    const { totals } = await open('/?vue=resultats', [chosen]);
    await press(/^Filtres/);

    // Catégorie : choisir, retirer, rechoisir.
    await press('Catégorie, Toutes les catégories');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Beauté & soins' }));
    expect(screen.getByRole('radio', { name: 'Beauté & soins', checked: true })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Beauté & soins' }));
    expect(screen.getByRole('radio', { name: 'Beauté & soins', checked: false })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Beauté & soins' }));
    // L'en-tête de la section montre tout de suite le choix.
    expect(screen.getByRole('button', { name: 'Catégorie, Beauté & soins' })).toBeOnTheScreen();

    // Lieu : les vraies villes des prestataires.
    await press('Lieu, Partout');
    await fireEvent.press(
      await screen.findByRole('button', { name: /^Paris, \d+ prestataires?$/ }),
    );

    // Date : le raccourci « Ce week-end », puis « Sans date ».
    await press('Date, Ajouter une date');
    await press('Ce week-end');
    expect(screen.getByRole('button', { name: 'Ce week-end', selected: true })).toBeOnTheScreen();
    await press('Sans date');
    expect(screen.getByRole('button', { name: 'Date, Ajouter une date' })).toBeOnTheScreen();

    // Note : 4 étoiles et plus.
    await press('Note, Toutes les notes');
    await fireEvent.press(screen.getByRole('radio', { name: '4 étoiles et plus' }));

    // Le bouton compte les prestataires qui correspondent, puis applique.
    await fireEvent.press(
      await screen.findByRole('button', { name: `Afficher ${plural(totals[0]!)}` }),
    );
    expect(screen).toHaveSearchParams({
      categorie: 'beaute-soins',
      ville: 'Paris',
      note: '4',
      vue: 'resultats',
    });
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
    // Les résultats correspondent aux filtres (ou « aucun prestataire » si la démo n'en a pas).
    if (totals[0]) expect(await screen.findByText(plural(totals[0]))).toBeOnTheScreen();
    else expect(await screen.findByText('Aucun prestataire pour l’instant')).toBeOnTheScreen();
  });

  it('« Réinitialiser » vide le brouillon sans toucher à la recherche en cours', async () => {
    await open('/?categorie=beaute-soins&note=4');
    await press(/^Filtres/);
    expect(
      await screen.findByRole('button', { name: 'Catégorie, Beauté & soins' }),
    ).toBeOnTheScreen();
    await press('Réinitialiser');
    expect(
      screen.getByRole('button', { name: 'Catégorie, Toutes les catégories' }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Note, Toutes les notes' })).toBeOnTheScreen();
    // Rien n'est appliqué tant qu'on ne valide pas.
    expect(screen).toHaveSearchParams({ categorie: 'beaute-soins', note: '4' });
  });

  it('fermer sans valider n’applique rien, et rouvrir repart des filtres en cours', async () => {
    await open('/?categorie=beaute-soins');
    await press(/^Filtres/);
    await press('Note, Toutes les notes');
    await fireEvent.press(screen.getByRole('radio', { name: '5 étoiles et plus' }));
    expect(screen.getByRole('button', { name: 'Note, 5 étoiles' })).toBeOnTheScreen();
    await press('Fermer les filtres');

    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
    expect(screen).toHaveSearchParams({ categorie: 'beaute-soins' });
    await press(/^Filtres/);
    expect(screen.getByRole('button', { name: 'Note, Toutes les notes' })).toBeOnTheScreen();
  });
});

describe('Panneau des filtres : sections repliables, étoiles, budget à deux poignées', () => {
  it('les sections sont repliées, sauf celles qui ont un filtre actif', async () => {
    await open('/?categorie=beaute-soins&note=4');
    await press(/^Filtres/);
    const rating = await screen.findByRole('button', { name: 'Note, 4 étoiles et plus' });
    expect(rating).toBeExpanded();
    expect(
      screen.getByRole('radio', { name: '4 étoiles et plus', checked: true }),
    ).toBeOnTheScreen();
    const budget = screen.getByRole('button', { name: 'Budget, Toutes les tranches' });
    expect(budget).toBeCollapsed();
    expect(screen.queryByRole('adjustable', { name: 'Budget minimum' })).toBeNull();

    // Toucher l'en-tête déplie la section, le retoucher la replie.
    await fireEvent.press(budget);
    expect(budget).toBeExpanded();
    expect(screen.getByRole('adjustable', { name: 'Budget minimum' })).toBeOnTheScreen();
    await fireEvent.press(budget);
    expect(screen.queryByRole('adjustable', { name: 'Budget minimum' })).toBeNull();
  });

  it('note : retoucher l’étoile choisie revient à toutes les notes', async () => {
    await open('/?vue=resultats');
    await press(/^Filtres/);
    await press('Note, Toutes les notes');
    await fireEvent.press(screen.getByRole('radio', { name: '3 étoiles et plus' }));
    expect(screen.getByRole('button', { name: 'Note, 3 étoiles et plus' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: '3 étoiles et plus' }));
    expect(screen.getByRole('button', { name: 'Note, Toutes les notes' })).toBeOnTheScreen();
  });

  it('budget : deux poignées (min et max), par pas de 50 €, appliquées à la recherche', async () => {
    await open('/?vue=resultats');
    await press(/^Filtres/);
    await press('Budget, Toutes les tranches');
    expect(
      screen.getByTestId('price-histogram', { includeHiddenElements: true }).children,
    ).toHaveLength(20);

    const min = screen.getByRole('adjustable', { name: 'Budget minimum' });
    const max = screen.getByRole('adjustable', { name: 'Budget maximum' });
    expect(min).toHaveAccessibilityValue({ text: /^0\s€$/ });
    expect(max).toHaveAccessibilityValue({ text: /^5\s000\s€ et \+$/ });

    const step = (slider: typeof min, actionName: 'increment' | 'decrement') =>
      fireEvent(slider, 'accessibilityAction', { nativeEvent: { actionName } });
    await step(min, 'increment');
    await step(min, 'increment');
    await step(max, 'decrement');
    expect(screen.getByRole('adjustable', { name: 'Budget minimum' })).toHaveAccessibilityValue({
      text: /^100\s€$/,
    });
    expect(screen.getByRole('button', { name: /^Budget, 100\s€ – 4\s950\s€$/ })).toBeOnTheScreen();

    await fireEvent.press(await screen.findByRole('button', { name: /^Afficher/ }));
    expect(screen).toHaveSearchParams({ 'budget-min': '100', budget: '4950', vue: 'resultats' });
    expect(screen.getByRole('button', { name: 'Filtres, 1 actif' })).toBeOnTheScreen();
  });
});

describe('Panneau des filtres : prestations, événement, langues, déplacements', () => {
  const apply = async (total: number) =>
    fireEvent.press(await screen.findByRole('button', { name: `Afficher ${plural(total)}` }));

  it('prestations : seulement après une catégorie, plusieurs à la fois, oubliées si on en change', async () => {
    const chosen = {
      category: 'traiteur-boissons',
      subcategories: ['traiteurs', 'patisserie'],
    };
    const { totals } = await open('/?vue=resultats', [chosen]);
    await press(/^Filtres/);
    await press('Catégorie, Toutes les catégories');
    await screen.findByRole('radio', { name: 'Beauté & soins' });
    expect(screen.queryByRole('button', { name: /^Prestations/ })).toBeNull();

    await fireEvent.press(screen.getByRole('radio', { name: 'Traiteur & boissons' }));
    await press('Prestations, Toutes les prestations');
    await press('Traiteurs');
    await press(/^(Gâteaux & )?[Pp]âtisserie$/);
    expect(screen.getByRole('button', { name: /^Prestations, .+, .+$/ })).toBeOnTheScreen();
    await apply(totals[0]!);
    expect(screen).toHaveSearchParams({
      categorie: 'traiteur-boissons',
      'sous-categories': 'traiteurs,patisserie',
      vue: 'resultats',
    });
    expect(screen.getByRole('button', { name: 'Filtres, 1 actif' })).toBeOnTheScreen();

    // Une autre catégorie, depuis la rangée du haut : les prestations cochées partent.
    await press('Beauté & soins');
    expect(screen).toHaveSearchParams({ categorie: 'beaute-soins', vue: 'resultats' });
  });

  it('événement et langues : à cocher, puis appliqués à la recherche', async () => {
    const chosen: ProviderSearchFilters = { eventTypes: ['wedding'], languages: ['wolof', 'en'] };
    const { totals } = await open('/?vue=resultats', [chosen]);
    await press(/^Filtres/);
    await press('Événement, Tous les événements');
    await press('Mariage');
    expect(screen.queryByRole('button', { name: 'Autre' })).toBeNull();
    await press('Langues, Toutes les langues');
    expect(screen.queryByRole('button', { name: 'Français' })).toBeNull();
    await press('Wolof');
    await press('Anglais');
    expect(screen.getByRole('button', { name: 'Événement, Mariage' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Langues, Wolof, Anglais' })).toBeOnTheScreen();
    await apply(totals[0]!);
    expect(screen).toHaveSearchParams({
      'types-evenement': 'mariage',
      langues: 'wolof,en',
      vue: 'resultats',
    });
    expect(screen.getByRole('button', { name: 'Filtres, 2 actifs' })).toBeOnTheScreen();
  });

  describe('déplacements', () => {
    const realFetch = globalThis.fetch;
    beforeEach(mockGeoApi);
    afterEach(() => {
      globalThis.fetch = realFetch;
    });

    it('« Se déplace jusqu’à Paris » ajoute les prestataires d’ailleurs ; changer de ville l’enlève', async () => {
      const travelTo = { lat: 48.8534, lng: 2.3488 };
      const { totals } = await open('/?ville=Paris', [{ city: 'Paris', travelTo }]);
      await press(/^Filtres/);
      const toggle = await screen.findByRole('switch', { name: 'Se déplace jusqu’à Paris' });
      await fireEvent(toggle, 'valueChange', true);
      expect(
        await screen.findByRole('button', { name: 'Lieu, Paris + déplacements' }),
      ).toBeOnTheScreen();
      await apply(totals[0]!);
      expect(screen).toHaveSearchParams({
        ville: 'Paris',
        deplacement: '48.8534,2.3488',
        vue: 'resultats',
      });

      await press(/^Filtres/);
      await fireEvent.changeText(screen.getByLabelText('Où ?'), 'Lyon');
      expect(screen.getByRole('button', { name: 'Lieu, Lyon' })).toBeOnTheScreen();
    });

    it('ville introuvable : un message, l’interrupteur reste éteint', async () => {
      await open('/?ville=Atlantide');
      await press(/^Filtres/);
      const name = 'Se déplace jusqu’à Atlantide';
      await fireEvent(await screen.findByRole('switch', { name }), 'valueChange', true);
      expect(
        await screen.findByText('Ville introuvable : impossible de calculer les déplacements.'),
      ).toBeOnTheScreen();
      expect(screen.getByRole('switch', { name })).not.toBeChecked();
    });
  });
});

describe('Brouillon des filtres', () => {
  it('copie seulement les filtres du panneau, et retire ceux qu’on a enlevés', () => {
    expect(draftFrom({ q: 'dj', category: 'beaute-soins', guests: 80, minRating: 4 })).toEqual({
      category: 'beaute-soins',
      minRating: 4,
    });
    expect(draftChanges({ city: 'Paris' })).toEqual({
      category: undefined,
      city: 'Paris',
      date: undefined,
      budgetMin: undefined,
      budgetMax: undefined,
      minRating: undefined,
      origins: undefined,
      subcategories: undefined,
      eventTypes: undefined,
      languages: undefined,
      travelTo: undefined,
      sort: undefined,
      verifiedOnly: undefined,
    });
  });

  it('« Ce week-end » est le samedi qui vient, « Week-end prochain » le suivant', () => {
    // Mercredi 2 décembre 2026 → samedi 5 et samedi 12.
    expect(weekendDates(new Date(2026, 11, 2))).toEqual({
      thisWeekend: '2026-12-05',
      nextWeekend: '2026-12-12',
    });
    // Un samedi : ce samedi-là.
    expect(weekendDates(new Date(2026, 11, 5)).thisWeekend).toBe('2026-12-05');
    // Un dimanche : le samedi d'après.
    expect(weekendDates(new Date(2026, 11, 6)).thisWeekend).toBe('2026-12-12');
  });
});
