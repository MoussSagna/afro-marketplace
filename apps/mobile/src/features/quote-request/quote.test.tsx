import { ApiError, type ApiClient } from '@afro/common';
import { DEMO_CLIENT_ID, DEMO_PROVIDER_ID } from '@afro/common/mocks';
import { act, fireEvent, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { longDay } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useAuthFlowStore } from '../auth/authFlowStore';
import { QuoteRequestScreen } from './QuoteRequestScreen';

const Empty = () => null;
const routes = {
  index: Empty,
  messages: Empty,
  'conversations/[id]': Empty,
  'prestataires/[slug]/index': Empty,
  'prestataires/[slug]/demande': QuoteRequestScreen,
  'pro/index': Empty,
  'demande/[id]': Empty,
  '(auth)/bienvenue': Empty,
};

const SLUG = 'saveurs-de-dakar';
const PROVIDER_ID = 'prov-saveurs-de-dakar';
const WEDDING = 'evt-mariage-aissatou';
const BIRTHDAY = 'evt-anniversaire-30-ans';
const MESSAGE = 'Bonjour, nous cherchons un traiteur sénégalais pour notre mariage.';

/**
 * Le 14 et le 15 du mois qui suit celui de demain : toujours dans le futur. Le calendrier du
 * devis s'ouvre sur le mois de demain (premier jour possible), donc un « Mois suivant » y mène,
 * même le dernier jour d'un mois.
 */
