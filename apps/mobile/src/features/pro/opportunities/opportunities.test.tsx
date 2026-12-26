import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, within } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import ProDashboardTab from '../../../../app/pro/(tabs)/index';
import ProProfileTab from '../../../../app/pro/(tabs)/profil';
import ProRequestsTab from '../../../../app/pro/(tabs)/demandes';
import ProRequestRoute from '../../../../app/pro/demande/[id]';
import OpportunityRoute from '../../../../app/pro/opportunites/[needId]';
import OpportunitiesRoute from '../../../../app/pro/opportunites/index';
import { i18n } from '@/i18n';
import { todayIso } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';
import { ProTabsLayout } from '../ProTabsLayout';

/**
 * « Opportunités » du prestataire. Démo : Saveurs de Dakar (traiteur, Paris) voit le besoin « Buffet sénégalais »
 * d'Aïssatou, à Saint-Denis, dont le budget n'est pas montré.
 */
const NEED = 'need-buffet-anniversaire';
const LIST = '/pro/opportunites';
const DETAIL = `${LIST}/${NEED}`;
const MESSAGE = 'Bonjour ! Thiéboudienne et pastels pour 60 personnes, service compris.';

const Empty = () => null;
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': ProDashboardTab,
  'pro/(tabs)/demandes': ProRequestsTab,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': ProProfileTab,
  'pro/demande/[id]': ProRequestRoute,
  'pro/modifier/[section]': Empty,
  'pro/opportunites/index': OpportunitiesRoute,
  'pro/opportunites/[needId]': OpportunityRoute,
};

/** Un jour, compté à partir d'aujourd'hui : le téléphone compare aux vraies dates. */
const inDays = (days: number) => todayIso(new Date(Date.now() + days * 86_400_000));
const providerOf = (db: MockDb) => db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
const needOf = (db: MockDb) => db.data.eventNeeds.find((n) => n.id === NEED)!;
const eventOf = (db: MockDb) => db.data.events.find((e) => e.id === needOf(db).eventId)!;
const proposalOf = (db: MockDb) =>
  db.data.eventProposals.find((p) => p.needId === NEED && p.providerId === providerOf(db).id);

function addMyProposal(db: MockDb, status: 'sent' | 'declined' = 'sent', quoteRequestId?: string) {
  const at = db.now().toISOString();
  db.data.eventProposals.push({
    id: 'prop-saveurs',
    needId: NEED,
    providerId: providerOf(db).id,
    message: MESSAGE,
    priceFrom: 120_000,
    status,
    ...(quoteRequestId && { quoteRequestId }),
    sentAt: at,
    createdAt: at,
    updatedAt: at,
  });
}

