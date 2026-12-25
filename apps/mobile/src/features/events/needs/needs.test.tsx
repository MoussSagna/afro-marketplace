import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import EventScreensLayout from '../../../../app/evenements/_layout';
import AddProviderRoute from '../../../../app/evenements/[eventId]/ajouter';
import EventDetailRoute from '../../../../app/evenements/[eventId]/index';
import NeedRoute from '../../../../app/evenements/[eventId]/besoins/[needId]/index';
import EditNeedRoute from '../../../../app/evenements/[eventId]/besoins/[needId]/modifier';
import NewNeedRoute from '../../../../app/evenements/[eventId]/besoins/nouveau';
import { i18n } from '@/i18n';
import { eventDay, longDay, todayIso } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, mockGeoApi, testProviders } from '@/test/demoApi';

/**
 * « Publier un besoin », côté client. Démo : le mariage d'Aïssatou a un besoin de DJ ouvert, avec deux
 * propositions (DJ Makossa Vibes, 550 € ; Afro Beats by Kofi, 450 €, la plus récente).
 */
const EVENT = 'evt-mariage-aissatou';
const WEDDING = `/evenements/${EVENT}`;
const DJ_NEED = `${WEDDING}/besoins/need-dj-mariage`;

const Empty = () => null;
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  index: Empty,
  '(tabs)/evenements': Empty,
  'evenements/_layout': EventScreensLayout,
  'evenements/[eventId]/index': EventDetailRoute,
  'evenements/[eventId]/ajouter': AddProviderRoute,
  'evenements/[eventId]/besoins/nouveau': NewNeedRoute,
  'evenements/[eventId]/besoins/[needId]/index': NeedRoute,
  'evenements/[eventId]/besoins/[needId]/modifier': EditNeedRoute,
  'prestataires/[slug]/index': Empty,
  'prestataires/[slug]/demande': Empty,
  'demande/[id]': Empty,
};

/** Un jour, compté à partir d'aujourd'hui : le téléphone compare aux vraies dates. */
const inDays = (days: number) => todayIso(new Date(Date.now() + days * 86_400_000));
const needOf = (db: MockDb) => db.data.eventNeeds.find((n) => n.id === 'need-dj-mariage')!;

async function open(
  initialUrl: string,
  prepare?: (db: MockDb) => void,
  userId: string = DEMO_CLIENT_ID,
) {
  const ctx = demoApi();
  ctx.db.update((data) => {
    data.events.find((e) => e.id === EVENT)!.date = inDays(60);
    needOf(ctx.db).closesOn = inDays(20);
  });
  prepare?.(ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === userId)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx;
}

const press = (name: string | RegExp, role: 'button' | 'link' = 'button') =>
  fireEvent.press(screen.getByRole(role, { name }));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const lastToast = () => useToastStore.getState().toasts[0];

beforeEach(() => mockGeoApi());
afterEach(() => {
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('« Mon événement » : besoins publiés et « À trouver »', () => {
  it('le besoin et ses propositions ; sa famille n’est plus « à trouver »', async () => {
    await open(WEDDING);
    expect(
      await screen.findByRole('header', { name: 'Mes besoins publiés (1)' }),
    ).toBeOnTheScreen();
    expect(
      await screen.findByRole('link', { name: 'Publier un besoin : Beauté & soins' }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: /^Trouver : Musique/ })).toBeNull();
    await press(/^DJ afro pour notre soirée de mariage, Jusqu’au .*, 2 propositions$/, 'link');
    expect(screen).toHavePathname(DJ_NEED);
  });

  it('événement passé : on cherche encore, on ne publie plus', async () => {
    await open(WEDDING, (db) => {
      db.data.events.find((e) => e.id === EVENT)!.date = inDays(-1);
    });
    expect(await screen.findByRole('link', { name: 'Trouver : Beauté & soins' })).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: /^Publier un besoin/ })).toBeNull();
    // Le besoin de DJ ne reçoit plus rien : la famille redevient « à trouver ».
    expect(screen.getByRole('link', { name: /, Date limite passée, / })).toBeOnTheScreen();
  });

  it('recherche sans résultat : propose de publier, avec la famille choisie', async () => {
    await open(`${WEDDING}/ajouter?categorie=beaute-soins`);
    await type('Rechercher un prestataire', 'introuvable');
    expect(await screen.findByText('Aucun prestataire trouvé')).toBeOnTheScreen();
    await press('Publier un besoin');
    expect(screen).toHavePathname(`${WEDDING}/besoins/nouveau`);
    expect(screen.getByRole('button', { name: 'Autre prestation' })).toBeOnTheScreen();
  });
});

