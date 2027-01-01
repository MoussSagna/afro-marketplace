import { DEMO_CLIENT_ID, DEMO_PASSWORD, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Alert, Linking, type AlertButton } from 'react-native';
import AccountTab from '../../../app/(tabs)/compte';
import RequestsRoute from '../../../app/demandes';
import InfoRoute from '../../../app/mon-compte/informations';
import NotificationsRoute from '../../../app/mon-compte/notifications';
import PasswordRoute from '../../../app/mon-compte/mot-de-passe';
import { i18n } from '@/i18n';
import { useLanguageStore } from '@/i18n/languageStore';
import { resetDemoData } from '@/lib/demoData';
import { pickAvatar } from '@/lib/pickAvatar';
import { siteUrl } from '@/lib/site';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useThemeStore } from '@/theme/themeStore';
import { ClientTabsLayout } from '../navigation/ClientTabsLayout';
import { useTabBarStore } from '../navigation/tabBarStore';

jest.mock('@/lib/demoData', () => ({ resetDemoData: jest.fn(() => true) }));
jest.mock('@/lib/pickAvatar', () => ({ pickAvatar: jest.fn() }));

const Empty = () => null;
/** La pile racine, comme app/_layout.tsx : « Mes demandes » s'ouvre par-dessus les onglets. */
function RootStack() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

const routes = {
  '(tabs)/_layout': ClientTabsLayout,
  '(tabs)/index': Empty,
  demandes: RequestsRoute,
  reservations: Empty,
  'avis/index': Empty,
  '(tabs)/messages': Empty,
  '(tabs)/compte': AccountTab,
  'mon-compte/informations': InfoRoute,
  'mon-compte/notifications': NotificationsRoute,
  'mon-compte/mot-de-passe': PasswordRoute,
};

