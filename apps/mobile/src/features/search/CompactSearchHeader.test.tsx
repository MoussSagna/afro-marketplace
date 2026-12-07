import { useCategories, type ProviderSearchFilters } from '@afro/common';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { View } from 'react-native';
import { demoApi, testProviders } from '@/test/demoApi';
import { CompactSearchHeader } from './CompactSearchHeader';

/** La taille de l'écran lue par la barre : un iPhone de 390 px, sauf dans le test « petit écran ». */
let mockWindowWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWindowWidth, height: 844, scale: 3, fontScale: 1 }),
}));
afterEach(() => {
  mockWindowWidth = 390;
});

/** Témoin : apparaît une fois les catégories chargées (le nom de la catégorie du résumé en dépend). */
function CategoriesReady() {
  return useCategories().data ? <View testID="categories-ready" /> : null;
}

/** Affiche la barre compacte seule, avec de fausses actions pour vérifier les branchements. */
async function show(
  filters: ProviderSearchFilters,
  props: Partial<{ activeFilters: number; showFilters: boolean }> = {},
) {
  const actions = { onOpen: jest.fn(), onBack: jest.fn(), onOpenFilters: jest.fn() };
  await render(
    <>
      <CompactSearchHeader
        filters={filters}
        activeFilters={props.activeFilters ?? 0}
        showFilters={props.showFilters}
        {...actions}
      />
      <CategoriesReady />
    </>,
    { wrapper: testProviders(demoApi().api) },
  );
  // Les réponses asynchrones (catégories, réglage « Réduire les animations ») arrivent avant les vérifications,
  // même sur une machine chargée : sinon, elles tomberaient après la fin du test.
  await screen.findByTestId('categories-ready');
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return actions;
}

const pill = (name: string | RegExp) => screen.findByRole('search', { name });

describe('CompactSearchHeader : la barre compacte façon Airbnb', () => {
  it('sans critère : « Rechercher » et une invitation, retour à gauche, filtres à droite', async () => {
    await show({});
    expect(await pill('Rechercher, Une inspiration, un prestataire…')).toBeOnTheScreen();
    expect(screen.getByText('Rechercher')).toBeOnTheScreen();
    expect(screen.getByText('Une inspiration, un prestataire…')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Effacer la recherche' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Filtres' })).toBeOnTheScreen();
  });

  it('catégorie et ville : « Recherche en cours », puis le résumé sans critère vide', async () => {
    await show({ category: 'traiteur-boissons', city: 'Paris' });
    expect(await pill('Recherche en cours, Traiteur & boissons · Paris')).toBeOnTheScreen();
    expect(screen.getByText('Traiteur & boissons · Paris')).toBeOnTheScreen();
  });

  it('tous les critères : quoi, où, quand et invités, dans cet ordre', async () => {
    await show({ category: 'traiteur-boissons', city: 'Paris', date: '2099-11-29', guests: 150 });
    expect(
      await pill('Recherche en cours, Traiteur & boissons · Paris · 29 nov. · 150 invités'),
    ).toBeOnTheScreen();
  });

  it('un seul critère (les invités) : pas de séparateur en trop', async () => {
    await show({ guests: 1 });
    expect(await pill('Recherche en cours, 1 invité')).toBeOnTheScreen();
  });

  it('le texte libre passe avant la catégorie', async () => {
    await show({ q: 'Mariage', city: 'Lyon' });
    expect(await pill('Recherche en cours, Mariage · Lyon')).toBeOnTheScreen();
  });

  it('les trois éléments gardent leurs actions : retour, modifier la recherche, filtres', async () => {
    const actions = await show({ city: 'Paris' }, { activeFilters: 2 });
    fireEvent.press(screen.getByRole('button', { name: 'Effacer la recherche' }));
    expect(actions.onBack).toHaveBeenCalledTimes(1);
    fireEvent.press(await pill(/^Recherche en cours/));
    expect(actions.onOpen).toHaveBeenCalledTimes(1);
    // La pastille du nombre de filtres actifs, comme sur l'ancienne pilule. (Toucher Filtres ouvre le panneau :
    // vérifié dans le vrai écran, filters.test.tsx.)
    expect(screen.getByRole('button', { name: 'Filtres, 2 actifs' })).toBeOnTheScreen();
    expect(screen.getByText('2')).toBeOnTheScreen();
  });

  it('sans le bouton Filtres quand les règles le cachent', async () => {
    await show({ city: 'Paris' }, { showFilters: false });
    await pill(/^Recherche en cours/);
    expect(screen.queryByRole('button', { name: /^Filtres/ })).toBeNull();
  });

  it('petit écran (360 px) : boutons resserrés, zones tactiles de 44 px au moins', async () => {
    mockWindowWidth = 360; // Android 360 px
    await show({ city: 'Paris' });
    await pill(/^Recherche en cours/);
    expect(screen.getByRole('button', { name: 'Effacer la recherche' })).toHaveStyle({
      width: 44,
      height: 44,
    });
    expect(screen.getByRole('button', { name: 'Filtres' })).toHaveStyle({ width: 48, height: 48 });
  });
});