describe('« Publier un besoin »', () => {
  it('depuis « À trouver » : aperçu, publié, retour à l’événement, puis « Voir »', async () => {
    const { db } = await open(WEDDING);
    await fireEvent.press(
      await screen.findByRole('link', { name: 'Publier un besoin : Beauté & soins' }),
    );
    const beauty = db.data.categories.find((c) => c.slug === 'beaute-soins')!;
    const choice = db.data.categories.find((c) => c.parentId === beauty.id)!;
    await fireEvent.press(await screen.findByRole('button', { name: choice.name }));
    await type('Titre', 'Coiffure de la mariée');
    await type('Décris ton besoin', 'Un chignon et des tresses, appelle le 06 12 34 56 78.');
    await type('Budget minimum (€)', '100');
    await type('Budget maximum (€)', '250');

    // La date limite : le calendrier s'arrête au jour de l'événement.
    await press(/^Recevoir des propositions jusqu’au/);
    const tomorrow = inDays(1);
    if (tomorrow.slice(0, 7) !== inDays(14).slice(0, 7)) await press('Mois précédent');
    await press(longDay(tomorrow, 'fr-FR'));
    expect(
      screen.getByRole('button', {
        name: `Recevoir des propositions jusqu’au ${eventDay(tomorrow, 'fr-FR')}`,
      }),
    ).toBeOnTheScreen();

    // L'aperçu : ni le nom complet, ni le nombre exact d'invités, ni le téléphone.
    await press('Voir l’aperçu');
    const sheet = within(await screen.findByTestId('bottom-sheet-modal'));
    expect(sheet.getByText('Coiffure de la mariée')).toBeOnTheScreen();
    expect(sheet.getByText('Mariage, 100 à 200 invités')).toBeOnTheScreen();
    expect(sheet.getByText('Aïssatou N.')).toBeOnTheScreen();
    expect(sheet.getByText(/^100\s€ à 250\s€$/)).toBeOnTheScreen();
    expect(sheet.queryByText(/06 12 34 56 78/)).toBeNull();

    await fireEvent.press(sheet.getByRole('button', { name: 'Publier mon besoin' }));
    await waitFor(() => expect(lastToast()?.title).toBe('Ton besoin est en ligne'));
    expect(screen).toHavePathname(WEDDING);
    expect(
      await screen.findByRole('link', { name: /^Coiffure de la mariée, .*En attente/ }),
    ).toBeOnTheScreen();
    expect(db.data.eventNeeds.at(-1)).toMatchObject({
      eventId: EVENT,
      categoryId: choice.id,
      budgetMin: 10_000,
      budgetMax: 25_000,
      showBudget: true,
      closesOn: tomorrow,
      // Le centre de Paris (API Géo) : pour trouver les prestataires qui se déplacent jusque-là.
      location: { lat: 48.8534, lng: 2.3488 },
    });

    await act(() => lastToast()!.action!.onPress());
    expect(await screen.findByRole('header', { name: 'Coiffure de la mariée' })).toBeOnTheScreen();
    expect(await screen.findByText('Pas encore de proposition')).toBeOnTheScreen();
  });

  it('champs mal remplis : un message sous chacun, pas d’aperçu', async () => {
    await open(`${WEDDING}/besoins/nouveau`);
    await fireEvent.changeText(await screen.findByLabelText('Budget minimum (€)'), 'beaucoup');
    await press('Voir l’aperçu');
    expect(await screen.findByText('Choisis ce que tu cherches')).toBeOnTheScreen();
    expect(screen.getByText(/^Donne un titre/)).toBeOnTheScreen();
    expect(screen.getByText(/^Décris ton besoin \(/)).toBeOnTheScreen();
    expect(screen.getByText(/^Montant invalide/)).toBeOnTheScreen();
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
  });

  it('sans prestation dans l’adresse : la famille d’abord, et on peut en changer', async () => {
    await open(`${WEDDING}/besoins/nouveau`);
    await fireEvent.press(await screen.findByRole('button', { name: 'Photo & vidéo' }));
    expect(screen.queryByRole('button', { name: 'Musique & animation' })).toBeNull();
    await press('Autre prestation');
    expect(screen.getByRole('button', { name: 'Musique & animation' })).toBeOnTheScreen();
  });

  it('budget caché, puis refus du serveur : son message, la saisie reste', async () => {
    await open(`${WEDDING}/besoins/nouveau?prestation=dj`, (db) =>
      db.update((data) => {
        for (let i = 0; i < 10; i++) data.eventNeeds.push({ ...needOf(db), id: `need-extra-${i}` });
      }),
    );
    await fireEvent.changeText(await screen.findByLabelText('Titre'), 'Un autre DJ');
    await type('Décris ton besoin', 'Un deuxième DJ pour le lendemain.');
    await type('Budget maximum (€)', '300');
    await fireEvent(
      screen.getByRole('switch', { name: 'Montrer le budget aux prestataires' }),
      'valueChange',
      false,
    );
    await press('Voir l’aperçu');
    expect(await screen.findByText('Budget non affiché')).toBeOnTheScreen();
    await press('Publier mon besoin');
    expect(await screen.findByText(/10 besoins ouverts maximum/)).toBeOnTheScreen();
    expect(screen.getByLabelText('Titre').props.value).toBe('Un autre DJ');
  });

  it('événement passé : un message à la place du formulaire', async () => {
    await open(`${WEDDING}/besoins/nouveau`, (db) => {
      db.data.events.find((e) => e.id === EVENT)!.date = inDays(-1);
    });
    expect(await screen.findByText(/Cet événement est passé/)).toBeOnTheScreen();
    expect(screen.queryByLabelText('Titre')).toBeNull();
  });
});

describe('Un besoin et ses propositions', () => {
  const names = () =>
    screen
      .getAllByRole('link', { name: /^Voir la fiche de/ })
      .map((card) => (card.props.accessibilityLabel as string).replace('Voir la fiche de ', ''));

  it('propositions triées, « Demander le devis » repris de l’événement', async () => {
    await open(DJ_NEED);
    expect(await screen.findByRole('header', { name: '2 propositions' })).toBeOnTheScreen();
    await screen.findAllByRole('link', { name: /^Voir la fiche de/ });
    expect(names()).toEqual(['Afro Beats by Kofi', 'DJ Makossa Vibes']);
    await press('Mieux notés');
    expect(names()).toEqual(['DJ Makossa Vibes', 'Afro Beats by Kofi']);
    await press('Demander le devis à DJ Makossa Vibes');
    expect(screen).toHavePathname('/prestataires/dj-makossa-vibes/demande');
    expect(screen).toHaveSearchParams({ slug: 'dj-makossa-vibes', evenement: EVENT });
  });

  it('devis déjà demandé : le statut et la demande, plus de « Décliner »', async () => {
    await open(DJ_NEED, (db) => {
      const makossa = db.data.providers.find((p) => p.slug === 'dj-makossa-vibes')!;
      const link = db.data.eventProviders.find((l) => l.eventId === EVENT && l.quoteRequestId)!;
      link.providerId = makossa.id;
    });
    expect(await screen.findByRole('button', { name: 'Voir la demande' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^D.*Makossa/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Décliner.*Kofi/ })).toBeOnTheScreen();
  });

  it('décliner, après confirmation', async () => {
    await open(DJ_NEED);
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Décliner la proposition de Afro Beats by Kofi' }),
    );
    expect(screen.getByText('Décliner la proposition ?')).toBeOnTheScreen();
    await press('Décliner');
    expect(await screen.findByRole('header', { name: '1 proposition' })).toBeOnTheScreen();
    expect(names()).toEqual(['DJ Makossa Vibes']);
    expect(lastToast()?.title).toBe('Proposition déclinée');
  });

  it('fermer le besoin : il reste lisible, mais ne se modifie plus', async () => {
    const { db } = await open(DJ_NEED);
    await fireEvent.press(
      await screen.findByRole('button', { name: 'J’ai trouvé, fermer ce besoin' }),
    );
    await press('Fermer le besoin');
    await waitFor(() => expect(lastToast()?.title).toBe('Besoin fermé'));
    expect(needOf(db).status).toBe('closed');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Modifier le besoin' })).toBeNull(),
    );
    expect(screen.getByText('Fermé')).toBeOnTheScreen();
    expect(names()).toHaveLength(2);
  });

  it('besoin pourvu : plus rien à demander ni à décliner', async () => {
    await open(DJ_NEED, (db) => {
      needOf(db).status = 'filled';
    });
    await screen.findAllByRole('link', { name: /^Voir la fiche de/ });
    expect(screen.getByText('Pourvu')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^(Demander le devis|Décliner)/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Modifier le besoin' })).toBeNull();
  });

  it('modifier : pré-rempli, prestation bloquée dès qu’il y a une proposition', async () => {
    const { db } = await open(DJ_NEED);
    await fireEvent.press(await screen.findByRole('button', { name: 'Modifier le besoin' }));
    expect((await screen.findByLabelText('Titre')).props.value).toBe(
      'DJ afro pour notre soirée de mariage',
    );
    expect(screen.getByLabelText('Budget minimum (€)').props.value).toBe('400');
    expect(screen.getByText(/Des prestataires ont déjà répondu/)).toBeOnTheScreen();
    await type('Titre', 'DJ zouk et mbalax');
    await press('Voir l’aperçu');
    await fireEvent.press(await screen.findByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(screen).toHavePathname(DJ_NEED));
    expect(await screen.findByRole('header', { name: 'DJ zouk et mbalax' })).toBeOnTheScreen();
    expect(needOf(db).title).toBe('DJ zouk et mbalax');
  });

  it.each([
    ['besoin inconnu', `${WEDDING}/besoins/need-inconnu`, DEMO_CLIENT_ID],
    ['besoin fermé, à modifier', `${DJ_NEED}/modifier`, DEMO_CLIENT_ID],
    ['besoin d’un autre compte', DJ_NEED, 'user-ibrahim'],
  ])('%s : introuvable', async (_, url, userId) => {
    await open(
      url,
      (db) => {
        needOf(db).status = 'closed';
      },
      userId,
    );
    expect(await screen.findByRole('header', { name: 'Besoin introuvable' })).toBeOnTheScreen();
  });

  it('en anglais', async () => {
    await i18n.changeLanguage('en');
    await open(DJ_NEED);
    expect(await screen.findByRole('header', { name: '2 proposals' })).toBeOnTheScreen();
    expect(
      await screen.findByRole('button', { name: 'Request the quote from DJ Makossa Vibes' }),
    ).toBeOnTheScreen();
  });
});