async function open(
  initialUrl: string,
  prepare?: (db: MockDb) => void,
  { withStack = false }: { withStack?: boolean } = {},
) {
  const ctx = demoApi();
  prepare?.(ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(withStack ? { _layout: RootStack, ...routes } : routes, {
    initialUrl,
    wrapper: testProviders(ctx.api),
  });
  return { ...ctx, user };
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

afterEach(async () => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  useThemeStore.setState({ preference: 'system' });
  useLanguageStore.setState({ preference: 'system' });
  await act(() => i18n.changeLanguage('fr'));
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('Compte (lot M12b)', () => {
  it('montre qui je suis, sans passage côté prestataire ; l’aide ouvre le site', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const { user } = await open('/compte');
    expect(await screen.findByText(user.email)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /pro$/ })).toBeNull();
    await press('Aide et FAQ');
    expect(openURL).toHaveBeenLastCalledWith(siteUrl('/faq'));
  });

  it('« Mes demandes » s’ouvre depuis Profil (plus un onglet), et « Retour » y revient', async () => {
    await open('/', undefined, { withStack: true });
    await fireEvent.press(screen.getByRole('tab', { name: 'Profil' }));
    expect(screen.queryByRole('tab', { name: 'Demandes' })).toBeNull();
    await press('Mes demandes');
    expect(screen).toHavePathname('/demandes');
    expect(await screen.findByRole('header', { name: 'Mes demandes' })).toBeOnTheScreen();
    await press('Retour');
    expect(screen).toHavePathname('/compte');
  });

  it.each([
    ['Mes réservations', '/reservations'],
    ['Mes avis', '/avis'],
  ])('« %s » s’ouvre depuis Profil', async (label, path) => {
    await open('/compte', undefined, { withStack: true });
    await press(label);
    expect(screen).toHavePathname(path);
  });

  it('Apparence : panneau du bas, thème appliqué dès le choix, « Terminé » ferme', async () => {
    await open('/compte');
    expect(screen.queryByRole('header', { name: 'Apparence' })).toBeNull();
    await press('Apparence, Système');
    expect(screen.getByRole('header', { name: 'Apparence' })).toBeOnTheScreen();
    expect(screen.getByText('Choisis le thème de l’application.')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: /^Système, / })).toBeChecked();

    await fireEvent.press(screen.getByRole('radio', { name: 'Sombre' }));
    // Appliqué tout de suite (aperçu derrière le panneau), et la ligne suit.
    expect(useThemeStore.getState().preference).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Sombre' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Apparence, Sombre' })).toBeOnTheScreen();

    await press('Terminé');
    expect(screen.queryByRole('header', { name: 'Apparence' })).toBeNull();
  });

  it('Langue : seulement les langues de l’app ; « Appliquer » change la langue, fermer ne change rien', async () => {
    await open('/compte');
    await press('Langue, Système');
    expect(screen.getByRole('header', { name: 'Langue' })).toBeOnTheScreen();
    expect(screen.getAllByRole('radio').map((r) => r.props.accessibilityLabel)).toEqual([
      'Français',
      'Anglais (English)',
      'Système, La langue de ton téléphone',
    ]);

    // Choisir sans valider, puis fermer : rien ne change.
    await fireEvent.press(screen.getByRole('radio', { name: 'Anglais (English)' }));
    expect(screen.getByRole('radio', { name: 'Anglais (English)' })).toBeChecked();
    expect(useLanguageStore.getState().preference).toBe('system');
    await press('Fermer');
    expect(screen.queryByRole('header', { name: 'Langue' })).toBeNull();
    expect(useLanguageStore.getState().preference).toBe('system');

    // On rouvre : le panneau repart du réglage actuel.
    await press('Langue, Système');
    expect(screen.getByRole('radio', { name: /^Système, / })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Anglais (English)' }));
    await press('Appliquer');
    expect(useLanguageStore.getState().preference).toBe('en');
    expect(await screen.findByRole('button', { name: 'Language, English' })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Language' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeOnTheScreen();
  });

  it('pages légales : panneau du bas, chaque lien ouvre le site', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await open('/compte');
    await press('CGU · Confidentialité · Mentions légales');
    expect(screen.getByRole('header', { name: 'Informations légales' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('link', { name: 'Confidentialité' }));
    expect(openURL).toHaveBeenCalledWith(siteUrl('/confidentialite'));
    expect(screen.queryByRole('header', { name: 'Informations légales' })).toBeNull();
  });

  it('affiche « Membre depuis » sous le nom, en français et en anglais', async () => {
    const { user } = await open('/compte', (db) => {
      db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!.createdAt = '2025-03-10T09:00:00.000Z';
    });
    expect(await screen.findByText('Membre depuis mars 2025')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: new RegExp(user.email) })).toBeOnTheScreen();
    await act(() => i18n.changeLanguage('en'));
    expect(await screen.findByText('Member since March 2025')).toBeOnTheScreen();
  });

  it('la ligne du profil ouvre « Mes informations »', async () => {
    const { user } = await open('/compte');
    await fireEvent.press(await screen.findByRole('button', { name: new RegExp(user.email) }));
    expect(screen).toHavePathname('/mon-compte/informations');
  });

  it('réinitialise les données de démo après confirmation', async () => {
    await open('/compte');
    await press('Réinitialiser les données de démo');
    expect(screen.getByText('Réinitialiser les données de démo ?')).toBeOnTheScreen();
    await press('Oui, réinitialiser');
    expect(resetDemoData).toHaveBeenCalled();
    expect(screen.getByText('Les données de démo sont comme au premier jour.')).toBeOnTheScreen();
    expect(useSessionStore.getState().user).not.toBeNull();
  });

  it('modifie mes informations (téléphone vérifié)', async () => {
    const { db } = await open('/compte');
    await press('Mes informations');
    const phone = await screen.findByLabelText('Téléphone (facultatif)');
    await fireEvent.changeText(screen.getByLabelText('Prénom'), 'Aïcha');
    await fireEvent.changeText(phone, '12');
    await press('Enregistrer');
    expect(screen.getByText('Numéro de téléphone invalide')).toBeOnTheScreen();

    await fireEvent.changeText(phone, '06 12 34 56 78');
    await press('Enregistrer');
    expect(await screen.findByText('C’est enregistré.')).toBeOnTheScreen();
    expect(db.data.users.find((u) => u.id === DEMO_CLIENT_ID)).toMatchObject({
      firstName: 'Aïcha',
      phone: '06 12 34 56 78',
    });
    expect(useSessionStore.getState().user?.firstName).toBe('Aïcha');
  });

  it('photo : aperçu, puis enregistrée avec « Enregistrer », puis retirée', async () => {
    const photo = 'data:image/jpeg;base64,AAAA';
    jest.mocked(pickAvatar).mockResolvedValueOnce(null).mockResolvedValueOnce(photo);
    const { db } = await open('/mon-compte/informations', (db) => {
      delete db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!.avatarUrl;
    });
    const saved = () => db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
    expect(screen.queryByRole('button', { name: 'Retirer la photo' })).toBeNull();

    // Photothèque fermée sans choisir : rien ne change.
    await press('Changer la photo');
    expect(screen.queryByText('Aperçu : enregistre pour garder la nouvelle photo.')).toBeNull();

    await press('Changer la photo');
    expect(
      await screen.findByText('Aperçu : enregistre pour garder la nouvelle photo.'),
    ).toBeOnTheScreen();
    expect(saved().avatarUrl).toBeUndefined();
    await press('Enregistrer');
    expect(await screen.findByText('C’est enregistré.')).toBeOnTheScreen();
    expect(saved().avatarUrl).toBe(photo);
    expect(useSessionStore.getState().user?.avatarUrl).toBe(photo);
    expect(screen.queryByText('Aperçu : enregistre pour garder la nouvelle photo.')).toBeNull();

    await press('Retirer la photo');
    await press('Enregistrer');
    await waitFor(() => expect(saved().avatarUrl).toBeUndefined());
    expect(useSessionStore.getState().user?.avatarUrl).toBeUndefined();
  });

  it('photo : message si l’image ne se lit pas', async () => {
    jest.mocked(pickAvatar).mockRejectedValueOnce(new Error('Image illisible'));
    await open('/mon-compte/informations');
    await fireEvent.press(await screen.findByRole('button', { name: 'Changer la photo' }));
    expect(
      await screen.findByText('Impossible de lire cette image. Essaie avec une autre.'),
    ).toBeOnTheScreen();
  });

  it('enregistre la ville, et la garde quand on enregistre autre chose', async () => {
    const { db } = await open('/mon-compte/informations');
    const city = await screen.findByLabelText('Ville (facultatif)');
    await fireEvent.changeText(city, 'x'.repeat(81));
    await press('Enregistrer');
    expect(screen.getByText('80 caractères maximum')).toBeOnTheScreen();

    await fireEvent.changeText(city, '  Montreuil ');
    await press('Enregistrer');
    expect(await screen.findByText('C’est enregistré.')).toBeOnTheScreen();
    const saved = () => db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
    expect(saved().city).toBe('Montreuil');
    expect(useSessionStore.getState().user?.city).toBe('Montreuil');

    // Les notifications repartent du compte enregistré : la ville n'est pas effacée.
    await act(() => screen.unmount());
    await open('/mon-compte/notifications');
    await press('Enregistrer');
    expect(await screen.findByText('C’est enregistré.')).toBeOnTheScreen();
    expect(saved().city).toBe('Montreuil');
  });

  it('règle les notifications', async () => {
    const { db } = await open('/mon-compte/notifications');
    const sms = await screen.findByLabelText('Nouveaux messages, SMS');
    const before = db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!.notificationPrefs.messages
      .sms;
    await fireEvent(sms, 'valueChange', !before);
    await press('Enregistrer');
    expect(await screen.findByText('C’est enregistré.')).toBeOnTheScreen();
    expect(db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!.notificationPrefs.messages.sms).toBe(
      !before,
    );
  });

  it('coupe le rappel du lundi (client) : par email seulement', async () => {
    const { db } = await open('/mon-compte/notifications');
    const email = await screen.findByLabelText('Rappel du lundi, Email');
    expect(email.props.value).toBe(true);
    expect(screen.queryByLabelText('Rappel du lundi, SMS')).toBeNull();
    await fireEvent(email, 'valueChange', false);
    await press('Enregistrer');
    expect(await screen.findByText('C’est enregistré.')).toBeOnTheScreen();
    expect(db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!.notificationPrefs.checklist).toEqual(
      { email: false, push: false, sms: false },
    );
  });

  it('un prestataire n’a pas de rappel du lundi', async () => {
    await open('/mon-compte/notifications', (db) =>
      db.update((data) => {
        data.users.find((u) => u.id === DEMO_CLIENT_ID)!.accountType = 'provider';
      }),
    );
    expect(await screen.findByLabelText('Nouveaux messages, SMS')).toBeOnTheScreen();
    expect(screen.queryByText('Rappel du lundi')).toBeNull();
  });

  it('refuse de supprimer le compte avec une réservation à venir', async () => {
    await open('/mon-compte/informations');
    await fireEvent.press(await screen.findByRole('button', { name: 'Supprimer mon compte' }));
    await press('Oui, supprimer');
    expect(
      await screen.findByText(
        'Tu as encore des réservations à venir : annule-les avant de supprimer ton compte.',
      ),
    ).toBeOnTheScreen();
    expect(useSessionStore.getState().user).not.toBeNull();
  });

  it('supprime le compte après confirmation, et déconnecte', async () => {
    const { db } = await open('/mon-compte/informations', (db) => {
      db.data.bookings = db.data.bookings.filter((b) => b.clientId !== DEMO_CLIENT_ID);
    });
    await fireEvent.press(await screen.findByRole('button', { name: 'Supprimer mon compte' }));
    expect(screen.getByText('Supprimer ton compte ?')).toBeOnTheScreen();
    await press('Garder mon compte');
    expect(screen.queryByText('Supprimer ton compte ?')).toBeNull();

    await press('Supprimer mon compte');
    await press('Oui, supprimer');
    await waitFor(() => expect(useSessionStore.getState().user).toBeNull());
    expect(db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!.status).toBe('deleted');
    expect(screen).toHavePathname('/');
  });
});

