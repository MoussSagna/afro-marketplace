import { DEMO_NEW_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';
import ProLayout from '../../../../app/pro/_layout';
import ProOfferingRoute from '../../../../app/pro/formules/[id]';
import ProOnboardingRoute from '../../../../app/pro/inscription';
import DashboardTab from '../../../../app/pro/(tabs)/index';
import ProProfileTab from '../../../../app/pro/(tabs)/profil';
import { photoUrl, pickPhotos } from '@/lib/pickPhotos';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { ProTabsLayout } from '../ProTabsLayout';
import { resumeStep } from './onboardingSteps';

jest.mock('@/lib/pickPhotos', () => ({ pickPhotos: jest.fn(), photoUrl: jest.fn() }));

const Empty = () => null;
const routes = {
  'pro/_layout': ProLayout,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': DashboardTab,
  'pro/(tabs)/demandes': Empty,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': ProProfileTab,
  'pro/formules/[id]': ProOfferingRoute,
  'pro/inscription': ProOnboardingRoute,
};

type Profile = MockDb['data']['providers'][number];
const profileOf = (db: MockDb) => db.data.providers.find((p) => p.userId === DEMO_NEW_PROVIDER_ID)!;
const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const next = () => press('Continuer');
const photo = (n: number) => ({ uri: `file:///${n}.jpg`, width: 100, height: 100 });

/** Khadija, avec un brouillon tout neuf (modifié par `patch`), arrive par `initialUrl`. */
async function open(patch: Partial<Profile> = {}, initialUrl = '/pro/inscription') {
  const ctx = demoApi();
  const user = ctx.db.data.users.find((u) => u.id === DEMO_NEW_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await ctx.api.startProviderOnboarding();
  ctx.db.update(() => void Object.assign(profileOf(ctx.db), patch));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx;
}

beforeEach(() => {
  jest.mocked(photoUrl).mockImplementation(async ({ uri }) => uri);
});
afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('Inscription d’un prestataire', () => {
  it('de la première étape à l’envoi en validation', async () => {
    jest.mocked(pickPhotos).mockResolvedValue([photo(1), photo(2), photo(3)]);
    const { db } = await open();

    expect(await screen.findByText('Qui es-tu ?')).toBeOnTheScreen();
    expect(screen.getByText('Étape 1 sur 8')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Nom commercial'), 'K');
    await next();
    expect(screen.getByText('Le nom commercial est trop court')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Nom commercial'), 'Khadija Henné');
    await next();

    expect(await screen.findByText('Ce que tu proposes')).toBeOnTheScreen();
    await next();
    expect(screen.getByText('Choisis au moins une catégorie')).toBeOnTheScreen();
    const category = db.data.categories[0]!;
    await fireEvent.press(await screen.findByRole('button', { name: category.name }));
    if (profileOf(db).languages.length === 0) await press('Français');
    await next();

    expect(await screen.findByText('Où interviens-tu ?')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Ville'), 'Montreuil');
    await fireEvent.changeText(screen.getByLabelText('Code postal'), '93100');
    await next();

    expect(await screen.findByText('Présentation et photos')).toBeOnTheScreen();
    await press('Ajouter des photos');
    expect(await screen.findByText('3 / 20 photos')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Présente-toi'), 'Henné traditionnel.');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continuer' })).toBeEnabled());
    await next();

    expect(await screen.findByText('Tes formules')).toBeOnTheScreen();
    await press('Ajouter une formule');
    await fireEvent.changeText(await screen.findByLabelText('Titre de la formule'), 'Henné mariée');
    await press('Sur devis');
    await press('Enregistrer la formule');
    expect(await screen.findByText('Henné mariée')).toBeOnTheScreen();
    expect(screen).toHavePathname('/pro/inscription');
    await next();

    expect(await screen.findByText('Tes disponibilités')).toBeOnTheScreen();
    await next();
    expect(await screen.findByText('Conditions d’annulation')).toBeOnTheScreen();
    await next();

    expect(await screen.findByText('Dernière vérification')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Au moins 3 photos : fait' })).toBeOnTheScreen();
    await press('Envoyer mon profil en validation');
    expect(await screen.findByText('Ton profil est envoyé !')).toBeOnTheScreen();
    expect(profileOf(db)).toMatchObject({
      status: 'pending_review',
      displayName: 'Khadija Henné',
      categoryIds: [category.id],
      city: 'Montreuil',
      bio: 'Henné traditionnel.',
    });

    await press('Voir mon profil');
    expect(await screen.findByText('Mon profil')).toBeOnTheScreen();
    expect(screen).toHavePathname('/pro/profil');
  });

  it('reprend à l’étape enregistrée depuis le tableau de bord ; quitter y ramène', async () => {
    await open({ onboardingStep: 3 }, '/pro');
    await fireEvent.press(await screen.findByRole('button', { name: 'Terminer mon inscription' }));
    expect(await screen.findByText('Où interviens-tu ?')).toBeOnTheScreen();
    await press('Étape précédente');
    expect(await screen.findByText('Ce que tu proposes')).toBeOnTheScreen();
    await press('Quitter');
    expect(screen).toHavePathname('/pro');
  });

  it('récapitulatif incomplet : pas d’envoi, et chaque manque ouvre son étape', async () => {
    await open({ onboardingStep: 8 });
    expect(await screen.findByText('Dernière vérification')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Envoyer mon profil en validation' })).toBeDisabled();
    await press('Au moins une formule active : à compléter');
    expect(await screen.findByText('Tes formules')).toBeOnTheScreen();
  });

  it('corrections demandées : la raison est rappelée', async () => {
    await open({
      status: 'changes_requested',
      rejectionReason: 'Photos trop sombres.',
      onboardingStep: 8,
    });
    expect(
      await screen.findByText('Corrections demandées : Photos trop sombres.'),
    ).toBeOnTheScreen();
  });

  it('« retour » d’Android recule d’une étape', async () => {
    const listen = jest.spyOn(BackHandler, 'addEventListener');
    await open({ onboardingStep: 2 });
    await screen.findByText('Ce que tu proposes');
    const back = listen.mock.calls.filter(([event]) => event === 'hardwareBackPress').at(-1)![1];
    await act(async () => void back({} as never));
    expect(await screen.findByText('Qui es-tu ?')).toBeOnTheScreen();
  });

  it('un profil déjà en ligne : l’inscription est fermée', async () => {
    await open({ status: 'published' });
    expect(await screen.findByText('Ton inscription est terminée')).toBeOnTheScreen();
  });

  it('l’étape enregistrée est ramenée entre 1 et le récapitulatif', () => {
    expect([0, 1, 5, 8, 12].map(resumeStep)).toEqual([1, 1, 5, 8, 8]);
  });
});
