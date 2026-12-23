import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Alert } from 'react-native';
import EventsTab from '../../../app/(tabs)/evenements';
import EventScreensLayout from '../../../app/evenements/_layout';
import EventDetailRoute from '../../../app/evenements/[eventId]/index';
import AddProviderRoute from '../../../app/evenements/[eventId]/ajouter';
import RequestQuotesRoute from '../../../app/evenements/[eventId]/devis';
import EditEventRoute from '../../../app/evenements/[eventId]/modifier';
import NewEventRoute from '../../../app/evenements/nouveau';
import ProviderProfileRoute from '../../../app/prestataires/[slug]/index';
import { isoDay, longDay, todayIso } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, mockGeoApi, testProviders } from '@/test/demoApi';
import { ClientTabsLayout } from '../navigation/ClientTabsLayout';
import { useTabBarStore } from '../navigation/tabBarStore';

const WEDDING = 'evt-mariage-aissatou';
const BIRTHDAY = 'evt-anniversaire-30-ans';
const PAST = 'evt-anniversaire-maman';
const PARTY = 'evt-soiree-amies';

/** La pile racine, comme app/_layout.tsx (la fiche prestataire s'ouvre par-dessus les onglets). */
function RootStack() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

const Empty = () => null;
const routes = {
  _layout: RootStack,
  '(tabs)/_layout': ClientTabsLayout,
  '(tabs)/index': Empty,
  '(tabs)/favoris': Empty,
  '(tabs)/messages': Empty,
  '(tabs)/compte': Empty,
  '(tabs)/evenements': EventsTab,
  // Les écrans d'un événement : par-dessus les onglets, sans la barre (app/evenements/).
  'evenements/_layout': EventScreensLayout,
  'evenements/nouveau': NewEventRoute,
  'evenements/[eventId]/index': EventDetailRoute,
  'evenements/[eventId]/modifier': EditEventRoute,
  'evenements/[eventId]/ajouter': AddProviderRoute,
  'evenements/[eventId]/devis': RequestQuotesRoute,
  'prestataires/[slug]/index': ProviderProfileRoute,
};

/** Ouvre l'app connectée (Aïssatou par défaut) sur une adresse, avec une base de démo neuve. */
async function open(initialUrl: string, userId = DEMO_CLIENT_ID, prepare?: (db: MockDb) => void) {
  const ctx = demoApi();
  prepare?.(ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === userId)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx;
}

/** « Mes événements », avec des dates sûres quel que soit le jour du test : un événement aujourd'hui. */
const openList = (change?: (data: MockDb['data']) => void) =>
  open('/evenements', DEMO_CLIENT_ID, (db) =>
    db.update((data) => {
      data.events.find((e) => e.id === PARTY)!.date = todayIso();
      change?.(data);
    }),
  );

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const lastToast = () => useToastStore.getState().toasts[0];

/** Le 14 du mois prochain : toujours dans le futur. */
function nextMonth14() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return isoDay(next.getFullYear(), next.getMonth(), 14);
}

