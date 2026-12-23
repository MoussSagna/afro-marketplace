import type { ProviderProfile, QuoteRequest } from '@afro/common';
import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, within } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { i18n } from '@/i18n';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { ProRequestDetailScreen } from './ProRequestDetailScreen';

const Empty = () => null;
/** La date du jour de la base de démo des tests (demoApi). */
const NOW = new Date('2026-11-23T10:00:00Z');
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/demande/[id]': () => <ProRequestDetailScreen now={NOW} />,
  'pro/devis/[id]': Empty,
  'pro/conversations/[id]': Empty,
};

/** Ouvre une demande à traiter du prestataire de démo (Saveurs de Dakar), aux valeurs connues. */
async function open(
  prepare: (request: QuoteRequest, db: MockDb, provider: ProviderProfile) => void = () => undefined,
) {
  const ctx = demoApi();
  const { db } = ctx;
  const provider = db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
  const request = db.data.quoteRequests.find(
    (r) => r.providerId === provider.id && r.status === 'pending',
  )!;
  db.data.users.find((u) => u.id === request.clientId)!.firstName = 'Aïssatou';
  Object.assign(request, {
    eventType: 'wedding',
    eventCity: 'Lyon',
    eventPostalCode: '69003',
    eventDate: '2027-06-12',
    guestCount: 120,
    budgetMin: undefined,
    budgetMax: undefined,
    createdAt: '2026-11-21T10:00:00Z',
    expiresAt: '2026-11-28T09:00:00Z',
  } satisfies Partial<QuoteRequest>);
  prepare(request, db, provider);
  const user = db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, {
    initialUrl: `/pro/demande/${request.id}`,
    wrapper: testProviders(ctx.api),
  });
  await screen.findByTestId('request-detail');
  return { ...ctx, request };
}

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const inSheet = () => within(screen.getByTestId('bottom-sheet-modal'));
const block = (db: MockDb, request: QuoteRequest) =>
  db.data.unavailabilities.push({
    id: 'unav-test',
    providerId: request.providerId,
    date: request.eventDate,
    reason: 'manual',
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
  });

afterEach(async () => {
  await act(() => i18n.changeLanguage('fr'));
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Détail d’une demande reçue (M-24)', () => {
  it('montre l’événement, le jour, le délai, le message, le client et le suivi', async () => {
    const { request } = await open();
    expect(screen.getByRole('header', { name: 'Mariage d’Aïssatou' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Date : samedi 12 juin 2027')).toBeOnTheScreen();
    expect(screen.getByLabelText('Lieu : Lyon (69003)')).toBeOnTheScreen();
    expect(screen.getByLabelText('Invités : 120 personnes')).toBeOnTheScreen();
    expect(screen.getByLabelText('Budget : Non précisé')).toBeOnTheScreen();
    expect(await screen.findByLabelText('Ce jour-là : Tu es libre')).toBeOnTheScreen();
    expect(screen.getByText('Plus que 5 jours pour répondre')).toBeOnTheScreen();
    expect(screen.getByText(request.message)).toBeOnTheScreen();
    expect(
      await screen.findByLabelText(/^Le client : Aïssatou .*, \d+ demandes? avec toi · /),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('21 nov. 2026 · Demande reçue')).toBeOnTheScreen();
    expect(screen.getByLabelText('Devis à envoyer (en cours)')).toBeOnTheScreen();
    expect(screen.getByLabelText('Réservation confirmée')).toBeOnTheScreen();
  });

  it('prévient quand le jour est bloqué, et le dernier jour pour répondre', async () => {
    await open((request, db) => {
      request.expiresAt = '2026-11-23T20:00:00Z';
      block(db, request);
    });
    expect(
      await screen.findByLabelText('Ce jour-là : Jour bloqué dans ton agenda'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Dernier jour pour répondre')).toBeOnTheScreen();
  });

  it('« Poser une question » ouvre la conversation', async () => {
    const { request, db } = await open();
    const conversation = db.data.conversations.find((c) => c.quoteRequestId === request.id)!;
    await press('Poser une question');
    expect(screen).toHavePathname(`/pro/conversations/${conversation.id}`);
  });

  it('le menu « ⋯ » mène au devis et se ferme', async () => {
    const { request } = await open();
    await press('Plus d’actions');
    await fireEvent.press(inSheet().getByRole('button', { name: 'Envoyer un devis' }));
    expect(screen).toHavePathname(`/pro/devis/${request.id}`);
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
  });

  it('refuse depuis le menu : motif obligatoire, puis il ne reste que la conversation', async () => {
    const { request, db } = await open();
    await press('Plus d’actions');
    await press('Refuser la demande');
    await press('Décliner la demande');
    expect(screen.getByText('Indique un motif')).toBeOnTheScreen();

    await press('Le budget est trop éloigné de mes tarifs.');
    await press('Décliner la demande');
    expect(
      await screen.findByText('Demande déclinée. Le client a reçu ton motif.'),
    ).toBeOnTheScreen();
    expect(db.data.quoteRequests.find((r) => r.id === request.id)).toMatchObject({
      status: 'declined',
      declineReason: 'Le budget est trop éloigné de mes tarifs.',
    });
    expect(
      screen.getByText('Motif du refus : Le budget est trop éloigné de mes tarifs.'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText(/ · Demande refusée$/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Ouvrir la conversation' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Envoyer un devis' })).toBeNull();
    await press('Plus d’actions');
    expect(inSheet().queryByRole('button', { name: 'Refuser la demande' })).toBeNull();
  });

  it('se lit en anglais', async () => {
    await act(() => i18n.changeLanguage('en'));
    await open();
    expect(screen.getByRole('header', { name: 'Wedding · Aïssatou' })).toBeOnTheScreen();
    expect(await screen.findByLabelText('That day : You’re free')).toBeOnTheScreen();
    expect(screen.getByText('5 days left to reply')).toBeOnTheScreen();
    expect(screen.getByLabelText('Quote to send (in progress)')).toBeOnTheScreen();
  });
});