async function open(initialUrl: string, prepare?: (db: MockDb) => void) {
  const ctx = demoApi();
  ctx.db.update(() => {
    eventOf(ctx.db).date = inDays(178);
    Object.assign(needOf(ctx.db), {
      closesOn: inDays(17),
      createdAt: new Date().toISOString(),
    });
  });
  prepare?.(ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx.db;
}

const press = (name: string | RegExp, role: 'button' | 'link' | 'tab' = 'button') =>
  fireEvent.press(screen.getByRole(role, { name }));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const pendingRequest = (db: MockDb) =>
  db.data.quoteRequests.find((r) => r.providerId === providerOf(db).id && r.status === 'pending')!;

afterEach(async () => {
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  await act(() => i18n.changeLanguage('fr'));
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Opportunités : la liste', () => {
  it('« Pour moi » : le besoin, sans rien de privé, et pourquoi il est là', async () => {
    await open(LIST);
    const card = await screen.findByTestId('opportunity-card');
    expect(card).toHaveAccessibleName(
      /^Buffet sénégalais pour un anniversaire, Nouveau, Anniversaire, .*, Saint-Denis · à \d+ km, 50 à 100 invités, Budget non affiché, Encore 17 jours · Sois le premier$/,
    );
    expect(
      await screen.findByText(/^On te montre les besoins Traiteurs, à moins de 60 km de Paris/),
    ).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Pour moi, 1' })).toBeSelected();
    await fireEvent.press(card);
    expect(screen).toHavePathname(DETAIL);
  });

  it('profil pas en ligne : il faut d’abord le publier', async () => {
    await open(LIST, (db) => {
      providerOf(db).status = 'pending_review';
    });
    expect(await screen.findByText(/^Ton profil doit être en ligne/)).toBeOnTheScreen();
    expect(await screen.findByText('Rien pour l’instant')).toBeOnTheScreen();
    await press('Voir mon profil');
    expect(screen).toHavePathname('/pro/profil');
  });

  it('« Mes propositions » : une proposition déclinée est « Pas retenue », et sort de « Pour moi »', async () => {
    await open(LIST, (db) => addMyProposal(db, 'declined'));
    expect(await screen.findByText('Rien pour l’instant')).toBeOnTheScreen();
    await press('Mes propositions, 1', 'tab');
    const card = within(await screen.findByTestId('opportunity-card'));
    expect(card.getByText('Pas retenue')).toBeOnTheScreen();
    expect(card.getByText(`« ${MESSAGE} »`)).toBeOnTheScreen();
  });

  it('plusieurs besoins : triés par date de l’événement', async () => {
    await open(LIST, (db) => {
      const event = { ...eventOf(db), id: 'evt-2', date: inDays(60) };
      db.data.events.push(event);
      db.data.eventNeeds.push({
        ...needOf(db),
        id: 'need-2',
        eventId: event.id,
        title: 'Traiteur pour un mariage',
        createdAt: '2026-01-01T10:00:00.000Z',
      });
    });
    const titles = () =>
      screen.getAllByTestId('opportunity-card').map((c) => c.props.accessibilityLabel as string);
    await screen.findAllByTestId('opportunity-card');
    expect(titles()[0]).toMatch(/^Buffet/);
    await press('Date de l’événement');
    expect(titles()[0]).toMatch(/^Traiteur pour un mariage/);
  });

  it('se lit en anglais', async () => {
    await act(() => i18n.changeLanguage('en'));
    await open(LIST);
    expect(await screen.findByTestId('opportunity-card')).toHaveAccessibleName(
      /, New, .* km away, 50 to 100 guests, .*, 17 days left · Be the first$/,
    );
  });
});

describe('Opportunités : les accès', () => {
  it('tableau de bord : une carte y mène', async () => {
    await open('/pro');
    await fireEvent.press(await screen.findByRole('link', { name: /^Un besoin pour toi/ }));
    expect(screen).toHavePathname(LIST);
  });

  it('tableau de bord : pas de carte s’il n’y a rien à découvrir', async () => {
    await open('/pro', (db) => addMyProposal(db));
    expect(await screen.findByText('Demandes récentes')).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: /besoins? pour toi/ })).toBeNull();
  });

  it('« Mon profil » : une ligne y mène', async () => {
    await open('/pro/profil');
    await fireEvent.press(await screen.findByRole('button', { name: 'Opportunités' }));
    expect(screen).toHavePathname(LIST);
  });
});

