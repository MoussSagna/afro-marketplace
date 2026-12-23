import type { ProviderProfile } from '@afro/common';
import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { ProTabsLayout } from '../ProTabsLayout';
import { DashboardScreen } from './DashboardScreen';

const Empty = () => null;
/** La date du jour de la base de démo des tests (demoApi) : l'écran doit compter à partir d'elle. */
const NOW = new Date('2026-11-23T10:00:00Z');
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': () => <DashboardScreen now={NOW} />,
  'pro/(tabs)/demandes': Empty,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': Empty,
  'pro/compte': Empty,
  'pro/avis': Empty,
  'pro/demande/[id]': Empty,
  'prestataires/[slug]': Empty,
};

const providerOf = (db: MockDb) => db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;

async function open(prepare?: (db: MockDb, provider: ProviderProfile) => void) {
  const ctx = demoApi();
  prepare?.(ctx.db, providerOf(ctx.db));
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl: '/pro', wrapper: testProviders(ctx.api) });
  await screen.findByText('Demandes récentes');
  return { ...ctx, provider: providerOf(ctx.db) };
}

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Tableau de bord du prestataire (M-24, comme le site)', () => {
  it('montre au plus 4 demandes récentes, et en ouvre une', async () => {
    const { db, provider } = await open();
    const requests = db.data.quoteRequests
      .filter((r) => r.providerId === provider.id)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const rows = screen.getAllByTestId('recent-request');
    expect(rows).toHaveLength(Math.min(requests.length, 4));
    const client = db.data.users.find((u) => u.id === requests[0]!.clientId)!;
    expect(rows[0]).toHaveAccessibleName(new RegExp(` · ${client.firstName} `));

    await fireEvent.press(rows[0]!);
    expect(screen).toHavePathname(`/pro/demande/${requests[0]!.id}`);
  });

  it('les chiffres alertent : demandes qui expirent, prochaine réservation, avis sans réponse', async () => {
    await open((db, provider) => {
      const booking = db.data.bookings.find(
        (b) => b.providerId === provider.id && b.status === 'confirmed',
      )!;
      db.data.bookings = [
        { ...booking, eventDate: '2026-11-26', totalAmount: 90_000, createdAt: NOW.toISOString() },
      ];
      const pending = db.data.quoteRequests.filter(
        (r) => r.providerId === provider.id && r.status === 'pending',
      );
      pending.forEach((r, i) => {
        r.expiresAt = i === 0 ? '2026-11-24T10:00:00Z' : '2026-11-29T10:00:00Z';
      });
    });
    expect(await screen.findByText('1 expire sous 48 h')).toBeOnTheScreen();
    expect(await screen.findByText('Prochaine dans 3 j')).toBeOnTheScreen();
    expect(
      await screen.findByLabelText(/^900\s€ devis acceptés ce mois, 1 réservation$/),
    ).toBeOnTheScreen();
    await fireEvent.press(await screen.findByLabelText(/note moyenne .*sans réponse$/));
    expect(screen).toHavePathname('/pro/avis');
  });

  it('« Prochaines dates » : jours réservés et bloqués, et les flèches changent de semaine', async () => {
    const { db } = await open((data, provider) => {
      const booking = data.data.bookings.find(
        (b) => b.providerId === provider.id && b.status === 'confirmed',
      )!;
      data.data.bookings = [
        { ...booking, eventDate: '2026-11-25' },
        { ...booking, id: 'bk-later', eventDate: '2026-12-02', eventAddress: 'Salle Kora, Lyon' },
      ];
      data.data.unavailabilities = [
        {
          id: 'un-1',
          providerId: provider.id,
          date: '2026-11-27',
          reason: 'manual',
          createdAt: NOW.toISOString(),
          updatedAt: NOW.toISOString(),
        },
      ];
    });
    const first = db.data.bookings[0]!;
    await waitFor(() =>
      expect(screen.getAllByTestId('week-day')[4]).toHaveAccessibleName(/27 novembre 2026, bloqué/),
    );
    const days = screen.getAllByTestId('week-day');
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveAccessibleName(/23 novembre 2026, libre/);
    expect(days[2]).toHaveAccessibleName(/25 novembre 2026, réservé/);
    expect(
      within(screen.getByTestId('next-booking')).getByText(first.eventAddress),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '7 jours précédents' })).toBeDisabled();

    await fireEvent.press(screen.getByRole('button', { name: '7 jours suivants' }));
    expect(await screen.findByText('Salle Kora, Lyon')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '7 jours suivants' }));
    expect(await screen.findByText('Aucune réservation ces 7 jours-là.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '7 jours précédents' })).toBeEnabled();
  });

  it('performances : le taux de réponse des 30 derniers jours', async () => {
    await open((db, provider) => {
      const mine = db.data.quoteRequests.filter((r) => r.providerId === provider.id);
      const statuses = ['quoted', 'accepted', 'expired'] as const;
      mine.forEach((request, i) => {
        request.status = statuses[i] ?? request.status;
        // Au-delà de trois, les demandes sont trop anciennes pour compter.
        request.createdAt = i < statuses.length ? '2026-11-20T10:00:00Z' : '2026-09-01T10:00:00Z';
      });
    });
    expect(await screen.findByLabelText('Taux de réponse : 67 %')).toBeOnTheScreen();
    expect(screen.getByText('3 demandes reçues')).toBeOnTheScreen();
    expect(screen.getByText('2 devis envoyés')).toBeOnTheScreen();
  });

  it('fiche en ligne mais incomplète : page publique et « Complète ta fiche »', async () => {
    const { provider } = await open((_, p) => {
      p.siret = undefined;
      p.culturalOriginIds = [];
    });
    await fireEvent.press(
      await screen.findByRole('button', { name: /^Complète ta fiche : \d+ %/ }),
    );
    expect(screen).toHavePathname('/pro/profil');
    await fireEvent.press(screen.getByRole('tab', { name: 'Tableau' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Voir ma page publique' }));
    expect(screen).toHavePathname(`/prestataires/${provider.slug}`);
  });

  it('fiche en pause : un bandeau le dit, sans lien vers la page publique', async () => {
    await open((_, p) => {
      p.status = 'paused';
    });
    expect(await screen.findByText(/Ton profil est en pause/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Voir ma page publique' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Le réactiver' }));
    expect(screen).toHavePathname('/pro/profil');
  });
});
