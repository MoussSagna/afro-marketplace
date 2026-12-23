import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Linking } from 'react-native';
import EventDetailRoute from '../../../../app/evenements/[eventId]/index';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';

/*
 * L'onglet « Invités » de « Mon événement » (M-17), sur les 14 invités de démo du mariage.
 */
const WEDDING = 'evt-mariage-aissatou';

async function openGuests(prepare?: (data: MockDb['data']) => void) {
  const ctx = demoApi();
  if (prepare) ctx.db.update(prepare);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(
    { 'evenements/[eventId]/index': EventDetailRoute },
    { initialUrl: `/evenements/${WEDDING}`, wrapper: testProviders(ctx.api) },
  );
  await fireEvent.press(await screen.findByRole('tab', { name: 'Invités' }));
  return ctx;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const cards = () =>
  screen
    .queryAllByTestId('guest-card')
    .map((card) => (card.props.accessibilityLabel as string).split(',')[0]);

afterEach(() => {
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  jest.restoreAllMocks();
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Onglet Invités', () => {
  it('chiffres, personnes attendues et cartes triées par nom ; pas de barre « Demander les devis »', async () => {
    await openGuests();
    expect(await screen.findByRole('button', { name: 'Invités : 14' })).toBeSelected();
    expect(
      within(screen.getByTestId('expected-people')).getByText(/personnes attendues/),
    ).toBeOnTheScreen();
    expect(screen.getByText('150 invités prévus à la création')).toBeOnTheScreen();
    expect(screen.getByText(/^\+\d+ si les réponses en attente sont oui$/)).toBeOnTheScreen();
    expect(cards()).toHaveLength(14);
    expect(cards().at(-1)).toBe('Didier Zoungrana');
    expect(screen.queryByRole('button', { name: 'Demander les devis' })).toBeNull();
    expect(screen.getByText(/c’est toi qui notes les réponses/)).toBeOnTheScreen();
  });

  it('une case filtre la liste, la toucher encore remet tout le monde', async () => {
    await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: /^Déclinés : / }));
    expect(cards()).toContain('Didier Zoungrana');
    expect(cards()).not.toContain('Fatou Sow');
    expect(screen.getByText(/^\d invités sur 14 · Nom/)).toBeOnTheScreen();
    await press(/^Déclinés : /);
    expect(cards()).toHaveLength(14);
  });

  it('recherche sans accents ou par numéro ; aucun résultat : retirer les filtres', async () => {
    await openGuests();
    const field = await screen.findByLabelText('Rechercher un invité');
    await fireEvent.changeText(field, 'kevin');
    expect(cards()).toEqual(['Kévin Mensah']);
    await fireEvent.changeText(field, '0781');
    expect(cards()).toEqual(['Fatou Sow']);
    await fireEvent.changeText(field, 'zzz');
    expect(screen.getByText('Aucun invité ne correspond')).toBeOnTheScreen();
    await press('Retirer les filtres');
    expect(cards()).toHaveLength(14);
  });

  it('« Trier et filtrer » : un groupe et le tri par ajout récent', async () => {
    await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: 'Trier et filtrer' }));
    await press('Collègues');
    await press('Ajoutés récemment');
    await press('Voir la liste');
    expect(cards()).toHaveLength(2);
    expect(screen.getByText('2 invités sur 14 · Collègues · Ajoutés récemment')).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Trier et filtrer (filtres actifs)' }),
    ).toBeOnTheScreen();
  });

  it('la fiche : écrire, appeler, et noter la réponse en un toucher', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const { db } = await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: /^Fatou Sow, En attente/ }));
    await fireEvent.press(screen.getByRole('link', { name: 'Écrire à fatou.sow@outlook.fr' }));
    expect(openURL).toHaveBeenLastCalledWith('mailto:fatou.sow@outlook.fr');
    await fireEvent.press(screen.getByRole('link', { name: 'Appeler le 07 81 44 02 13' }));
    expect(openURL).toHaveBeenLastCalledWith('tel:0781440213');

    expect(screen.getByRole('button', { name: 'En attente' })).toBeSelected();
    await press('Confirmé');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirmé' })).toBeSelected());
    expect(db.data.eventGuests.find((g) => g.lastName === 'Sow')!.status).toBe('confirmed');
    // La carte et les chiffres suivent, sans recharger l'écran.
    expect(screen.getByRole('button', { name: /^Fatou Sow, Confirmé/ })).toBeOnTheScreen();
  });

  it('la fiche dit pourquoi : contact impossible à ouvrir, réponse non enregistrée', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no app'));
    const { api } = await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: /^Fatou Sow, En attente/ }));
    await fireEvent.press(screen.getByRole('link', { name: 'Appeler le 07 81 44 02 13' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Aucune application/);

    jest.spyOn(api, 'setEventGuestsStatus').mockRejectedValue(new Error('réseau'));
    await press('Décliné');
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(/^Réponse non enregistrée\./),
    );
    expect(screen.getByRole('button', { name: 'En attente' })).toBeSelected();
  });

  it('une longue liste arrive par paquets de 30', async () => {
    await openGuests((data) => {
      const model = data.eventGuests[0]!;
      for (let i = 0; i < 30; i += 1) {
        data.eventGuests.push({
          ...model,
          id: `gst-plus-${i}`,
          email: undefined,
          phone: undefined,
        });
      }
    });
    await fireEvent.press(await screen.findByRole('button', { name: 'Voir 14 de plus' }));
    expect(cards()).toHaveLength(44);
    expect(screen.queryByRole('button', { name: /de plus$/ })).toBeNull();
  });

  it('aucun invité : la liste vide l’explique', async () => {
    await openGuests((data) => {
      data.eventGuests = [];
    });
    expect(await screen.findByText('Aucun invité pour l’instant')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Rechercher un invité')).toBeNull();
  });
});
