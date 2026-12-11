import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { pinClockAtNoonUtc } from '@/test/noonClock';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

const WEDDING = '/evenements/evt-mariage-aissatou';
const providerId = (slug: string) => mockDb.data.providers.find((p) => p.slug === slug)!.id;
/** Intl sépare les milliers et le « € » par des espaces insécables : on les remplace pour comparer. */
const normalize = (text: string | null) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ');
const linksOf = (eventId: string) =>
  mockDb.data.eventProviders.filter((l) => l.eventId === eventId);

describe('Mes événements', () => {
  pinClockAtNoonUtc();
  it('liste les événements : en cours, à venir, passés ; période, date, ville, invités, budget', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    const list = await screen.findByRole('list', { name: 'Mes événements' });
    const cards = within(list).getAllByTestId('event-card');
    expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
      'Soirée entre amies',
      'Mariage de Aïssatou',
      'Anniversaire 30 ans',
      'Les 60 ans de maman',
    ]);
    const [today, wedding, birthday, past] = cards as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];

    expect(today).toHaveTextContent('En cours');
    expect(today).toHaveTextContent('aujourd’hui');

    // Toute la carte mène au détail : le lien (étiré) est sur le titre.
    expect(within(wedding).getByRole('link', { name: 'Mariage de Aïssatou' })).toHaveAttribute(
      'href',
      WEDDING,
    );
    expect(wedding).toHaveTextContent('À venir');
    expect(wedding).toHaveTextContent('dans 75 jours');
    expect(wedding).toHaveTextContent('Paris');
    expect(wedding).toHaveTextContent('150 invités');
    expect(normalize(wedding.textContent)).toContain('Budget : 0 € / 15 000 €');
    expect(within(wedding).getByRole('progressbar', { name: 'Budget engagé' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );

    // Pas de budget exact : « Ajouter un budget » mène à l'étape Budget.
    expect(within(birthday).queryByRole('progressbar')).toBeNull();
    expect(within(birthday).getByRole('link', { name: 'Ajouter un budget' })).toHaveAttribute(
      'href',
      '/evenements/evt-anniversaire-30-ans/modifier?etape=4',
    );

    // Passé : pas de barre, le budget final (le devis accepté de Douceurs Créoles).
    expect(past).toHaveTextContent('Passé');
    expect(past).toHaveTextContent('il y a 10 jours');
    expect(within(past).queryByRole('progressbar')).toBeNull();
    expect(normalize(past.textContent)).toContain('Budget final : 150 €');

    for (const link of screen.getAllByRole('link', { name: 'Créer un événement' }))
      expect(link).toHaveAttribute('href', '/evenements/nouveau');
  });

  it('filtres : Tous, À venir, En cours, Passés, avec leur nombre ; le filtre est dans l’adresse', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    const tabs = await screen.findByRole('tablist', { name: 'Filtrer par période' });
    expect(
      within(tabs)
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(['Tous(4)', 'À venir(2)', 'En cours(1)', 'Passés(1)']);
    expect(within(tabs).getByRole('tab', { name: /Tous/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.click(within(tabs).getByRole('tab', { name: /Passés/ }));
    expect(router.state.location.search).toBe('?filtre=passes');
    expect(within(tabs).getByRole('tab', { name: /Passés/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const cards = () =>
      within(screen.getByRole('list', { name: 'Mes événements' })).getAllByTestId('event-card');
    expect(cards()).toHaveLength(1);
    expect(cards()[0]).toHaveTextContent('Les 60 ans de maman');

    // Flèches du clavier : la puce suivante (on boucle) ; « Tous » retire le paramètre.
    await userEvent.keyboard('{ArrowRight}');
    expect(within(tabs).getByRole('tab', { name: /Tous/ })).toHaveFocus();
    expect(router.state.location.search).toBe('');
    expect(cards()).toHaveLength(4);
    await userEvent.keyboard('{ArrowLeft}');
    expect(router.state.location.search).toBe('?filtre=passes');
  });

  it('le filtre de l’adresse est repris (retour depuis le détail)', async () => {
    renderRoute('/evenements?filtre=a-venir', { as: 'user-aissatou' });
    const list = await screen.findByRole('list', { name: 'Mes événements' });
    expect(
      within(list)
        .getAllByTestId('event-card')
        .map((c) => within(c).getByRole('heading').textContent),
    ).toEqual(['Mariage de Aïssatou', 'Anniversaire 30 ans']);
    expect(screen.getByRole('tab', { name: /À venir/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('recherche sans accents ni majuscules, sur le nom et la ville ; les nombres suivent', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('list', { name: 'Mes événements' });
    const search = screen.getByRole('searchbox', { name: 'Rechercher un événement' });

    await userEvent.type(search, 'SOIREE');
    const list = screen.getByRole('list', { name: 'Mes événements' });
    expect(within(list).getAllByTestId('event-card')).toHaveLength(1);
    expect(screen.getByRole('tab', { name: /Tous/ })).toHaveTextContent('Tous(1)');
    expect(screen.getByRole('tab', { name: /En cours/ })).toHaveTextContent('En cours(1)');
    expect(screen.getByRole('tab', { name: /À venir/ })).toHaveTextContent('À venir(0)');

    await userEvent.clear(search);
    await userEvent.type(search, 'saint-denis');
    expect(
      within(screen.getByRole('list', { name: 'Mes événements' })).getByRole('heading'),
    ).toHaveTextContent('Anniversaire 30 ans');
  });

  it('rien ne correspond : « Aucun événement trouvé », « Effacer la recherche » remet tout', async () => {
    const { router } = renderRoute('/evenements?filtre=passes', { as: 'user-aissatou' });
    await screen.findByRole('list', { name: 'Mes événements' });
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Rechercher un événement' }),
      'mariage',
    );
    expect(screen.getByRole('heading', { name: 'Aucun événement trouvé' })).toBeVisible();
    expect(screen.getByText('Essayez un autre nom ou un autre filtre.')).toBeVisible();
    expect(screen.queryByRole('list', { name: 'Mes événements' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Effacer la recherche' }));
    expect(screen.getByRole('searchbox', { name: 'Rechercher un événement' })).toHaveValue('');
    expect(router.state.location.search).toBe('');
    expect(
      within(screen.getByRole('list', { name: 'Mes événements' })).getAllByTestId('event-card'),
    ).toHaveLength(4);
  });

  it('menu ⋮ : « Modifier » mène au parcours, « Supprimer » demande confirmation puis supprime', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    const list = await screen.findByRole('list', { name: 'Mes événements' });
    const wedding = within(list)
      .getAllByTestId('event-card')
      .find((card) => card.textContent?.includes('Mariage de Aïssatou'))!;

    await userEvent.click(within(wedding).getByRole('button', { name: "Options de l'événement" }));
    expect(screen.getByRole('menuitem', { name: 'Modifier' })).toHaveAttribute(
      'href',
      `${WEDDING}/modifier`,
    );
    expect(screen.queryByRole('menuitem', { name: /Dupliquer/ })).toBeNull();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Supprimer' }));

    const dialog = await screen.findByRole('dialog', { name: 'Supprimer l’événement ?' });
    expect(dialog).toHaveTextContent('« Mariage de Aïssatou »');
    // Annuler d'abord : rien n'est supprimé.
    await userEvent.click(within(dialog).getByRole('button', { name: 'Annuler' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(within(list).getAllByTestId('event-card')).toHaveLength(4);

    await userEvent.click(within(wedding).getByRole('button', { name: "Options de l'événement" }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Supprimer' }));
    await userEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Supprimer' }),
    );
    expect(await screen.findByText('Événement supprimé')).toBeVisible();
    await waitFor(() =>
      expect(
        within(screen.getByRole('list', { name: 'Mes événements' })).getAllByTestId('event-card'),
      ).toHaveLength(3),
    );
    // On reste sur la liste.
    expect(router.state.location.pathname).toBe('/evenements');
    expect(mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')?.deletedAt).toBeTruthy();
  });

  it('état vide', async () => {
    renderRoute('/evenements', { as: 'user-ibrahim' });
    expect(
      await screen.findByRole('heading', { name: 'Aucun événement pour le moment' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Créer mon événement' })).toBeVisible();
    // Rien à chercher ni à filtrer.
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('erreur de chargement', async () => {
    server.use(
      http.get('*/api/events', () =>
        HttpResponse.json({ code: 'x', message: 'x' }, { status: 500 }),
      ),
    );
    renderRoute('/evenements', { as: 'user-aissatou' });
    expect(await screen.findByText('Impossible de charger vos événements.')).toBeVisible();
  });

  it('visiteur non connecté : « Connecte-toi » sur place, onglet Événements actif', async () => {
    const { router } = renderRoute('/evenements');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Événements' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Connecte-toi pour planifier tes événements.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Se connecter' })).toHaveAttribute(
      'href',
      '/connexion?retour=%2Fevenements',
    );
    expect(router.state.location.pathname).toBe('/evenements');
    const nav = screen.getByRole('navigation', { name: 'Onglets' });
    expect(within(nav).getByRole('link', { name: /Événements/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('visiteur non connecté : une autre page d’événement renvoie vers la connexion', async () => {
    const { router } = renderRoute('/evenements/nouveau');
    await waitFor(() => expect(router.state.location.pathname).toBe('/connexion'));
    expect(router.state.location.search).toBe('?retour=%2Fevenements%2Fnouveau');
  });

  it('les onglets du bas (téléphone) marquent « Événements » comme page active', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    await screen.findByRole('list', { name: 'Mes événements' });
    const nav = screen.getByRole('navigation', { name: 'Onglets' });
    expect(within(nav).getByRole('link', { name: /Événements/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

// Créer / modifier un événement (parcours en 5 étapes) : EventFormPage.test.tsx.

// « Mon événement » (détail, onglets, budget) : EventDetailsPage.test.tsx.

// « Ajouter un prestataire » : la recherche « pour un événement » et la redirection de l'ancienne
// adresse /evenements/:id/ajouter sont testées dans features/search/pages/SearchPageEvent.test.tsx.

describe('Demander les devis', () => {
  it('coche les prestataires « Ajouté », envoie une vraie demande à chacun', async () => {
    const { router } = renderRoute(`${WEDDING}/devis`, { as: 'user-aissatou' });
    expect(await screen.findByText('2 prestataires sélectionnés')).toBeVisible();
    // Déjà contactés : grisés.
    expect(screen.getByRole('checkbox', { name: /Saveurs de Dakar/ })).toBeDisabled();
    const recap = screen.getByRole('list', { name: 'Prestataires choisis' });
    expect(recap).toHaveTextContent('Wax & Wedding Déco');
    expect(recap).toHaveTextContent('Studio Sankofa');

    await userEvent.click(screen.getByRole('checkbox', { name: /Studio Sankofa/ }));
    expect(screen.getByText('1 prestataire sélectionné')).toBeVisible();
    await userEvent.click(screen.getByRole('checkbox', { name: /Studio Sankofa/ }));

    const before = mockDb.data.quoteRequests.length;
    await userEvent.click(
      screen.getAllByRole('button', { name: /Envoyer les demandes de devis/ })[0]!,
    );
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    expect(mockDb.data.quoteRequests.length).toBe(before + 2);
    expect(await screen.findByText('Demandes de devis envoyées')).toBeVisible();
    const wax = (await screen.findByRole('link', { name: 'Wax & Wedding Déco' })).closest('li')!;
    await waitFor(() => expect(wax).toHaveTextContent('Devis demandé'));
  });

  it('dit clairement ce que les règles ont refusé', async () => {
    const event = mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')!;
    mockDb.update((data) => {
      data.unavailabilities.push({
        id: 'unav-test',
        providerId: providerId('studio-sankofa'),
        date: event.date,
        reason: 'manual',
        createdAt: mockDb.now().toISOString(),
        updatedAt: mockDb.now().toISOString(),
      });
    });
    renderRoute(`${WEDDING}/devis`, { as: 'user-aissatou' });
    await screen.findByText('2 prestataires sélectionnés');
    await userEvent.click(
      screen.getAllByRole('button', { name: /Envoyer les demandes de devis/ })[0]!,
    );
    expect(
      await screen.findByText(
        /Pas envoyée à Studio Sankofa \(ce prestataire n’est pas disponible à cette date\)/,
      ),
    ).toBeVisible();
  });
});

describe('Depuis une fiche prestataire', () => {
  it('« Ajouter à un événement » liste mes événements et ajoute le prestataire', async () => {
    renderRoute('/prestataires/glow-by-aminata', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    const dialog = await screen.findByRole('dialog', { name: 'Ajouter à un événement' });
    await userEvent.click(
      await within(dialog).findByRole('button', { name: 'Ajouter à Mariage de Aïssatou' }),
    );
    expect(await screen.findByText('Prestataire ajouté')).toBeVisible();
    expect(
      linksOf('evt-mariage-aissatou').some((l) => l.providerId === providerId('glow-by-aminata')),
    ).toBe(true);
  });

  it('déjà dans un événement : « Ajouté » ; « Nouvel événement » garde le prestataire', async () => {
    renderRoute('/prestataires/studio-sankofa', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    const dialog = await screen.findByRole('dialog', { name: 'Ajouter à un événement' });
    const wedding = (await within(dialog).findByText('Mariage de Aïssatou')).closest('li')!;
    expect(within(wedding).getByRole('button', { name: /Ajouté/ })).toBeDisabled();
    expect(within(dialog).getByRole('link', { name: 'Nouvel événement' })).toHaveAttribute(
      'href',
      `/evenements/nouveau?prestataire=${providerId('studio-sankofa')}&retour=%2Fprestataires%2Fstudio-sankofa`,
    );
  });

  it('visiteur : le bouton mène à la connexion', async () => {
    renderRoute('/prestataires/studio-sankofa');
    expect(await screen.findByRole('link', { name: 'Ajouter à un événement' })).toHaveAttribute(
      'href',
      '/connexion?retour=%2Fprestataires%2Fstudio-sankofa',
    );
  });
});
