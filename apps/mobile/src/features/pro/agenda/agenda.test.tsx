import type { Booking, QuoteRequest } from '@afro/common';
import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { longDay } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { ProTabsLayout } from '../ProTabsLayout';
import { AgendaScreen } from './AgendaScreen';

const Empty = () => null;
/** La date du jour de la base de démo des tests (demoApi). */
const TODAY = '2026-11-23';
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': Empty,
  'pro/(tabs)/demandes': Empty,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': () => <AgendaScreen today={TODAY} />,
  'pro/(tabs)/profil': Empty,
  'pro/demande/[id]': Empty,
};

const providerOf = (db: MockDb) => db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;

/**
 * L'agenda du prestataire de démo, avec un mois de décembre connu : rien d'autre que ce que `prepare` y met
 * (une de ses réservations, et une de ses demandes en attente).
 */
async function open(prepare: (booking: Booking, request: QuoteRequest) => void = () => undefined) {
  const ctx = demoApi();
  const { data } = ctx.db;
  const providerId = providerOf(ctx.db).id;
  const booking = data.bookings.find((b) => b.providerId === providerId)!;
  const request = data.quoteRequests.find(
    (r) => r.providerId === providerId && r.id !== booking.quoteRequestId,
  )!;
  data.bookings = [booking];
  data.quoteRequests = data.quoteRequests.filter(
    (r) => r === request || r.id === booking.quoteRequestId,
  );
  data.unavailabilities = [];
  Object.assign(booking, { status: 'cancelled', eventDate: '2026-10-01' });
  Object.assign(request, { status: 'declined', eventDate: '2026-10-01' });
  prepare(booking, request);
  const user = data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl: '/pro/agenda', wrapper: testProviders(ctx.api) });
  await screen.findByLabelText('Jours du mois');
  return { ...ctx, booking, request };
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));
const day = (iso: string, state: string) => `${longDay(iso, 'fr-FR')} : ${state}`;

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Agenda du prestataire (M-24, sprint T5)', () => {
  it('toucher un jour le sélectionne ; il se bloque et se débloque avec le bouton du détail', async () => {
    const { db } = await open();
    const blockedDays = () => db.data.unavailabilities.filter((u) => u.reason === 'manual');
    // Aujourd'hui est choisi à l'ouverture.
    expect(screen.getByRole('header', { name: 'Lundi 23 novembre' })).toBeOnTheScreen();

    await press('Mois suivant');
    expect(screen.getByRole('header', { name: 'Décembre 2026' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Bloquer ce jour' })).toBeNull();

    await press(day('2026-12-15', 'libre'));
    expect(button(day('2026-12-15', 'libre'))).toBeSelected();
    expect(blockedDays()).toHaveLength(0);

    await waitFor(() => expect(button('Bloquer ce jour')).toBeEnabled());
    await press('Bloquer ce jour');
    expect(await screen.findByRole('button', { name: 'Débloquer ce jour' })).toBeOnTheScreen();
    expect(blockedDays()).toEqual([expect.objectContaining({ date: '2026-12-15' })]);
    expect(screen.getByText(/ · 1 jour bloqué$/)).toBeOnTheScreen();

    // Un autre jour choisi : le jour bloqué garde ses hachures.
    await press(day('2026-12-16', 'libre'));
    expect(screen.getByTestId('hatching')).toBeOnTheScreen();
    await press(day('2026-12-15', 'bloqué'));
    await waitFor(() => expect(button('Débloquer ce jour')).toBeEnabled());
    await press('Débloquer ce jour');
    expect(await screen.findByRole('button', { name: 'Bloquer ce jour' })).toBeOnTheScreen();
    expect(blockedDays()).toHaveLength(0);
  });

  it('un jour réservé et un jour demandé montrent leur carte, qui ouvre la demande', async () => {
    const { db, request } = await open((booking, pending) => {
      Object.assign(booking, {
        status: 'confirmed',
        eventDate: '2026-11-27',
        totalAmount: 136_000,
      });
      Object.assign(pending, {
        status: 'quoted',
        eventDate: '2026-11-28',
        budgetMin: undefined,
        budgetMax: 80_000,
      });
    });
    providerOf(db).maxBookingsPerDay = 2;

    await press(day('2026-11-27', 'réservé (1)'));
    expect(screen.getByRole('header', { name: 'Vendredi 27 novembre' })).toBeOnTheScreen();
    expect(screen.getByText(/^1 \/ \d+ réservations?$/)).toBeOnTheScreen();
    expect(button(/, Confirmée, 1.360.€$/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Bloquer ce jour' })).toBeNull();
    expect(
      screen.getByText('Ce mois-ci : 1 réservation à venir · 1 demande en attente · 0 jour bloqué'),
    ).toBeOnTheScreen();

    await press(day('2026-11-28', '1 demande en attente'));
    await press(/, Devis envoyé, Jusqu’à 800.€$/);
    expect(screen).toHavePathname(`/pro/demande/${request.id}`);
  });

  it('un jour passé ne se bloque pas ; « Aujourd’hui » ramène au jour même', async () => {
    await open();
    expect(button('Aujourd’hui')).toBeDisabled();
    await press('Mois précédent');
    await press(day('2026-10-05', 'passé'));
    expect(screen.getByText('Ce jour est passé.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Bloquer ce jour' })).toBeNull();

    await press('Aujourd’hui');
    expect(screen.getByRole('header', { name: 'Lundi 23 novembre' })).toBeOnTheScreen();
  });

  it('règle le nombre de réservations par jour dans le panneau du bas (de 1 à 20)', async () => {
    const { db } = await open();
    const before = providerOf(db).maxBookingsPerDay;
    await fireEvent.press(await screen.findByRole('button', { name: `${before} max. par jour` }));
    expect(screen.getByTestId('bottom-sheet-modal')).toBeOnTheScreen();
    expect(button('Enregistrer')).toBeDisabled();

    // On descend jusqu'à 1, puis on remonte à un nombre différent.
    for (let n = before; n > 1; n--) await press('Une de moins');
    expect(button('Une de moins')).toBeDisabled();
    const target = before === 3 ? 4 : 3;
    for (let n = 1; n < target; n++) await press('Une de plus');
    await press('Enregistrer');

    expect(
      await screen.findByRole('button', { name: `${target} max. par jour` }),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
    expect(providerOf(db).maxBookingsPerDay).toBe(target);
  });
});