function nextMonthDays() {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const next = new Date(tomorrow.getFullYear(), tomorrow.getMonth() + 1, 1);
  const day = (d: number) =>
    `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return { busy: day(14), free: day(15) };
}

type Ctx = ReturnType<typeof demoApi>;

const unavailability = (date: string) => ({
  id: `unav-test-${date}`,
  providerId: PROVIDER_ID,
  date,
  reason: 'manual' as const,
  createdAt: '2026-11-23T10:00:00Z',
  updatedAt: '2026-11-23T10:00:00Z',
});

/** Le prestataire est libre, ou pris, le jour d'un événement (quoi que dise la base de démo). */
const freeOn = (eventId: string) => (ctx: Ctx) => {
  const { date } = ctx.db.data.events.find((e) => e.id === eventId)!;
  ctx.db.data.unavailabilities = ctx.db.data.unavailabilities.filter(
    (u) => !(u.providerId === PROVIDER_ID && u.date === date),
  );
};
const busyOn = (eventId: string) => (ctx: Ctx) => {
  freeOn(eventId)(ctx);
  const { date } = ctx.db.data.events.find((e) => e.id === eventId)!;
  ctx.db.data.unavailabilities.push(unavailability(date));
};

/** Ouvre la demande de devis, connecté avec `userId` (ou sans compte). */
async function open(
  options: {
    userId?: string;
    api?: (ctx: Ctx) => ApiClient;
    url?: string;
    prepare?: (ctx: Ctx) => void;
  } = {},
) {
  const ctx = demoApi();
  const { busy, free } = nextMonthDays();
  // Le 14 est pris, le 15 est libre (quoi que dise la base de démo).
  ctx.db.data.unavailabilities = ctx.db.data.unavailabilities.filter(
    (u) => !(u.providerId === PROVIDER_ID && (u.date === busy || u.date === free)),
  );
  ctx.db.data.unavailabilities.push(unavailability(busy));
  options.prepare?.(ctx);
  if (options.userId) {
    const user = ctx.db.data.users.find((u) => u.id === options.userId)!;
    await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  }
  const details = await ctx.api.getProviderBySlug(SLUG); // avant renderRouter (faux minuteurs)
  await renderRouter(routes, {
    initialUrl: options.url ?? `/prestataires/${SLUG}/demande`,
    wrapper: testProviders(options.api?.(ctx) ?? ctx.api),
  });
  return { ...ctx, details, busy, free };
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const type = (label: string, value: string) =>
  fireEvent.changeText(screen.getByLabelText(label), value);

/** Étape 1 : « Sans événement », puis les champs à remplir. */
const withoutEvent = async () =>
  fireEvent.press(await screen.findByRole('radio', { name: /^Sans événement/ }));

/** Remplit l'étape 1 (« Sans événement ») avec un jour donné (dans le mois prochain). */
async function fillEvent(date: string) {
  await fireEvent.press(screen.getByRole('button', { name: 'Mariage' }));
  await press('Mois suivant');
  await fireEvent.press(
    screen.getByRole('button', { name: new RegExp(`^${longDay(date, 'fr-FR')}`) }),
  );
  await type('Invités (facultatif)', '120');
  await type('Budget min, en € (facultatif)', '2000');
  await type('Budget max, en € (facultatif)', '3000');
  await type('Ville', 'Saint-Denis');
  await type('Code postal', '93200');
}

afterEach(() => {
  useAuthFlowStore.setState({ redirectTo: null });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Demande de devis (lot M9)', () => {
  it('sans compte : demande de se connecter, puis revient ici', async () => {
    await open();
    expect(screen.getByText('Connecte-toi pour demander un devis.')).toBeOnTheScreen();
    await press('Se connecter');
    expect(screen).toHavePathname('/bienvenue');
    expect(useAuthFlowStore.getState().redirectTo).toBe(`/prestataires/${SLUG}/demande`);
  });

  it('sans événement : envoie une demande en 2 étapes, puis affiche « Demande envoyée »', async () => {
    const { db, details, free } = await open({ userId: DEMO_CLIENT_ID });
    const offering = details.offerings.find((o) => o.isActive)!;
    const before = db.data.quoteRequests.length;

    // Étape 1 · Événement : rien de rempli → les erreurs, et on reste sur l'étape.
    expect(await screen.findByRole('progressbar', { name: 'Étape 1 sur 2' })).toBeOnTheScreen();
    await withoutEvent();
    await press('Continuer');
    expect(await screen.findByText('Choisis le type d’événement')).toBeOnTheScreen();
    expect(screen.getByText('Choisis la date de l’événement')).toBeOnTheScreen();
    expect(screen.getByText('Indique la ville de l’événement')).toBeOnTheScreen();
    expect(screen.getByText('Code postal à 5 chiffres')).toBeOnTheScreen();
    await fillEvent(free);
    await press('Continuer');

    // Étape 2 · La demande : formule, puis message trop court, puis complet.
    expect(await screen.findByRole('progressbar', { name: 'Étape 2 sur 2' })).toBeOnTheScreen();
    expect(
      screen.getByRole('radio', { name: /^Je ne sais pas encore/, checked: true }),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: new RegExp(`^${offering.title}`) }));
    await type('Ton message', 'Bonjour');
    await press('Envoyer ma demande');
    expect(
      await screen.findByText('Décris ton besoin en quelques phrases (20 caractères minimum)'),
    ).toBeOnTheScreen();
    await type('Ton message', MESSAGE);
    await press('Envoyer ma demande');

    expect(await screen.findByText('Demande envoyée !')).toBeOnTheScreen();
    expect(screen.getByText(/^Saveurs de Dakar a 7 jours pour te répondre/)).toBeOnTheScreen();
    expect(screen.getByText(/^Mariage · .+ · 120 invités$/)).toBeOnTheScreen();
    expect(screen.getByText(/^Saint-Denis · budget 2\s000\s€ à 3\s000\s€$/)).toBeOnTheScreen();

    expect(db.data.quoteRequests).toHaveLength(before + 1);
    expect(db.data.quoteRequests.at(-1)).toMatchObject({
      clientId: DEMO_CLIENT_ID,
      providerId: PROVIDER_ID,
      offeringId: offering.id,
      eventType: 'wedding',
      eventDate: free,
      eventCity: 'Saint-Denis',
      eventPostalCode: '93200',
      guestCount: 120,
      budgetMin: 200000,
      budgetMax: 300000,
      message: MESSAGE,
      status: 'pending',
    });

    // « Ouvrir la conversation » mène au fil créé avec la demande.
    const conversation = db.data.conversations.find(
      (c) => c.quoteRequestId === db.data.quoteRequests.at(-1)!.id,
    )!;
    await press('Ouvrir la conversation');
    expect(screen).toHavePathname(`/conversations/${conversation.id}`);
  });

  it('refuse un jour où le prestataire est déjà pris (règle n° 3)', async () => {
    const { busy } = await open({ userId: DEMO_CLIENT_ID });
    await withoutEvent();
    await fillEvent(busy);
    // Le jour pris est annoncé « indisponible » dans le calendrier.
    expect(
      await screen.findByRole('button', { name: `${longDay(busy, 'fr-FR')}, indisponible` }),
    ).toBeOnTheScreen();
    await press('Continuer');
    expect(
      await screen.findByText(
        'Ce prestataire n’est pas disponible ce jour-là. Choisis une autre date.',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByRole('progressbar', { name: 'Étape 1 sur 2' })).toBeOnTheScreen();
  });

  it('affiche l’erreur du serveur, traduite', async () => {
    const { free } = await open({
      userId: DEMO_CLIENT_ID,
      api: ({ api }) => ({
        ...api,
        createQuoteRequest: () =>
          Promise.reject(
            new ApiError(
              409,
              'Ce prestataire n’est pas disponible à cette date.',
              'provider_unavailable',
            ),
          ),
      }),
    });
    await withoutEvent();
    await fillEvent(free);
    await press('Continuer');
    await fireEvent.changeText(await screen.findByLabelText('Ton message'), MESSAGE);
    await press('Envoyer ma demande');
    expect(
      await screen.findByText('Ce prestataire n’est pas disponible à cette date.'),
    ).toBeOnTheScreen();
    expect(screen.queryByText('Demande envoyée !')).toBeNull();
  });

  it('venu d’un événement : tout est repris, message prérempli, prestataire ajouté à l’événement', async () => {
    const { db, details } = await open({
      userId: DEMO_CLIENT_ID,
      url: `/prestataires/${SLUG}/demande?evenement=${BIRTHDAY}`,
      prepare: freeOn(BIRTHDAY),
    });
    const event = db.data.events.find((e) => e.id === BIRTHDAY)!;
    const offering = details.offerings.find((o) => o.isActive)!;
    const summary = within(await screen.findByTestId('event-summary'));
    expect(summary.getByText('Anniversaire 30 ans')).toBeOnTheScreen();
    expect(summary.getByText('80 invités prévus')).toBeOnTheScreen();
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(await screen.findByText(/^Saveurs de Dakar est disponible le /)).toBeOnTheScreen();

    await press('Continuer');
    expect(screen.getByText('Pour « Anniversaire 30 ans »')).toBeOnTheScreen();
    const message = () => screen.getByLabelText('Ton message').props.value as string;
    expect(message()).toContain('Nous organisons « Anniversaire 30 ans »');
    // La formule choisie entre dans le message…
    await fireEvent.press(screen.getByRole('radio', { name: new RegExp(`^${offering.title}`) }));
    expect(message()).toContain(offering.title);
    // … sauf si la personne l'a réécrit.
    await type('Ton message', MESSAGE);
    await fireEvent.press(screen.getByRole('radio', { name: /^Je ne sais pas encore/ }));
    expect(message()).toBe(MESSAGE);

    await press('Envoyer ma demande');
    expect(await screen.findByText('Demande envoyée !')).toBeOnTheScreen();
    expect(screen.getByText('Anniversaire 30 ans')).toBeOnTheScreen();
    const request = db.data.quoteRequests.at(-1)!;
    expect(request).toMatchObject({
      providerId: PROVIDER_ID,
      eventType: 'birthday',
      eventDate: event.date,
      eventCity: 'Saint-Denis',
      guestCount: 80,
      message: MESSAGE,
    });
    expect(
      db.data.eventProviders.find((l) => l.eventId === BIRTHDAY && l.providerId === PROVIDER_ID),
    ).toMatchObject({ quoteRequestId: request.id });
  });

  it('« Ajuster pour ce prestataire » : pour cette demande seulement, l’événement ne change pas', async () => {
    const { db } = await open({
      userId: DEMO_CLIENT_ID,
      url: `/prestataires/${SLUG}/demande?evenement=${BIRTHDAY}`,
      prepare: freeOn(BIRTHDAY),
    });
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Ajuster pour ce prestataire' }),
    );
    expect(screen.getByLabelText('Invités concernés')).toHaveProp('value', '80');
    await type('Invités concernés', '60');
    await type('Budget min (€)', '900');
    await type('Budget max (€)', '500');
    await press('Valider');
    expect(
      await screen.findByText('Le budget maximum doit être supérieur au minimum'),
    ).toBeOnTheScreen();
    await type('Budget min (€)', '400');
    await press('Valider');
    expect(
      await screen.findByText(/^Pour cette demande : 60 invités · budget 400\s€ à 500\s€$/),
    ).toBeOnTheScreen();
    expect(screen.queryByLabelText('Invités concernés')).toBeNull();

    await press('Continuer');
    await press('Envoyer ma demande');
    expect(await screen.findByText('Demande envoyée !')).toBeOnTheScreen();
    expect(screen.getByText(/ · 60 invités · budget 400\s€ à 500\s€$/)).toBeOnTheScreen();
    expect(db.data.quoteRequests.at(-1)).toMatchObject({
      guestCount: 60,
      budgetMin: 40_000,
      budgetMax: 50_000,
    });
    expect(db.data.events.find((e) => e.id === BIRTHDAY)?.guestCount).toBe(80);
  });

  it('une idée de précision s’ajoute au message, avant la phrase de fin, puis disparaît', async () => {
    await open({
      userId: DEMO_CLIENT_ID,
      url: `/prestataires/${SLUG}/demande?evenement=${BIRTHDAY}`,
      prepare: freeOn(BIRTHDAY),
    });
    await screen.findByTestId('event-summary');
    await press('Continuer');
    await press('Ajouter au message : Horaires');
    expect(screen.getByLabelText('Ton message').props.value).toMatch(
      /Horaires : \n\nPourriez-vous nous envoyer un devis \? Merci !$/,
    );
    expect(screen.queryByRole('button', { name: 'Ajouter au message : Horaires' })).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Ajouter au message : Nom de la salle' }),
    ).toBeOnTheScreen();
  });

  it('demande déjà en cours pour cet événement : pas de deuxième envoi, lien vers la demande', async () => {
    const { db } = await open({
      userId: DEMO_CLIENT_ID,
      url: `/prestataires/${SLUG}/demande?evenement=${WEDDING}`,
    });
    expect(
      await screen.findByText(/^Tu as déjà une demande en cours auprès de Saveurs de Dakar/),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('link', { name: 'Voir la demande' }));
    const link = db.data.eventProviders.find(
      (l) => l.eventId === WEDDING && l.providerId === PROVIDER_ID,
    )!;
    expect(screen).toHavePathname(`/demande/${link.quoteRequestId}`);
  });

  it('sans événement dans l’adresse : choix parmi les événements à venir, jour pris signalé', async () => {
    await open({ userId: DEMO_CLIENT_ID, prepare: busyOn(BIRTHDAY) });
    // Le plus proche est présélectionné ; aujourd'hui et le passé ne sont pas proposés.
    expect(
      await screen.findByRole('radio', { name: /^Mariage de Aïssatou, /, checked: true }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: /^Les 60 ans de maman/ })).toBeNull();
    await fireEvent.press(
      await screen.findByRole('radio', { name: /^Anniversaire 30 ans, .*Pas libre ce jour-là$/ }),
    );
    expect(await screen.findByText(/^Saveurs de Dakar n’est pas disponible le /)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeDisabled();
  });

  it('part de la formule choisie sur le profil (?formule=)', async () => {
    const ctx = demoApi();
    const details = await ctx.api.getProviderBySlug(SLUG);
    const offering = details.offerings.filter((o) => o.isActive).at(-1)!;
    await open({
      userId: DEMO_CLIENT_ID,
      url: `/prestataires/${SLUG}/demande?evenement=${BIRTHDAY}&formule=${offering.id}`,
    });
    await screen.findByTestId('event-summary');
    await press('Continuer');
    expect(
      await screen.findByRole('radio', { name: new RegExp(`^${offering.title}`), checked: true }),
    ).toBeOnTheScreen();
  });

  it('renvoie un prestataire connecté sur son tableau de bord (comptes séparés)', async () => {
    await open({ userId: DEMO_PROVIDER_ID });
    expect(screen).toHavePathname('/pro');
  });
});
