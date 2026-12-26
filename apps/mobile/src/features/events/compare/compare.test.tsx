import { DEMO_CLIENT_ID, addCaterersToCompare, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { router } from 'expo-router';
import CompareRoute from '../../../../app/evenements/[eventId]/comparer/[categorySlug]';
import EventDetailRoute from '../../../../app/evenements/[eventId]/index';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';

/*
 * Comparer les devis (M-29). La démo n'a pas deux devis du même métier : `addCaterersToCompare` ajoute trois
 * traiteurs au mariage d'Aïssatou (4 700 €, 5 800 €, 6 450 €), et un quatrième qui n'a pas répondu.
 */
const EVENT = '/evenements/evt-mariage-aissatou';
const PAGE = `${EVENT}/comparer/traiteurs`;
const TANTIE = 'Chez Tantie Adjoua';
const DAKAR = 'Saveurs de Dakar';
const NAIJA = 'Naija Kitchen Events';

async function open(url: string, prepare?: (data: MockDb['data']) => void) {
  const ctx = demoApi();
  // Les devis valent « encore 11 jours » à partir d'aujourd'hui : le serveur doit être au même jour que l'app.
  ctx.db.now = () => new Date();
  if (prepare) ctx.db.update(prepare);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(
    {
      'evenements/[eventId]/index': EventDetailRoute,
      'evenements/[eventId]/comparer/[categorySlug]': CompareRoute,
      'demande/[id]': () => null,
      'conversations/[id]': () => null,
      'prestataires/[slug]/index': () => null,
    },
    { initialUrl: url, wrapper: testProviders(ctx.api) },
  );
  return ctx;
}

async function openPage(options?: { naijaExpired?: boolean }) {
  const ctx = await open(PAGE, (data) => addCaterersToCompare(data, options));
  await screen.findByTestId('compare-total');
  return ctx;
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const row = (id: string) => within(screen.getByTestId(`compare-row-${id}`));
/** Ce que VoiceOver lit pour un devis dans une ligne : le nom du prestataire, puis le contenu. */
const cell = (id: string, name: string) =>
  (row(id).getByLabelText(new RegExp(`^${name} : `)).props.accessibilityLabel as string)
    .slice(name.length + 3)
    .replace(/[\u00a0\u202f]/g, ' ');
const shown = () =>
  within(screen.getByTestId('compare-total'))
    .getAllByLabelText(/ par invité/)
    .map((v) => (v.props.accessibilityLabel as string).split(' : ')[0]);
async function choose(side: string, name: string) {
  await fireEvent.press(button(new RegExp(`^${side} : `)));
  await fireEvent.press(screen.getByRole('radio', { name: new RegExp(`^${name}`) }));
}

afterEach(() => {
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Entrée, onglet « Prestataires »', () => {
  const openTab = async () =>
    fireEvent.press(await screen.findByRole('tab', { name: 'Prestataires' }));

  it('dès deux devis du même métier : le nombre, les prix, le plus pressé, puis l’écran', async () => {
    await open(EVENT, (data) => addCaterersToCompare(data));
    await openTab();
    const card = within(await screen.findByTestId('compare-traiteurs'));
    expect(card.getByText('Compare tes 3 devis de traiteur')).toBeOnTheScreen();
    expect(
      card.getByText(/^De 4\s700\s€ à 6\s450\s€, un devis expire dans 5 jours$/),
    ).toBeOnTheScreen();
    await fireEvent.press(card.getByRole('link', { name: 'Comparer : Traiteurs' }));
    expect(screen).toHavePathname(PAGE);
    expect(await screen.findByRole('header', { name: 'Comparer les traiteurs' })).toBeOnTheScreen();
  });

  it('un seul devis par métier (démo) : rien à comparer', async () => {
    await open(EVENT);
    await openTab();
    await screen.findByRole('header', { name: /^Mes prestataires/ });
    expect(screen.queryByText('Comparer')).toBeNull();
  });

  it('un devis expiré est signalé dans la liste, et sort de la fourchette', async () => {
    const { db } = await open(EVENT, (data) => addCaterersToCompare(data, { naijaExpired: true }));
    await openTab();
    const card = within(await screen.findByTestId('compare-traiteurs'));
    expect(card.getByText(/^De 4\s700\s€ à 5\s800\s€, 1 devis expiré$/)).toBeOnTheScreen();
    const naija = db.data.providers.find((p) => p.slug === 'naija-kitchen-events')!;
    expect(
      within(screen.getByTestId(`event-provider-${naija.id}`)).getByText('devis expiré'),
    ).toBeOnTheScreen();
  });
});

describe('Écran « Comparer »', () => {
  it('deux devis face à face : prix, budget, prestations et conditions', async () => {
    await openPage();
    expect(screen.getByText(/^3 devis reçus pour 150 invités, .* à Paris$/)).toBeOnTheScreen();
    expect(shown()).toEqual([TANTIE, DAKAR]);
    const total = within(screen.getByTestId('compare-total'));
    expect(total.getByText(/^4\s700\s€$/)).toBeOnTheScreen();
    expect(total.getByText(/^31,33\s€ par invité$/)).toBeOnTheScreen();
    expect(total.getByText('Le moins cher')).toBeOnTheScreen();

    // 6 000 € prévus pour ce poste, 15 000 € en tout, rien d'engagé.
    expect(
      row('budget').getByRole('header', {
        name: /^Budget traiteur & boissons · 6\s000\s€ prévus$/i,
      }),
    ).toBeOnTheScreen();
    expect(cell('budget', TANTIE)).toBe(
      '1 300 € de marge, Il te restera 10 300 € sur ton budget total',
    );
    expect(cell('services', DAKAR)).toContain('Serveurs, 600 €, Livraison, 100 €');
    expect(cell('details', TANTIE)).toBe('Vaisselle non fournie.');
    expect(cell('deposit', DAKAR)).toBe('1 740 €, 30 % à la réservation, puis 4 060 €');
    expect(cell('validity', TANTIE)).toMatch(/^Jusqu’au .*, encore 11 jours$/);
    await waitFor(() =>
      expect(cell('cancellation', TANTIE)).toMatch(
        /^(Souple|Modérée|Stricte), Remboursé en entier/,
      ),
    );
    expect(screen.getByText('Yaoundé Grill n’a pas encore répondu.')).toBeOnTheScreen();
  });

  it('changer de devis dans le panneau ; choisir celui d’à côté échange les deux', async () => {
    await openPage();
    await choose('Deuxième devis', NAIJA);
    expect(shown()).toEqual([TANTIE, NAIJA]);
    expect(screen.queryByRole('radio')).toBeNull(); // le panneau s'est fermé
    expect(cell('budget', NAIJA)).toContain('450 € de trop');
    expect(cell('validity', NAIJA)).toContain('Plus que 5 jours');
    await choose('Premier devis', NAIJA);
    expect(shown()).toEqual([NAIJA, TANTIE]);
  });

  it('retenir, puis refuser un devis : il quitte la comparaison', async () => {
    const { db } = await openPage();
    await fireEvent.press(button(`Retenir : ${DAKAR}`));
    expect(await screen.findByRole('button', { name: `Retenu : ${DAKAR}` })).toBeSelected();

    await fireEvent.press(button(`Refuser : ${DAKAR}`));
    expect(screen.getByText(/« Saveurs de Dakar » ne sera plus/)).toBeOnTheScreen();
    await fireEvent.press(button('Refuser'));
    await waitFor(() => expect(shown()).toEqual([TANTIE, NAIJA]));
    expect(db.data.quotes.find((q) => q.id === 'quote-saveurs-de-dakar')?.status).toBe('declined');
    // Deux devis : plus rien à choisir.
    expect(screen.queryByRole('button', { name: /^Premier devis/ })).toBeNull();
  });

  it('les avis ouvrent la fiche sur l’onglet « Avis »', async () => {
    await openPage();
    await fireEvent.press(screen.getByRole('link', { name: /^Lire .*Saveurs de Dakar$/ }));
    expect(screen).toHavePathname('/prestataires/saveurs-de-dakar');
    expect(screen).toHaveSearchParams({
      slug: 'saveurs-de-dakar',
      evenement: 'evt-mariage-aissatou',
      onglet: 'avis',
    });
  });

  it('devis expiré : signalé, non compté, à relancer ou à retirer', async () => {
    await openPage({ naijaExpired: true });
    expect(screen.getByText('Le devis de Naija Kitchen Events a expiré.')).toBeOnTheScreen();
    await choose('Deuxième devis', NAIJA);
    expect(cell('budget', NAIJA)).toBe('Devis expiré, non compté');
    expect(screen.queryByRole('button', { name: `Retenir : ${NAIJA}` })).toBeNull();
    expect(button(`Le relancer : ${NAIJA}`)).toBeOnTheScreen();

    await fireEvent.press(button(`Retirer : ${NAIJA}`));
    await fireEvent.press(button('Retirer'));
    await waitFor(() => expect(shown()).toEqual([TANTIE, DAKAR]));
  });

  it('un métier sans devis : c’est dit', async () => {
    await open(`${EVENT}/comparer/fleuristes`);
    expect(await screen.findByText('Aucun devis à comparer')).toBeOnTheScreen();
  });

  it('un métier inconnu : page introuvable', async () => {
    await open(`${EVENT}/comparer/nimporte-quoi`);
    expect(await screen.findByText('Page introuvable')).toBeOnTheScreen();
    await fireEvent.press(button('Retour à l’événement'));
    expect(screen).toHavePathname(EVENT);
  });
});

describe('Accepter, puis prévenir les autres', () => {
  const statusOf = (db: MockDb, slug: string) =>
    db.data.quotes.find((q) => q.id === `quote-${slug}`)?.status;
  const requestOf = (db: MockDb, slug: string) =>
    db.data.quotes.find((q) => q.id === `quote-${slug}`)!.quoteRequestId;

  /** Accepte Saveurs de Dakar, avec une adresse. */
  async function acceptDakar() {
    await fireEvent.press(button(`Accepter : ${DAKAR}`));
    expect(screen.getByText('Accepter le devis de Saveurs de Dakar')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Total : 5\s800\s€$/)).toBeOnTheScreen();
    expect(
      screen.getByLabelText(/^Acompte à régler au prestataire : 1\s740\s€$/),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText(/^Budget traiteur & boissons : 200\s€ de marge$/i),
    ).toBeOnTheScreen();
    // Pas de réservation sans avoir vu les conditions d'annulation, ni sans adresse.
    expect(await screen.findByText(/^Remboursé en entier .*, puis plus rien\.$/)).toBeOnTheScreen();
    await fireEvent.press(button('Confirmer la réservation'));
    expect(screen.getByText('Indique l’adresse de l’événement')).toBeOnTheScreen();
    await fireEvent.changeText(
      screen.getByLabelText('Adresse de l’événement'),
      '5 rue Oberkampf, Paris',
    );
    await fireEvent.press(button('Confirmer la réservation'));
    expect(await screen.findByText('Saveurs de Dakar est réservé')).toBeOnTheScreen();
  }

  it('les autres devis sont refusés avec un message, puis on arrive à la réservation', async () => {
    const { db } = await openPage();
    await acceptDakar();
    expect(screen.getByText('Prévenir les 2 autres traiteurs ?')).toBeOnTheScreen();
    const message = 'Aïssatou a choisi un autre prestataire. Merci pour ton devis.';
    expect(screen.getByText(`Ils recevront : « ${message} »`)).toBeOnTheScreen();
    expect(statusOf(db, 'chez-tantie-adjoua')).toBe('sent'); // rien n'est parti tout seul

    await fireEvent.press(button('Refuser leurs devis'));
    await waitFor(() =>
      expect(screen).toHavePathname(`/demande/${requestOf(db, 'saveurs-de-dakar')}`),
    );
    expect(statusOf(db, 'saveurs-de-dakar')).toBe('accepted');
    for (const slug of ['chez-tantie-adjoua', 'naija-kitchen-events']) {
      expect(statusOf(db, slug)).toBe('declined');
    }
    expect(
      db.data.messages.filter((m) => m.conversationId === 'conv-naija-kitchen-events').at(-1)?.body,
    ).toBe(message);
  });

  it('« Plus tard » : aucun refus, et on peut les prévenir en revenant', async () => {
    const { db } = await openPage();
    await acceptDakar();
    await fireEvent.press(button('Plus tard'));
    expect(screen).toHavePathname(`/demande/${requestOf(db, 'saveurs-de-dakar')}`);
    expect(statusOf(db, 'naija-kitchen-events')).toBe('sent');

    await act(() => router.back());
    expect(await screen.findByText('Saveurs de Dakar est réservé.')).toBeOnTheScreen();
    await fireEvent.press(button('Prévenir les autres'));
    await fireEvent.press(button('Refuser leurs devis'));
    expect(await screen.findByText('Aucun devis à comparer')).toBeOnTheScreen();
    expect(screen).toHavePathname(PAGE);
  });

  it('aucun autre devis valable : directement la réservation', async () => {
    const { db } = await open(PAGE, (data) => {
      addCaterersToCompare(data, { naijaExpired: true });
      data.quotes.find((q) => q.id === 'quote-chez-tantie-adjoua')!.status = 'declined';
    });
    await screen.findByTestId('compare-total');
    await fireEvent.press(button(`Accepter : ${DAKAR}`));
    await screen.findByText(/puis plus rien/);
    await fireEvent.changeText(
      screen.getByLabelText('Adresse de l’événement'),
      '5 rue Oberkampf, Paris',
    );
    await fireEvent.press(button('Confirmer la réservation'));
    await waitFor(() =>
      expect(screen).toHavePathname(`/demande/${requestOf(db, 'saveurs-de-dakar')}`),
    );
    expect(useToastStore.getState().toasts[0]?.title).toBe('Réservation confirmée');
  });
});