describe('Opportunités : le détail', () => {
  it('se proposer, puis retirer sa proposition', async () => {
    const db = await open(DETAIL);
    expect(await screen.findByText('Tu es libre ce jour-là.')).toBeOnTheScreen();
    expect(screen.getByText('Aïssatou N.')).toBeOnTheScreen();

    await press('Me proposer');
    await type('Ton message', 'Dispo !');
    await press('Envoyer ma proposition');
    expect(await screen.findByText(/^Présente-toi en quelques mots/)).toBeOnTheScreen();
    expect(proposalOf(db)).toBeUndefined();

    await type('Ton message', MESSAGE);
    await type('Ton prix, à partir de (€)', '1200');
    await press('Envoyer ma proposition');
    const mine = within(await screen.findByTestId('my-proposal'));
    expect(mine.getByText('Envoyée')).toBeOnTheScreen();
    expect(proposalOf(db)).toMatchObject({ message: MESSAGE, priceFrom: 120_000, status: 'sent' });
    expect(useToastStore.getState().toasts[0]).toMatchObject({
      title: 'Proposition envoyée',
      description: 'Si Aïssatou te demande un devis, tu le verras dans Demandes.',
    });
    expect(screen.queryByRole('button', { name: 'Me proposer' })).toBeNull();

    await press('Retirer ma proposition');
    await press('Retirer');
    expect(await screen.findByRole('button', { name: 'Me proposer' })).toBeOnTheScreen();
    expect(proposalOf(db)!.status).toBe('withdrawn');
  });

  it('refus du serveur : le besoin a été fermé, ou la date prise entre-temps', async () => {
    const db = await open(DETAIL);
    await fireEvent.press(await screen.findByRole('button', { name: 'Me proposer' }));
    await type('Ton message', MESSAGE);
    needOf(db).status = 'closed';
    await press('Envoyer ma proposition');
    expect(await screen.findByText('Ce besoin est fermé.')).toBeOnTheScreen();

    needOf(db).status = 'open';
    blockDay(db);
    await press('Envoyer ma proposition');
    expect(await screen.findByText('Tu n’es pas disponible à cette date.')).toBeOnTheScreen();
  });

  it('date prise dans l’agenda : pas de « Me proposer »', async () => {
    await open(DETAIL, blockDay);
    expect(await screen.findByText('Tu n’es pas libre ce jour-là')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Me proposer' })).toBeNull();
    await press('Voir mon agenda');
    expect(screen).toHavePathname('/pro/agenda');
  });

  it('devis demandé : un lien vers la demande, qui dit d’où elle vient ; plus de « Retirer »', async () => {
    const db = await open(DETAIL, (data) => addMyProposal(data, 'sent', pendingRequest(data).id));
    const mine = within(await screen.findByTestId('my-proposal'));
    expect(mine.getByText('Devis demandé')).toBeOnTheScreen();
    expect(mine.queryByRole('button', { name: 'Retirer ma proposition' })).toBeNull();
    await press('Voir la demande de devis');
    expect(screen).toHavePathname(`/pro/demande/${pendingRequest(db).id}`);
    expect(await screen.findByText('Vient de ta proposition')).toBeOnTheScreen();
  });

  it('« Demandes reçues » : seule la demande venue d’une proposition porte l’étiquette', async () => {
    await open('/pro/demandes', (db) => addMyProposal(db, 'sent', pendingRequest(db).id));
    expect(await screen.findAllByText('Vient de ta proposition')).toHaveLength(1);
  });

  it('besoin pourvu par un autre : c’est dit, et on ne peut plus rien faire', async () => {
    await open(DETAIL, (db) => {
      addMyProposal(db);
      needOf(db).status = 'filled';
    });
    const mine = within(await screen.findByTestId('my-proposal'));
    expect(mine.getByText('Besoin pourvu')).toBeOnTheScreen();
    expect(mine.queryByRole('button')).toBeNull();
  });

  it('besoin d’une autre catégorie : introuvable', async () => {
    await open(`${LIST}/need-dj-mariage`);
    expect(await screen.findByText('Besoin introuvable')).toBeOnTheScreen();
    await press('Voir les opportunités');
    expect(screen).toHavePathname(LIST);
  });
});

function blockDay(db: MockDb) {
  const at = db.now().toISOString();
  db.data.unavailabilities.push({
    id: 'una-test',
    providerId: providerOf(db).id,
    date: eventOf(db).date,
    reason: 'manual',
    createdAt: at,
    updatedAt: at,
  });
}
