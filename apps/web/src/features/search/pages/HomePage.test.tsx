import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useFavoritesStore } from '@/stores/favorites';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

/** Le lien d'une carte du feed : son nom accessible commence par le nom du prestataire. */
const card = (name: string) => ({ name: new RegExp(`^${name},`) });
const feed = () => screen.findByTestId('masonry-feed');
const filter = (name: string) => screen.getByRole('button', { name });

describe('Accueil : le feed de découverte', () => {
  it('arrive directement sur la recherche, les filtres et la grille de photos (sans hero)', async () => {
    renderRoute('/');

    // La recherche guidée d'origine (« Quoi ? / Où ? / Quand ? »), inchangée.
    const pill = await screen.findByRole('search', { name: 'Rechercher un prestataire' });
    expect(within(pill).getByLabelText('Quoi ?')).toBeInTheDocument();
    const filters = screen.getByRole('group', { name: 'Filtrer les inspirations' });
    expect(within(filters).getAllByRole('button')).toHaveLength(11);
    expect(filter('Tout')).toHaveAttribute('aria-pressed', 'true');

    // Toutes les pages sont chargées au fil du défilement : chaque prestataire public a sa photo.
    const publicCount = mockDb.data.providers.filter((p) => p.status === 'published').length;
    await waitFor(async () =>
      expect(within(await feed()).getAllByTestId('feed-card')).toHaveLength(publicCount),
    );
    // Photo seule : ni prix ni badge commercial sur les cartes.
    expect(within(await feed()).queryByText(/€|Pro vérifié/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Trouvez les talents/ })).not.toBeInTheDocument();
  });

  it('varie les formats des photos (portrait, carré, paysage, portrait allongé)', async () => {
    renderRoute('/');

    const cards = await within(await feed()).findAllByTestId('feed-card');
    const aspects = new Set(cards.map((element) => element.getAttribute('data-aspect')));
    expect(aspects).toEqual(new Set(['3 / 4', '1 / 1', '4 / 3', '2 / 3']));
  });

  it('« Traiteur » ne garde que les traiteurs, et l’adresse retient le filtre', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/');
    await within(await feed()).findByRole('link', card('Compagnie Akwaba'));

    await user.click(filter('Traiteur'));

    expect(filter('Traiteur')).toHaveAttribute('aria-pressed', 'true');
    expect(filter('Tout')).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() =>
      expect(screen.queryByRole('link', card('Compagnie Akwaba'))).not.toBeInTheDocument(),
    );
    expect(await screen.findByRole('link', card('Saveurs de Dakar'))).toBeInTheDocument();
    expect(await feed()).toHaveAttribute('data-feed', 'traiteur');
    expect(router.state.location.search).toBe('?filtre=traiteur');
  });

  it('« Mariage » cherche les prestataires qui parlent de mariage', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    await within(await feed()).findByRole('link', card('Compagnie Akwaba'));

    await user.click(filter('Mariage'));

    await waitFor(() =>
      expect(screen.queryByRole('link', card('Compagnie Akwaba'))).not.toBeInTheDocument(),
    );
    expect(await screen.findByRole('link', card('Saveurs de Dakar'))).toBeInTheDocument();
  });

  it('« Autres prestations » montre les lieux et services, sans les familles déjà filtrables', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    await within(await feed()).findByRole('link', card('Saveurs de Dakar'));

    await user.click(filter('Autres prestations'));

    expect(await screen.findByRole('link', card('Salle Les Baobabs'))).toBeInTheDocument();
    expect(screen.getByRole('link', card('Akwaaba Services'))).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('link', card('Saveurs de Dakar'))).not.toBeInTheDocument(),
    );
  });

  it('« Tout » réinitialise la sélection et l’adresse', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/?filtre=traiteur');
    expect(filter('Traiteur')).toHaveAttribute('aria-pressed', 'true');
    await screen.findByRole('link', card('Saveurs de Dakar'));

    await user.click(filter('Tout'));

    expect(await screen.findByRole('link', card('Compagnie Akwaba'))).toBeInTheDocument();
    expect(filter('Tout')).toHaveAttribute('aria-pressed', 'true');
    expect(router.state.location.search).toBe('');
  });

  it('chaque carte affiche directement le nom, la catégorie, la ville et la note', async () => {
    renderRoute('/');

    const link = await screen.findByRole('link', card('Saveurs de Dakar'));
    expect(link).toHaveAccessibleName('Saveurs de Dakar, Traiteurs · Paris');
    const article = link.closest('article')!;
    const overlay = within(article).getByTestId('feed-card-overlay');
    expect(overlay).toHaveTextContent('Saveurs de Dakar');
    expect(overlay).toHaveTextContent('Traiteurs · Paris');
    expect(overlay).toHaveTextContent(/4,\d/);
    // Toujours visible : pas besoin de survoler la carte.
    expect(overlay).not.toHaveClass('opacity-0');
  });

  it('un clic sur une photo ouvre la fiche du prestataire', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/');

    await user.click(await screen.findByRole('link', card('Saveurs de Dakar')));

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/prestataires/saveurs-de-dakar'),
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: /Saveurs de Dakar/ }),
    ).toBeInTheDocument();
  });

  it('survoler une photo précharge la fiche (prête pour la transition)', async () => {
    const urls: string[] = [];
    const record = ({ request }: { request: Request }) => {
      urls.push(new URL(request.url).pathname);
    };
    server.events.on('request:start', record);
    const user = userEvent.setup();
    renderRoute('/');

    const link = await screen.findByRole('link', card('Saveurs de Dakar'));
    expect(urls).not.toContain('/api/providers/saveurs-de-dakar');
    await user.hover(link);

    await waitFor(() => expect(urls).toContain('/api/providers/saveurs-de-dakar'));
    server.events.removeListener('request:start', record);
  });

  it('sans être connecté : pas de cœur sur les photos', async () => {
    renderRoute('/');

    await screen.findByRole('link', card('Saveurs de Dakar'));
    expect(screen.queryByRole('button', { name: /^Favori :/ })).not.toBeInTheDocument();
  });

  it('connecté : le cœur ajoute puis retire des favoris, sans ouvrir la fiche', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/', { as: 'user-aissatou' });
    const heart = await screen.findByRole('button', { name: 'Favori : Saveurs de Dakar' });
    expect(heart).toHaveAttribute('aria-pressed', 'false');

    await user.click(heart);
    expect(heart).toHaveAttribute('aria-pressed', 'true');
    expect(useFavoritesStore.getState().ids).toContain('prov-saveurs-de-dakar');
    expect(router.state.location.pathname).toBe('/');

    await user.click(heart);
    expect(heart).toHaveAttribute('aria-pressed', 'false');
    expect(useFavoritesStore.getState().ids).not.toContain('prov-saveurs-de-dakar');
  });

  it('la recherche guidée ouvre la page de résultats', async () => {
    const user = userEvent.setup();
    const { router } = renderRoute('/');
    const pill = await screen.findByRole('search', { name: 'Rechercher un prestataire' });

    await user.type(within(pill).getByLabelText('Quoi ?'), 'mafé');
    await user.click(within(pill).getByRole('button', { name: 'Rechercher' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/recherche'));
    expect(router.state.location.search).toBe('?q=maf%C3%A9');
  });

  it('filtre sans résultat : un message et un retour vers « Tout »', async () => {
    server.use(
      http.get('*/api/providers', ({ request }) =>
        new URL(request.url).searchParams.has('category')
          ? HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 24 })
          : undefined,
      ),
    );
    const user = userEvent.setup();
    renderRoute('/?filtre=photo');

    expect(
      await screen.findByRole('heading', { name: 'Pas encore d’inspiration ici' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Voir toutes les inspirations' }));
    expect(filter('Tout')).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByRole('link', card('Saveurs de Dakar'))).toBeInTheDocument();
  });

  it('erreur de chargement : un message et « Réessayer »', async () => {
    server.use(http.get('*/api/providers', () => HttpResponse.json({}, { status: 500 })));
    renderRoute('/');

    expect(
      await screen.findByRole('heading', { name: 'Impossible de charger les inspirations' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument();
  });

  it('après la suppression du compte, confirme que c’est fait', async () => {
    const { router } = renderRoute('/');
    await router.navigate('/', { state: { accountDeleted: true } });

    expect(
      await screen.findByText('Ton compte a bien été supprimé. Merci d’avoir utilisé Wenzee.'),
    ).toBeInTheDocument();
  });
});

describe('Page introuvable', () => {
  it('affiche une 404 pour une URL inconnue', async () => {
    renderRoute('/nimporte-quoi');

    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument();
  });
});
