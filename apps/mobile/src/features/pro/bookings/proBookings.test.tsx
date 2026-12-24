import type { Booking } from '@afro/common';
import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import ProProfileTab from '../../../../app/pro/(tabs)/profil';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { DashboardScreen } from '../dashboard/DashboardScreen';
import { ProTabsLayout } from '../ProTabsLayout';
import { ProBookingsScreen } from './ProBookingsScreen';

const Empty = () => null;
/** La date du jour de la base de démo des tests (demoApi). */
const NOW = new Date('2026-11-23T10:00:00Z');
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': () => <DashboardScreen now={NOW} />,
  'pro/(tabs)/demandes': Empty,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': ProProfileTab,
  'pro/reservations': () => <ProBookingsScreen now={NOW} />,
  'pro/avis': Empty,
  'pro/demande/[id]': Empty,
  'pro/conversations/[id]': Empty,
};

/** Les réservations du prestataire de démo, la plus récente d'abord. */
function bookingsOf(db: MockDb) {
  const provider = db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
  return db.data.bookings
    .filter((b) => b.providerId === provider.id)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
}

async function open(
  initialUrl = '/pro/reservations',
  prepare: (mine: Booking[], db: MockDb) => void = () => undefined,
) {
  const ctx = demoApi();
  prepare(bookingsOf(ctx.db), ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx;
}

/** Une réservation à venir dans 4 jours, une annulée ; les autres sont passées. */
const oneOfEach = ([soon, cancelled, ...others]: Booking[]) => {
  Object.assign(soon!, { status: 'confirmed', eventDate: '2026-11-27', totalAmount: 136_000 });
  Object.assign(cancelled!, { status: 'cancelled' });
  others.forEach((b, i) =>
    Object.assign(b, { status: 'completed', eventDate: `2026-10-${10 + i}` }),
  );
};
const cards = () => screen.getAllByTestId('booking-card');
const tab = (name: RegExp) => fireEvent.press(screen.getByRole('tab', { name }));

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Réservations du prestataire (M-24)', () => {
  it('à venir : dans combien de jours, le montant, puis Message et Détails', async () => {
    const { db } = await open(undefined, oneOfEach);
    expect(await screen.findByText('1 réservation · la plus proche d’abord')).toBeOnTheScreen();
    expect(cards()).toHaveLength(1);
    expect(cards()[0]).toHaveAccessibleName(/27 nov\. 2026.*, Confirmée, Dans 4 jours, 1.360.€$/);

    const booking = bookingsOf(db).find((b) => b.eventDate === '2026-11-27')!;
    const conversation = db.data.conversations.find(
      (c) => c.quoteRequestId === booking.quoteRequestId,
    )!;
    await fireEvent.press(screen.getByRole('button', { name: /^Écrire à / }));
    expect(screen).toHavePathname(`/pro/conversations/${conversation.id}`);
  });

  it('une carte ouvre le détail de la demande', async () => {
    const { db } = await open(undefined, oneOfEach);
    const booking = bookingsOf(db).find((b) => b.eventDate === '2026-11-27')!;
    await screen.findByText('Après l’événement');
    await fireEvent.press(cards()[0]!);
    expect(screen).toHavePathname(`/pro/demande/${booking.quoteRequestId}`);
  });

  it('passées : la plus récente d’abord, avec la note ou « Avis à répondre »', async () => {
    const { db } = await open(undefined, (mine, seed) => {
      oneOfEach(mine);
      const reviewed = seed.data.reviews.filter((r) =>
        mine.slice(2).some((b) => b.id === r.bookingId),
      );
      Object.assign(reviewed[0]!, { providerReply: undefined });
      Object.assign(reviewed[1]!, { rating: 4, providerReply: 'Merci !' });
    });
    const past = bookingsOf(db).filter((b) => b.status === 'completed');
    await screen.findByText('Après l’événement');
    await tab(/^Passées, \d+ réservations?$/);
    expect(screen.getByText(/ · la plus récente d’abord$/)).toBeOnTheScreen();
    expect(cards()[0]).toHaveAccessibleName(
      new RegExp(`${Number(past[0]!.eventDate.slice(8))} oct\\. 2026`),
    );
    expect(screen.getAllByRole('button', { name: /, Avis à répondre, / }).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByRole('button', { name: /, Avis reçu : 4 sur 5, / }).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /^Écrire à / })).toBeNull();
  });

  it('annulées : ni boutons ni compte à rebours ; un onglet vide le dit', async () => {
    await open(undefined, (mine) => mine.forEach((b) => Object.assign(b, { status: 'cancelled' })));
    expect(await screen.findByText('Aucune réservation à venir.')).toBeOnTheScreen();
    await tab(/^Annulées, /);
    expect(cards()[0]).toHaveAccessibleName(/, Annulée, /);
    expect(screen.queryByRole('button', { name: /^Détails de / })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Voir les avis reçus' }));
    expect(screen).toHavePathname('/pro/avis');
  });

  it('sans réservation : mène aux demandes', async () => {
    await open(undefined, (_, db) => {
      db.data.bookings = [];
    });
    expect(await screen.findByText('Pas encore de réservation')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Voir mes demandes' }));
    expect(screen).toHavePathname('/pro/demandes');
  });

  it('s’ouvre depuis le tableau de bord', async () => {
    await open('/pro');
    await fireEvent.press(await screen.findByRole('button', { name: /réservations? à venir/ }));
    expect(screen).toHavePathname('/pro/reservations');
  });

  it('s’ouvre depuis « Mon profil »', async () => {
    await open('/pro/profil');
    await fireEvent.press(await screen.findByRole('button', { name: 'Réservations' }));
    expect(screen).toHavePathname('/pro/reservations');
  });
});