afterEach(() => {
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  useTabBarStore.setState({ collapsed: false });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Mes événements', () => {
  it('liste les événements du client, avec l’onglet Événements actif', async () => {
    await open('/evenements');
    expect(await screen.findByRole('header', { name: 'Mes événements' })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Événements' })).toBeSelected();
    expect(screen.getByTestId('glass-tab-bar')).toBeOnTheScreen();
    const wedding = await screen.findByRole('link', { name: /^Mariage de Aïssatou, / });
    expect(wedding.props.accessibilityLabel).toMatch(/À venir, .*150 invités, Budget : 0\s€/);
    expect(screen.getByRole('link', { name: /^Anniversaire 30 ans, / })).toBeOnTheScreen();

    await fireEvent.press(wedding);
    expect(screen).toHavePathname(`/evenements/${WEDDING}`);
    expect(await screen.findByRole('header', { name: 'Mariage de Aïssatou' })).toBeOnTheScreen();
    // Consulter un événement : par-dessus les onglets, sans la barre ; « retour » revient à la liste.
    expect(screen.queryByTestId('glass-tab-bar')).toBeNull();
    await press('Retour');
    expect(screen).toHavePathname('/evenements');
    expect(screen.getByTestId('glass-tab-bar')).toBeOnTheScreen();
  });

  it('puces par période avec leur nombre, et tri : en cours, à venir, passés', async () => {
    await openList();
    const order = () =>
      screen.getAllByTestId(/^event-card-/).map((card) => card.props.testID as string);
    expect(await screen.findByRole('tab', { name: 'Tous (4)' })).toBeSelected();
    expect(order()).toEqual([PARTY, WEDDING, BIRTHDAY, PAST].map((id) => `event-card-${id}`));

    await fireEvent.press(screen.getByRole('tab', { name: 'Passés (1)' }));
    expect(order()).toEqual([`event-card-${PAST}`]);
    expect(screen.getByText(/^Budget final : /)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('tab', { name: 'En cours (1)' }));
    expect(order()).toEqual([`event-card-${PARTY}`]);
    expect(screen.getByRole('tab', { name: 'À venir (2)' })).not.toBeSelected();
  });

  it('recherche par nom ou ville, sans accents ; la fermer l’efface', async () => {
    await openList();
    await fireEvent.press(await screen.findByRole('button', { name: 'Rechercher un événement' }));
    const field = screen.getByLabelText('Rechercher un événement');
    await fireEvent.changeText(field, 'aissatou');
    expect(screen.getAllByTestId(/^event-card-/)).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'Tous (1)' })).toBeOnTheScreen();

    await fireEvent.changeText(field, 'zzz');
    expect(screen.getByText('Aucun événement trouvé')).toBeOnTheScreen();
    await press('Fermer la recherche');
    expect(screen.getAllByTestId(/^event-card-/)).toHaveLength(4);
  });

  it('budget d’une carte : dépassé, ou « Ajouter un budget » à l’étape Budget', async () => {
    await openList((data) => {
      const past = data.events.find((e) => e.id === PAST)!;
      past.date = isoDay(new Date().getFullYear() + 1, 0, 15);
      past.budgetAmount = 10_000;
    });
    expect(await screen.findByText(/^Dépassé · /)).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('link', { name: 'Ajouter un budget, Anniversaire 30 ans' }),
    );
    expect(await screen.findByText('Étape 4 sur 5')).toBeOnTheScreen();
  });

  it('menu « ⋮ » d’une carte : modifier, ou supprimer sans quitter la liste', async () => {
    const { db } = await openList();
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Options : Anniversaire 30 ans' }),
    );
    await press('Supprimer l’événement');
    expect(screen.getByText(/L’événement « Anniversaire 30 ans »/)).toBeOnTheScreen();
    await press('Supprimer');
    await waitFor(() => expect(screen.queryByTestId(`event-card-${BIRTHDAY}`)).toBeNull());
    expect(db.data.events.find((e) => e.id === BIRTHDAY)?.deletedAt).toBeDefined();
    expect(screen.getByRole('tab', { name: 'Tous (3)' })).toBeOnTheScreen();

    await press('Options : Mariage de Aïssatou');
    await press('Modifier l’événement');
    expect(screen).toHavePathname(`/evenements/${WEDDING}/modifier`);
  });

  it('sans événement : l’état vide illustré, puis « Créer mon événement »', async () => {
    await open('/evenements', DEMO_CLIENT_ID, (db) => {
      db.update((data) => {
        data.events = data.events.filter((e) => e.clientId !== DEMO_CLIENT_ID);
      });
    });
    expect(await screen.findByText('Aucun événement pour le moment')).toBeOnTheScreen();
    await press('Créer mon événement');
    expect(screen).toHavePathname('/evenements/nouveau');
    // Créer un événement : sans la barre d'onglets.
    expect(await screen.findByText('Étape 1 sur 5')).toBeOnTheScreen();
    expect(screen.queryByTestId('glass-tab-bar')).toBeNull();
  });

  it('sans compte : demande de se connecter', async () => {
    await renderRouter(routes, {
      initialUrl: '/evenements',
      wrapper: testProviders(demoApi().api),
    });
    expect(screen.getByText('Connecte-toi pour planifier tes événements.')).toBeOnTheScreen();
  });
});

/** Étape 2 : la date du 14 du mois prochain, dans le calendrier. */
async function pickDate(date: string) {
  await press(/^Date, /);
  await press('Mois suivant');
  await press(longDay(date, 'fr-FR'));
  await press('Valider la date');
}

/** Parcours complet jusqu'au récapitulatif (mariage à Lyon, 150 invités, budget passé). */
async function fillToRecap(date: string) {
  await fireEvent.press(await screen.findByRole('radio', { name: 'Mariage' }));
  await press('Continuer');
  await pickDate(date);
  await fireEvent.changeText(screen.getByLabelText('Ville'), 'Lyon');
  await fireEvent.changeText(screen.getByLabelText('Code postal'), '69001');
  await press('Continuer');
  await press('150');
  await press('Continuer');
  await press('Passer');
  await screen.findByRole('checkbox', { name: 'Traiteur & boissons', checked: true });
  await press('Continuer');
  await screen.findByRole('header', { name: 'Tout est bon ?' });
}

