import { toIsoDate } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useFavoritesStore } from '@/stores/favorites';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

const CLIENT = 'user-aissatou';
const PRO = 'user-saveurs-de-dakar';

const account = (id: string) => mockDb.data.users.find((user) => user.id === id)!;
const profile = () => mockDb.data.providers.find((provider) => provider.userId === PRO)!;

/** Un compte client neuf : rien de fait, sauf ce que le test demande de garder. */
function newClient({ events = false, requests = false } = {}) {
  mockDb.update((data) => {
    account(CLIENT).gettingStartedPending = true;
    if (!events) data.events = data.events.filter((event) => event.clientId !== CLIENT);
    if (!requests) {
      data.quoteRequests = data.quoteRequests.filter((request) => request.clientId !== CLIENT);
      data.bookings = data.bookings.filter((booking) => booking.clientId !== CLIENT);
      data.conversations = data.conversations.filter((c) => c.clientId !== CLIENT);
    }
    data.favorites = data.favorites.filter((favorite) => favorite.userId !== CLIENT);
  });
}

function newProvider(status: 'draft' | 'pending_review' | 'published' | 'paused') {
  mockDb.update((data) => {
    account(PRO).gettingStartedPending = true;
    profile().status = status;
    data.unavailabilities = data.unavailabilities.filter((u) => u.providerId !== profile().id);
  });
}

const card = () => screen.findByRole('region', { name: /^4 étapes/ });
const noCard = () => expect(screen.queryByRole('region', { name: /^4 étapes/ })).toBeNull();
const stats = () => screen.queryByRole('list', { name: 'Résumé de mon activité' });

describe('carte « Premiers pas » du client', () => {
  it('compte neuf : 1 sur 4, à la place des trois zéros', async () => {
    newClient();
    renderRoute('/espace/demandes', { as: CLIENT });
    const steps = await card();
    expect(steps).toHaveTextContent('1 sur 4');
    expect(within(steps).getAllByRole('listitem')).toHaveLength(4);
    expect(
      within(steps).getByRole('link', { name: 'Créer : Créer ton événement' }),
    ).toHaveAttribute('href', '/evenements/nouveau');
    expect(stats()).toBeNull();
  });

  it('se coche toute seule ; les chiffres arrivent avec la première demande', async () => {
    newClient({ events: true, requests: true });
    renderRoute('/espace/demandes', { as: CLIENT });
    expect(await card()).toHaveTextContent('3 sur 4');
    expect(stats()).toBeInTheDocument();
  });

  it('« Masquer » : partie tout de suite, et retenu dans le compte', async () => {
    newClient();
    renderRoute('/espace/demandes', { as: CLIENT });
    await card();
    await userEvent.click(screen.getByRole('button', { name: 'Masquer les premiers pas' }));
    noCard();
    expect(stats()).toBeInTheDocument();
    await waitFor(() => expect(account(CLIENT).gettingStartedPending).toBe(false));
  });

  it('les 4 étapes faites : elle disparaît pour de bon', async () => {
    newClient({ events: true, requests: true });
    renderRoute('/espace/demandes', { as: CLIENT });
    await card();
    useFavoritesStore.getState().toggle(profile().id);
    await waitFor(() => expect(account(CLIENT).gettingStartedPending).toBe(false));
    noCard();
  });

  it('un compte d’avant ne la voit pas', async () => {
    renderRoute('/espace/demandes', { as: CLIENT });
    await screen.findByTestId('welcome-banner');
    noCard();
    expect(stats()).toBeInTheDocument();
  });

  it('événements impossibles à charger : pas de carte, les chiffres restent', async () => {
    newClient();
    server.use(http.get('*/api/events', () => new HttpResponse(null, { status: 500 })));
    renderRoute('/espace/demandes', { as: CLIENT });
    await waitFor(() => expect(stats()).toBeInTheDocument(), { timeout: 8000 });
    noCard();
  }, 10_000);
});

describe('carte « Premiers pas » du prestataire', () => {
  it('page à compléter : à la place du bandeau « pas encore en ligne »', async () => {
    newProvider('draft');
    renderRoute('/pro', { as: PRO });
    const steps = await card();
    expect(steps).toHaveTextContent('1 sur 4');
    expect(
      within(steps).getByRole('link', { name: 'Continuer : Compléter ta page' }),
    ).toHaveAttribute('href', '/pro/onboarding');
    expect(screen.queryByText(/Ton profil n’est pas encore en ligne/)).toBeNull();
  });

  it('« Plus tard » avant d’avoir commencé sa page : la carte, sans erreur ni retour forcé', async () => {
    mockDb.update(() => {
      account('user-khadija').gettingStartedPending = true;
    });
    const { router } = renderRoute('/pro', { as: 'user-khadija' });
    expect(
      within(await card()).getByRole('link', { name: 'Commencer : Compléter ta page' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/pro');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('en relecture : 2 sur 4 ; masquée, le bandeau revient', async () => {
    newProvider('pending_review');
    renderRoute('/pro', { as: PRO });
    expect(await card()).toHaveTextContent('2 sur 4');
    await userEvent.click(screen.getByRole('button', { name: 'Masquer les premiers pas' }));
    expect(await screen.findByText(/Ton profil est en cours de validation/)).toBeInTheDocument();
  });

  it('un jour pris par une réservation ne compte pas, un jour bloqué à la main oui', async () => {
    newProvider('published');
    const at = new Date().toISOString();
    const day = (id: string, reason: 'manual' | 'booking') =>
      mockDb.update((data) => {
        data.unavailabilities.push({
          id,
          providerId: profile().id,
          date: toIsoDate(new Date()),
          reason,
          createdAt: at,
          updatedAt: at,
        });
      });
    day('unav-booking', 'booking');
    const { unmount } = renderRoute('/pro', { as: PRO });
    expect(await card()).toHaveTextContent('3 sur 4');
    unmount();

    day('unav-manual', 'manual');
    renderRoute('/pro', { as: PRO });
    await waitFor(() => expect(account(PRO).gettingStartedPending).toBe(false));
    noCard();
  });

  it('profil en pause : le bandeau, pas la carte', async () => {
    newProvider('paused');
    renderRoute('/pro', { as: PRO });
    expect(await screen.findByText(/Ton profil est en pause/)).toBeInTheDocument();
    noCard();
  });
});
