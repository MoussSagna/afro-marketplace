import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

const WEDDING = '/evenements/evt-mariage-aissatou';
const providerId = (slug: string) => mockDb.data.providers.find((p) => p.slug === slug)!.id;
const linksOf = (eventId: string) =>
  mockDb.data.eventProviders.filter((l) => l.eventId === eventId);

describe('Mes événements', () => {
  it('liste les événements du client, avec statut et compteurs calculés', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    const list = await screen.findByRole('list', { name: 'Mes événements' });
    const cards = within(list).getAllByRole('link');
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveTextContent('Mariage de Aïssatou');
    expect(cards[0]).toHaveTextContent('En préparation');
    expect(cards[0]).toHaveTextContent('150 invités');
    expect(cards[0]).toHaveTextContent('4 prestataires');
    expect(cards[0]).toHaveTextContent('1 devis reçu');
    expect(cards[0]).toHaveAttribute('href', WEDDING);
    expect(screen.getByRole('link', { name: /Créer mon événement/ })).toHaveAttribute(
      'href',
      '/evenements/nouveau',
    );
  });

  it('état vide', async () => {
    renderRoute('/evenements', { as: 'user-ibrahim' });
    expect(
      await screen.findByRole('heading', { name: 'Aucun événement pour le moment' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Créer mon événement' })).toBeVisible();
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

describe('Ajouter un prestataire', () => {
  it('ajoute depuis la recherche ; un prestataire déjà là affiche « Ajouté »', async () => {
    renderRoute(`${WEDDING}/ajouter?categorie=beaute-soins`, { as: 'user-aissatou' });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ajouter un prestataire' }),
    ).toBeVisible();
    await waitFor(() => expect(screen.getByLabelText('Catégorie')).toHaveValue('beaute-soins'));
    const button = await screen.findByRole('button', { name: 'Ajouter Glow by Aminata' });
    await userEvent.click(button);
    expect(await screen.findByText('Prestataire ajouté')).toBeVisible();
    expect(
      linksOf('evt-mariage-aissatou').some((l) => l.providerId === providerId('glow-by-aminata')),
    ).toBe(true);
    const row = screen.getByRole('link', { name: 'Glow by Aminata' }).closest('li')!;
    await waitFor(() => expect(within(row).getByRole('button', { name: /Ajouté/ })).toBeDisabled());
  });

  it('aucun résultat', async () => {
    renderRoute(`${WEDDING}/ajouter?q=zzzzzz`, { as: 'user-aissatou' });
    expect(await screen.findByRole('heading', { name: 'Aucun prestataire trouvé' })).toBeVisible();
  });
});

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
