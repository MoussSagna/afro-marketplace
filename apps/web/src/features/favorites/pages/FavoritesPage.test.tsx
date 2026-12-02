import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useFavoritesStore } from '@/stores/favorites';
import { renderRoute } from '@/test/renderRoute';

const DAKAR = 'prov-saveurs-de-dakar';
const MAKOSSA = 'prov-dj-makossa-vibes';

describe('Page Favoris', () => {
  it('sans favori : l’état vide renvoie vers la recherche', async () => {
    renderRoute('/favoris');

    expect(await screen.findByRole('heading', { level: 1, name: 'Favoris' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Aucun favori pour l’instant' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explorer les prestataires' })).toHaveAttribute(
      'href',
      '/recherche',
    );
    await waitFor(() => expect(document.title).toBe('Favoris · Wenzee'));
  });

  it('affiche les favoris, du plus récent au plus ancien, avec leurs actions', async () => {
    useFavoritesStore.setState({ ids: [MAKOSSA, DAKAR] });
    renderRoute('/favoris');

    const list = await screen.findByRole('list', { name: 'Mes favoris' });
    await within(list).findByRole('link', { name: 'Saveurs de Dakar' });
    const names = within(list)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);
    expect(names[0]).toMatch(/DJ Makossa Vibes/);
    expect(names[1]).toMatch(/Saveurs de Dakar/);
    expect(screen.getByText('2 prestataires mis de côté')).toBeInTheDocument();
    expect(
      within(list).getByRole('link', { name: 'Demander un devis à Saveurs de Dakar' }),
    ).toHaveAttribute('href', '/prestataires/saveurs-de-dakar/demande');
    // Non connecté : « Ajouter à un événement » passe par la connexion, puis revient ici.
    expect(
      within(list).getAllByRole('link', { name: 'Ajouter à un événement' })[0],
    ).toHaveAttribute('href', '/connexion?retour=%2Ffavoris');
  });

  it('filtre par catégorie', async () => {
    useFavoritesStore.setState({ ids: [MAKOSSA, DAKAR] });
    renderRoute('/favoris');

    const filters = await screen.findByRole('group', { name: 'Filtrer par catégorie' });
    expect(within(filters).getByRole('button', { name: 'Tous (2)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.click(within(filters).getByRole('button', { name: /^Traiteur.*\(1\)$/ }));
    const list = screen.getByRole('list', { name: 'Mes favoris' });
    expect(within(list).getByRole('link', { name: 'Saveurs de Dakar' })).toBeInTheDocument();
    expect(within(list).queryByRole('link', { name: 'DJ Makossa Vibes' })).not.toBeInTheDocument();
  });

  it('retirer le cœur enlève la carte, puis l’état vide revient', async () => {
    useFavoritesStore.setState({ ids: [DAKAR] });
    renderRoute('/favoris');

    const heart = await screen.findByRole('button', { name: 'Favori : Saveurs de Dakar' });
    expect(heart).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(heart);

    expect(useFavoritesStore.getState().ids).toEqual([]);
    expect(
      await screen.findByRole('heading', { name: 'Aucun favori pour l’instant' }),
    ).toBeInTheDocument();
  });
});