describe('Créer un événement', () => {
  it('5 étapes, récapitulatif, création, puis « Ton événement est prêt ! »', async () => {
    const { db } = await open('/evenements/nouveau');
    const date = nextMonth14();
    expect(await screen.findByText('Étape 1 sur 5')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Étape précédente' })).toBeNull();

    // Étape 1 : un type est obligatoire.
    await press('Continuer');
    expect(screen.getByText('Choisis un type d’événement')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Mariage' }));
    expect(screen.queryByText('Choisis un type d’événement')).toBeNull();
    await press('Continuer');

    // Étape 2 : le nom est proposé ; un message sous chaque champ incomplet.
    expect(screen.getByLabelText('Nom de l’événement')).toHaveProp('value', 'Mon mariage');
    await press('Continuer');
    expect(screen.getByText('Choisis la date de l’événement')).toBeOnTheScreen();
    expect(screen.getByText('Indique la ville de l’événement')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Nom de l’événement'), 'Mariage de Awa');
    await pickDate(date);
    await fireEvent.changeText(screen.getByLabelText('Ville'), 'Lyon');
    await fireEvent.changeText(screen.getByLabelText('Code postal'), '69001');
    await press('Continuer');

    // Étape 3 : raccourci, puis + 10. « Étape précédente » ne fait rien perdre.
    await press('100');
    await press('Plus 10 invités');
    expect(screen.getByLabelText('Nombre d’invités')).toHaveProp('value', '110');
    await press('Étape précédente');
    expect(screen.getByLabelText('Nom de l’événement')).toHaveProp('value', 'Mariage de Awa');
    await press('Continuer');
    await press('Continuer');

    // Étape 4 : le montant exact, et la fourchette vue par les prestataires.
    expect(screen.getByText('Étape 4 sur 5')).toBeOnTheScreen();
    expect(screen.getByRole('checkbox', { name: 'Je ne sais pas encore' })).toBeChecked();
    await fireEvent.changeText(screen.getByLabelText(/^Montant précis/), '200000');
    await press('Continuer');
    expect(screen.getByText('Indique un budget entre 0 et 100 000 €')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText(/^Montant précis/), '11000');
    expect(screen.getByText('10 000 – 20 000 €')).toBeOnTheScreen();
    expect(screen.getByText(/soit environ 100\s€ par invité/)).toBeOnTheScreen();
    await press('Continuer');

    // Étape 5 : les familles conseillées pour un mariage sont pré-cochées.
    expect(
      await screen.findByRole('checkbox', { name: 'Traiteur & boissons', checked: true }),
    ).toBeOnTheScreen();
    const services = screen.getByRole('checkbox', { name: 'Services événementiels' });
    expect(services).not.toBeChecked();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mode & tenues' }));
    await press('Continuer');

    // Récapitulatif : « Modifier » ouvre l'étape, « Continuer » y revient directement.
    expect(screen.getByText('Récapitulatif')).toBeOnTheScreen();
    expect(screen.getByText('Prestations (6)')).toBeOnTheScreen();
    await press('Modifier : Invités');
    await press('Plus 10 invités');
    await press('Continuer');
    expect(screen.getByText('120 invités')).toBeOnTheScreen();
    await press('Créer mon événement');

    expect(
      await screen.findByRole('header', { name: 'Ton événement est prêt !' }),
    ).toBeOnTheScreen();
    const created = db.data.events.find((e) => e.name === 'Mariage de Awa')!;
    expect(created).toMatchObject({
      type: 'wedding',
      date,
      city: 'Lyon',
      postalCode: '69001',
      guestCount: 120,
      budgetAmount: 1_100_000,
      clientId: DEMO_CLIENT_ID,
    });
    expect(created.desiredGroups).toHaveLength(6);
    expect(created.desiredGroups).not.toContain('cat-fashion');

    // « Trouver » ouvre l'ajout filtré sur la famille ; le retour revient ici.
    await press('Trouver : Traiteur & boissons');
    expect(screen).toHavePathname(`/evenements/${created.id}/ajouter`);
    await press('Retour');
    await press('Voir mon événement');
    expect(await screen.findByRole('header', { name: 'Mariage de Awa' })).toBeOnTheScreen();
    expect(screen).toHavePathname(`/evenements/${created.id}`);
  });

  it('changer de type change le nom et les prestations proposés, sauf s’ils ont été choisis', async () => {
    await open('/evenements/nouveau');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Mariage' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Soirée' }));
    await press('Continuer');
    expect(screen.getByLabelText('Nom de l’événement')).toHaveProp('value', 'Ma soirée');
    await fireEvent.changeText(screen.getByLabelText('Nom de l’événement'), 'La fête à Awa');
    await press('Étape précédente');
    await fireEvent.press(screen.getByRole('radio', { name: 'Anniversaire' }));
    await press('Continuer');
    expect(screen.getByLabelText('Nom de l’événement')).toHaveProp('value', 'La fête à Awa');
  });

  it('ville : choisir une commune remplit le code postal, sauf s’il y en a plusieurs', async () => {
    mockGeoApi();
    await open('/evenements/nouveau');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Mariage' }));
    await press('Continuer');
    await fireEvent.changeText(screen.getByLabelText('Ville'), 'mass');
    await fireEvent.press(await screen.findByRole('button', { name: 'Massy, Essonne (91)' }));
    expect(screen.getByLabelText('Ville')).toHaveProp('value', 'Massy');
    expect(screen.getByLabelText('Code postal')).toHaveProp('value', '91300');
    await fireEvent.changeText(screen.getByLabelText('Code postal'), '');
    await fireEvent.changeText(screen.getByLabelText('Ville'), 'pari');
    await fireEvent.press(await screen.findByRole('button', { name: 'Paris, Paris (75)' }));
    expect(screen.getByLabelText('Code postal')).toHaveProp('value', '');
  });

  it('budget : le curseur s’ajuste, « Je ne sais pas encore » efface puis retrouve le montant', async () => {
    await open('/evenements/nouveau');
    await fillToRecap(nextMonth14());
    expect(screen.getByText('Pas encore défini')).toBeOnTheScreen();
    await press('Modifier : Budget');
    const amount = () => screen.getByLabelText(/^Montant précis/);
    await fireEvent(screen.getByLabelText('Budget total'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(amount()).toHaveProp('value', '5500');
    // Au doigt : le milieu de la barre.
    const slider = screen.getByTestId('event-budget-slider');
    await fireEvent(slider, 'layout', { nativeEvent: { layout: { width: 295 } } });
    await fireEvent(slider, 'responderGrant', { nativeEvent: { locationX: 95 } });
    expect(amount()).toHaveProp('value', '10000');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Je ne sais pas encore' }));
    expect(amount()).toHaveProp('value', '');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Je ne sais pas encore' }));
    expect(amount()).toHaveProp('value', '10000');
  });

  it('quitter en cours de route demande confirmation ; sans réponse donnée, non', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await open('/evenements');
    await fireEvent.press(await screen.findByRole('button', { name: 'Créer mon événement' }));
    await screen.findByText('Étape 1 sur 5');
    await press('Quitter');
    expect(alert).not.toHaveBeenCalled();
    expect(screen).toHavePathname('/evenements');

    await press('Créer mon événement');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Mariage' }));
    await press('Quitter');
    expect(alert.mock.calls[0]?.[0]).toBe('Quitter la création ?');
    expect(screen).toHavePathname('/evenements/nouveau');
    await act(async () => alert.mock.calls[0]?.[2]?.find((b) => b.text === 'Quitter')?.onPress?.());
    expect(screen).toHavePathname('/evenements');
    alert.mockRestore();
  });
});

describe('Détail d’un événement', () => {
  it('bandeau, budget et 3 premiers prestataires dans la vue d’ensemble', async () => {
    await open(`/evenements/${WEDDING}`);
    expect(await screen.findByRole('header', { name: 'Mariage de Aïssatou' })).toBeOnTheScreen();
    expect(screen.getByText(/ · dans \d+ jours$/)).toBeOnTheScreen();
    expect(screen.getByText('Paris (75011)')).toBeOnTheScreen();
    expect(screen.getByText('150 invités prévus')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Vue d’ensemble' })).toBeSelected();
    expect(
      screen.getByRole('image', { name: /^Budget engagé : 0\s%, 0\s€ sur 15\s000\s€$/ }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Mes prestataires (4)' })).toBeOnTheScreen();
    expect(screen.getAllByTestId(/^event-provider-/)).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Demander les devis' })).toBeEnabled();

    await press('Voir tous les prestataires');
    expect(screen.getByRole('tab', { name: 'Prestataires' })).toBeSelected();
    expect(screen.getAllByTestId(/^event-provider-/)).toHaveLength(4);
    // « Ajouté » n'a pas de badge ; une demande envoyée en a un.
    expect(screen.queryByText('Ajouté')).toBeNull();
    expect(screen.getAllByText(/^Devis (demandé|reçu)$/).length).toBeGreaterThan(0);
  });

  it('le jour même : « aujourd’hui » dans le bandeau', async () => {
    await open(`/evenements/${BIRTHDAY}`, DEMO_CLIENT_ID, (db) =>
      db.update((data) => {
        data.events.find((e) => e.id === BIRTHDAY)!.date = todayIso();
      }),
    );
    expect(await screen.findByText(/ · aujourd’hui$/)).toBeOnTheScreen();
  });

  it('ouvre la fiche d’un prestataire en gardant l’événement (pour la demande de devis)', async () => {
    await open(`/evenements/${WEDDING}`);
    const card = within(await screen.findByTestId('event-provider-prov-saveurs-de-dakar'));
    await fireEvent.press(card.getByRole('link'));
    expect(screen).toHavePathname('/prestataires/saveurs-de-dakar');
    expect(screen).toHaveSearchParams({ slug: 'saveurs-de-dakar', evenement: WEDDING });
  });

  it('« À trouver » : une prestation souhaitée sans prestataire ouvre l’ajout, déjà filtré', async () => {
    await open(`/evenements/${WEDDING}`);
    await fireEvent.press(await screen.findByRole('link', { name: 'Trouver : Beauté & soins' }));
    expect(screen).toHavePathname(`/evenements/${WEDDING}/ajouter`);
    expect(screen).toHaveSearchParams({ eventId: WEDDING, categorie: 'beaute-soins' });
  });

  it('onglet Budget : devis accepté engagé, reste, détail et fourchette vue par les prestataires', async () => {
    await open(`/evenements/${PAST}`);
    await fireEvent.press(await screen.findByRole('button', { name: 'Voir le détail du budget' }));
    expect(screen.getByRole('tab', { name: 'Budget' })).toBeSelected();
    expect(screen.getByText('Reste')).toBeOnTheScreen();
    const line = within(await screen.findByTestId(/^budget-line-/));
    expect(line.getByText('Douceurs Créoles')).toBeOnTheScreen();
    expect(line.getByText('Engagé')).toBeOnTheScreen();
    expect(screen.getByText(/ne voient que la fourchette .*jamais ton montant/)).toBeOnTheScreen();
    expect(screen.queryByTestId(/^event-provider-/)).toBeNull();
  });

  it('budget dépassé : la jauge et le montant du dépassement', async () => {
    await open(`/evenements/${PAST}`, DEMO_CLIENT_ID, (db) =>
      db.update((data) => {
        data.events.find((e) => e.id === PAST)!.budgetAmount = 10_000;
      }),
    );
    expect(await screen.findByRole('image', { name: /, budget dépassé$/ })).toBeOnTheScreen();
    expect(screen.getByText('Dépassement')).toBeOnTheScreen();
    expect(screen.queryByText('Reste')).toBeNull();
  });

  it('sans montant : « Ajouter un budget » ouvre la modification à l’étape Budget', async () => {
    await open(`/evenements/${BIRTHDAY}`);
    expect(await screen.findByText('Pas encore de budget')).toBeOnTheScreen();
    await press('Ajouter un budget');
    expect(screen).toHavePathname(`/evenements/${BIRTHDAY}/modifier`);
    expect(await screen.findByText('Étape 4 sur 5')).toBeOnTheScreen();
  });

  it('retire un prestataire après confirmation', async () => {
    const { db } = await open(`/evenements/${BIRTHDAY}`);
    const before = db.data.eventProviders.filter((l) => l.eventId === BIRTHDAY).length;
    await fireEvent.press(await screen.findByRole('button', { name: /^Retirer DJ Makossa/ }));
    expect(screen.getByText('Retirer le prestataire ?')).toBeOnTheScreen();
    await press('Retirer');

    expect(await screen.findByRole('header', { name: 'Mes prestataires (2)' })).toBeOnTheScreen();
    expect(db.data.eventProviders.filter((l) => l.eventId === BIRTHDAY)).toHaveLength(before - 1);
    expect(lastToast()?.title).toBe('Prestataire retiré');
  });

  it('header dynamique : nom de l’événement, et Retour / Options toujours là', async () => {
    await open(`/evenements/${BIRTHDAY}`);
    expect(await screen.findByRole('header', { name: 'Anniversaire 30 ans' })).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('dynamic-header-title', { includeHiddenElements: true })).getByText(
        'Anniversaire 30 ans',
        { includeHiddenElements: true },
      ),
    ).toBeTruthy();
    const header = within(screen.getByTestId('dynamic-header'));
    for (const name of ['Retour', 'Options'])
      expect(header.getByRole('button', { name })).toBeOnTheScreen();
    // Le défilement ne casse rien, et les boutons agissent toujours.
    await fireEvent.scroll(screen.getByTestId('event-detail'), {
      nativeEvent: { contentOffset: { y: 400 } },
    });
    await fireEvent.press(header.getByRole('button', { name: 'Options' }));
    await fireEvent.press(
      within(screen.getByTestId('bottom-sheet-modal')).getByRole('button', {
        name: 'Modifier l’événement',
      }),
    );
    expect(screen).toHavePathname(`/evenements/${BIRTHDAY}/modifier`);
  });

  it('supprime l’événement, revient à la liste, et « Annuler » le restaure', async () => {
    const { db } = await open('/evenements');
    await fireEvent.press(await screen.findByRole('link', { name: /^Anniversaire 30 ans, / }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Options' }));
    await press('Supprimer l’événement');
    expect(screen.getByText('Supprimer l’événement ?')).toBeOnTheScreen();
    expect(screen.getByText(/Cette action est définitive/)).toBeOnTheScreen();
    await press('Supprimer');

    expect(await screen.findByRole('header', { name: 'Mes événements' })).toBeOnTheScreen();
    expect(screen).toHavePathname('/evenements');
    expect(screen.getByTestId('glass-tab-bar')).toBeOnTheScreen();
    expect(db.data.events.find((e) => e.id === BIRTHDAY)?.deletedAt).toBeDefined();
    // La liste restait montée sous le détail : elle doit oublier l'événement, sans autre action.
    await waitFor(() =>
      expect(screen.queryByRole('link', { name: /^Anniversaire 30 ans, / })).toBeNull(),
    );
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
    const toast = lastToast()!;
    expect(toast.title).toBe('Événement supprimé');

    await act(async () => toast.action!.onPress());
    await waitFor(() =>
      expect(db.data.events.find((e) => e.id === BIRTHDAY)?.deletedAt).toBeUndefined(),
    );
    await waitFor(() => expect(lastToast()?.title).toBe('Événement restauré'));
    expect(await screen.findByRole('link', { name: /^Anniversaire 30 ans, / })).toBeOnTheScreen();
  });

  it('affiche « Événement introuvable » pour une adresse inconnue', async () => {
    await open('/evenements/evt-inconnu');
    expect(await screen.findByText('Événement introuvable')).toBeOnTheScreen();
  });
});

describe('La date d’un événement (panneau du bas)', () => {
  it('n’est gardée qu’avec « Valider la date » ; fermer ne change rien', async () => {
    const date = nextMonth14();
    await open('/evenements/nouveau');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Mariage' }));
    await press('Continuer');
    await press('Date, Choisir une date');
    expect(screen.getByTestId('bottom-sheet-modal')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Date de l’événement' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Valider la date' })).toBeDisabled();

    await press('Mois suivant');
    await press(longDay(date, 'fr-FR'));
    await press('Fermer');
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
    expect(screen.getByRole('button', { name: 'Date, Choisir une date' })).toBeOnTheScreen();

    // On rouvre : le jour non validé est oublié.
    await press('Date, Choisir une date');
    expect(screen.getByRole('button', { name: 'Valider la date' })).toBeDisabled();
    await press('Mois suivant');
    await press(longDay(date, 'fr-FR'));
    await press('Valider la date');
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Date, Choisir une date' })).toBeNull();
    expect(screen.getByRole('button', { name: /^Date, .*14/ })).toBeOnTheScreen();
  });
});

describe('Modifier un événement', () => {
  it('reprend le parcours prérempli, avec la description, et enregistre', async () => {
    const { db } = await open(`/evenements/${BIRTHDAY}`);
    const before = db.data.events.find((e) => e.id === BIRTHDAY)!;
    await fireEvent.press(await screen.findByRole('button', { name: 'Modifier l’événement' }));
    expect(
      await screen.findByRole('radio', { name: 'Anniversaire', checked: true }),
    ).toBeOnTheScreen();
    await press('Continuer');
    expect(screen.getByLabelText('Nom de l’événement')).toHaveProp('value', 'Anniversaire 30 ans');
    await fireEvent.changeText(screen.getByLabelText('Nom de l’événement'), 'Mes 30 ans');
    await press('Continuer');
    await press('Continuer');
    await press('Continuer');
    await screen.findByRole('checkbox', { name: 'Traiteur & boissons' });
    await press('Continuer');
    await fireEvent.changeText(screen.getByLabelText('Description (facultative)'), 'Afro-chic');
    await press('Enregistrer les modifications');

    await waitFor(() =>
      expect(db.data.events.find((e) => e.id === BIRTHDAY)).toMatchObject({
        name: 'Mes 30 ans',
        description: 'Afro-chic',
        budgetAmount: before.budgetAmount,
        desiredGroups: before.desiredGroups,
      }),
    );
    expect(lastToast()?.title).toBe('Modifications enregistrées');
    await waitFor(() => expect(screen).toHavePathname(`/evenements/${BIRTHDAY}`));
  });
});

describe('Ajouter un prestataire', () => {
  it('« Ajouter » pour un nouveau prestataire, « Ajouté » pour ceux déjà dans l’événement', async () => {
    const { db } = await open(`/evenements/${BIRTHDAY}/ajouter`);
    expect(await screen.findByRole('header', { name: 'Ajouter un prestataire' })).toBeOnTheScreen();
    expect(
      await screen.findByRole('button', { name: 'Douceurs Créoles, déjà ajouté' }),
    ).toBeDisabled();

    const linked = new Set(
      db.data.eventProviders.filter((l) => l.eventId === BIRTHDAY).map((l) => l.providerId),
    );
    const candidate = db.data.providers.find(
      (p) => p.status === 'published' && !linked.has(p.id) && p.displayName === 'Saveurs de Dakar',
    )!;
    await press(`Ajouter ${candidate.displayName}`);
    expect(
      await screen.findByRole('button', { name: `${candidate.displayName}, déjà ajouté` }),
    ).toBeOnTheScreen();
    expect(
      db.data.eventProviders.some((l) => l.eventId === BIRTHDAY && l.providerId === candidate.id),
    ).toBe(true);
    expect(lastToast()?.title).toBe('Prestataire ajouté');
  });

  it('filtre par catégorie depuis « À trouver »', async () => {
    await open(`/evenements/${BIRTHDAY}/ajouter?categorie=traiteur-boissons`);
    expect(
      await screen.findByRole('button', { name: 'Traiteur & boissons', selected: true }),
    ).toBeOnTheScreen();
  });
});

describe('Demander les devis', () => {
  it('envoie une vraie demande de devis par prestataire coché', async () => {
    const { db } = await open(`/evenements/${BIRTHDAY}`);
    const requestsBefore = db.data.quoteRequests.length;
    await fireEvent.press(await screen.findByRole('button', { name: 'Demander les devis' }));
    expect(screen).toHavePathname(`/evenements/${BIRTHDAY}/devis`);
    expect(await screen.findByText('3 prestataires sélectionnés')).toBeOnTheScreen();
    // Décocher un prestataire.
    await fireEvent.press(screen.getByRole('checkbox', { name: /^Douceurs créoles/i }));
    expect(screen.getByText('2 prestataires sélectionnés')).toBeOnTheScreen();
    await press('Tout sélectionner');
    expect(screen.getByText('3 prestataires sélectionnés')).toBeOnTheScreen();
    await press('Tout désélectionner');
    expect(screen.getByRole('button', { name: 'Envoyer les demandes de devis' })).toBeDisabled();
    await press('Tout sélectionner');

    await press('Envoyer les demandes de devis');
    await screen.findByRole('header', { name: 'Anniversaire 30 ans' });
    const links = db.data.eventProviders.filter((l) => l.eventId === BIRTHDAY);
    const sent = links.filter((l) => l.quoteRequestId).length;
    expect(db.data.quoteRequests.length - requestsBefore).toBe(sent);
    expect(sent).toBeGreaterThan(0);
    expect(lastToast()?.title).toMatch(/Demandes? de devis envoyées?|Aucune demande envoyée/);
  });
});

describe('Ajouter à un événement (fiche prestataire)', () => {
  it('ajoute le prestataire à un événement depuis le panneau', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar');
    const provider = db.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    // Saveurs de Dakar est déjà dans le mariage, pas dans l'anniversaire.
    expect(
      await screen.findByRole('button', { name: 'Déjà dans Mariage de Aïssatou' }),
    ).toBeDisabled();
    await press('Ajouter à Anniversaire 30 ans');
    expect(
      await screen.findByRole('button', { name: 'Déjà dans Anniversaire 30 ans' }),
    ).toBeOnTheScreen();
    expect(
      db.data.eventProviders.some((l) => l.eventId === BIRTHDAY && l.providerId === provider.id),
    ).toBe(true);
  });

  it('« Nouvel événement » ouvre le formulaire avec le prestataire', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar');
    const provider = db.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    await press('Nouvel événement');
    expect(screen).toHavePathname('/evenements/nouveau');
    expect(screen).toHaveSearchParams({
      prestataire: provider.id,
      retour: '/prestataires/saveurs-de-dakar',
    });
  });

  it('le panneau : sous-titre, et pour chaque événement type, date, ville, invités, prestataires', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar');
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    expect(
      screen.getByText('Choisis l’événement auquel tu veux associer ce prestataire.'),
    ).toBeOnTheScreen();
    const birthday = db.data.events.find((e) => e.id === BIRTHDAY)!;
    const card = await screen.findByRole('button', { name: 'Ajouter à Anniversaire 30 ans' });
    expect(card.props.accessibilityHint).toMatch(
      new RegExp(
        `^Anniversaire, .+, ${birthday.city}, ${birthday.guestCount} invités, \\d+ prestataires?$`,
      ),
    );
    expect(screen.getByRole('button', { name: 'Nouvel événement' })).toBeOnTheScreen();
  });

  it('toucher une carte ajoute le prestataire, puis le confirme dans le panneau', async () => {
    await open('/prestataires/saveurs-de-dakar');
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Ajouter à Anniversaire 30 ans' }),
    );
    expect(
      await screen.findByText('Saveurs de Dakar est ajouté à « Anniversaire 30 ans ».'),
    ).toBeOnTheScreen();
    expect(screen.getByRole('alert')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Déjà dans Anniversaire 30 ans' })).toBeDisabled();
  });

  it('si l’ajout échoue : le panneau reste ouvert et affiche la raison', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar');
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    const card = await screen.findByRole('button', { name: 'Ajouter à Anniversaire 30 ans' });
    // L'événement disparaît entre-temps (supprimé depuis un autre appareil) : l'API refuse l'ajout.
    db.update((data) => {
      data.events = data.events.filter((e) => e.id !== BIRTHDAY);
    });
    await fireEvent.press(card);
    expect(await screen.findByText('Ajout impossible')).toBeOnTheScreen();
    expect(screen.getByRole('alert')).toBeOnTheScreen();
    const provider = db.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
    expect(
      db.data.eventProviders.some((l) => l.eventId === BIRTHDAY && l.providerId === provider.id),
    ).toBe(false);
  });

  it('si les événements ne se chargent pas : « Réessayer »', async () => {
    const ctx = await open('/prestataires/saveurs-de-dakar');
    const listEvents = jest.spyOn(ctx.api, 'listEvents').mockRejectedValueOnce(new Error('réseau'));
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Réessayer' }));
    expect(
      await screen.findByRole('button', { name: 'Ajouter à Anniversaire 30 ans' }),
    ).toBeOnTheScreen();
    expect(listEvents).toHaveBeenCalledTimes(2);
  });

  it('sans événement : l’état vide, puis « Créer mon événement » ouvre le formulaire', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar', DEMO_CLIENT_ID, (mock) => {
      mock.update((data) => {
        data.events = data.events.filter((e) => e.clientId !== DEMO_CLIENT_ID);
      });
    });
    const provider = db.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    expect(await screen.findByText('Tu n’as pas encore d’événement')).toBeOnTheScreen();
    expect(
      screen.getByText('Crée ton premier événement pour y ajouter ce prestataire.'),
    ).toBeOnTheScreen();
    // Pas de doublon : le pied « Nouvel événement » disparaît quand il n'y a aucun événement.
    expect(screen.queryByRole('button', { name: 'Nouvel événement' })).toBeNull();
    await press('Créer mon événement');
    expect(screen).toHavePathname('/evenements/nouveau');
    expect(screen).toHaveSearchParams({
      prestataire: provider.id,
      retour: '/prestataires/saveurs-de-dakar',
    });
  });

  it('la croix ferme le panneau sans rien ajouter', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar');
    const before = db.data.eventProviders.length;
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    await screen.findByRole('button', { name: 'Ajouter à Anniversaire 30 ans' });
    await press('Fermer');
    expect(screen.queryByRole('button', { name: 'Ajouter à Anniversaire 30 ans' })).toBeNull();
    expect(db.data.eventProviders.length).toBe(before);
  });

  it('créer un événement depuis le panneau : retour sur la fiche, panneau rouvert, prestataire ajouté', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar');
    const provider = db.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
    const date = nextMonth14();
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter à un événement' }));
    await press('Nouvel événement');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Soirée' }));
    await press('Continuer');
    await fireEvent.changeText(screen.getByLabelText('Nom de l’événement'), 'Soirée de gala');
    await pickDate(date);
    await fireEvent.changeText(screen.getByLabelText('Ville'), 'Paris');
    await fireEvent.changeText(screen.getByLabelText('Code postal'), '75011');
    await press('Continuer');
    await fireEvent.changeText(screen.getByLabelText('Nombre d’invités'), '80');
    await press('Continuer');
    await press('Passer');
    await screen.findByRole('checkbox', { name: 'Traiteur & boissons', checked: true });
    await press('Continuer');
    await press('Créer mon événement');

    expect(
      await screen.findByText('« Soirée de gala » est créé, et Saveurs de Dakar y est ajouté.'),
    ).toBeOnTheScreen();
    expect(screen).toHavePathname('/prestataires/saveurs-de-dakar');
    expect(screen.getByRole('button', { name: 'Déjà dans Soirée de gala' })).toBeDisabled();
    const created = db.data.events.find((e) => e.name === 'Soirée de gala')!;
    expect(
      db.data.eventProviders.some((l) => l.eventId === created.id && l.providerId === provider.id),
    ).toBe(true);
  });
});