describe('Compte : mot de passe', () => {
  const credential = (db: MockDb) =>
    db.data.credentials.find((c) => c.userId === DEMO_CLIENT_ID)!.password;

  it('s’ouvre depuis le compte', async () => {
    await open('/compte');
    await press('Mot de passe');
    expect(screen).toHavePathname('/mon-compte/mot-de-passe');
    expect(await screen.findByLabelText('Mot de passe actuel')).toBeOnTheScreen();
  });

  it('refuse un mauvais mot de passe actuel, puis change le mot de passe', async () => {
    const { db } = await open('/mon-compte/mot-de-passe');
    const current = await screen.findByLabelText('Mot de passe actuel');
    const next = screen.getByLabelText('Nouveau mot de passe');
    const confirm = screen.getByLabelText('Confirme le nouveau mot de passe');

    // Règles et confirmation vérifiées avant l'envoi.
    await fireEvent.changeText(current, DEMO_PASSWORD);
    await fireEvent.changeText(next, 'court');
    await fireEvent.changeText(confirm, 'autre');
    await press('Modifier le mot de passe');
    expect(
      await screen.findByText('Les deux mots de passe ne sont pas identiques'),
    ).toBeOnTheScreen();
    expect(credential(db)).toBe(DEMO_PASSWORD);

    await fireEvent.changeText(current, 'PasLeBon1');
    await fireEvent.changeText(next, 'NouveauMdp2027');
    await fireEvent.changeText(confirm, 'NouveauMdp2027');
    expect(screen.getByText('Les deux mots de passe sont identiques')).toBeOnTheScreen();
    await press('Modifier le mot de passe');
    expect(await screen.findByText('Mot de passe actuel incorrect.')).toBeOnTheScreen();
    expect(credential(db)).toBe(DEMO_PASSWORD);

    await fireEvent.changeText(current, DEMO_PASSWORD);
    await press('Modifier le mot de passe');
    expect(await screen.findByText('Mot de passe modifié.')).toBeOnTheScreen();
    expect(credential(db)).toBe('NouveauMdp2027');
    // Le formulaire est vidé.
    expect(screen.getByLabelText('Mot de passe actuel').props.value).toBe('');
  });

  it('explique qu’un compte Google n’a pas de mot de passe', async () => {
    await open('/mon-compte/mot-de-passe', (db) => {
      db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!.authProvider = 'google';
    });
    expect(
      await screen.findByText(
        'Tu te connectes avec Google : ton compte Wenzee n’a pas de mot de passe à modifier.',
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByLabelText('Mot de passe actuel')).toBeNull();
  });
});

describe('Compte : notifications regroupées et départ sans enregistrer', () => {
  /** Simule le choix d'un bouton dans la dernière alerte affichée. */
  async function answerAlert(alert: jest.SpyInstance, text: string) {
    const buttons = alert.mock.lastCall?.[2] as AlertButton[];
    await act(async () => buttons.find((button) => button.text === text)!.onPress?.());
  }

  it('regroupe les sujets comme le site, et « Annuler » remet les valeurs enregistrées', async () => {
    await open('/mon-compte/notifications');
    for (const group of ['Messages', 'Demandes et réservations', 'Actualités']) {
      expect(await screen.findByRole('header', { name: group })).toBeOnTheScreen();
    }
    expect(
      screen.getByText('Confirmation, modification ou annulation, rappel avant l’événement.'),
    ).toBeOnTheScreen();
    const cancel = screen.getByRole('button', { name: 'Annuler' });
    expect(cancel).toBeDisabled();

    const sms = screen.getByLabelText('Réservations et rappels, SMS');
    const before = sms.props.value as boolean;
    await fireEvent(sms, 'valueChange', !before);
    expect(screen.getByLabelText('Réservations et rappels, SMS').props.value).toBe(!before);
    expect(cancel).toBeEnabled();
    await press('Annuler');
    expect(screen.getByLabelText('Réservations et rappels, SMS').props.value).toBe(before);
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeDisabled();
  });

  it('demande avant de quitter « Mes informations » modifiées ; « Rester » puis « Quitter »', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await open('/compte', undefined, { withStack: true });
    await press('Mes informations');
    await fireEvent.changeText(await screen.findByLabelText('Prénom'), 'Aïcha');
    await press('Retour');
    expect(alert).toHaveBeenCalledWith(
      'Quitter sans enregistrer ?',
      'Tes modifications seront perdues.',
      expect.any(Array),
    );
    await answerAlert(alert, 'Rester');
    expect(screen).toHavePathname('/mon-compte/informations');

    await press('Retour');
    await answerAlert(alert, 'Quitter');
    await waitFor(() => expect(screen).toHavePathname('/compte'));
    expect(useSessionStore.getState().user?.firstName).not.toBe('Aïcha');
  });

  it('ne demande rien une fois enregistré, même si le serveur a nettoyé la saisie', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await open('/compte', undefined, { withStack: true });
    await press('Mes informations');
    await fireEvent.changeText(await screen.findByLabelText('Ville (facultatif)'), '  Bobigny ');
    await press('Enregistrer');
    expect(await screen.findByText('C’est enregistré.')).toBeOnTheScreen();
    expect(screen.getByLabelText('Ville (facultatif)').props.value).toBe('Bobigny');
    await press('Retour');
    await waitFor(() => expect(screen).toHavePathname('/compte'));
    expect(alert).not.toHaveBeenCalled();
  });

  it('demande aussi avant de quitter un mot de passe à moitié saisi', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await open('/compte', undefined, { withStack: true });
    await press('Mot de passe');
    await fireEvent.changeText(await screen.findByLabelText('Mot de passe actuel'), 'abc');
    await press('Retour');
    expect(alert).toHaveBeenCalledTimes(1);
    await answerAlert(alert, 'Quitter');
    await waitFor(() => expect(screen).toHavePathname('/compte'));
  });
});
