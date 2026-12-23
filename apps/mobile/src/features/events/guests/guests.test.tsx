import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Linking } from 'react-native';
import EventDetailRoute from '../../../../app/evenements/[eventId]/index';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';

const mockShareCsv = jest.fn(() => Promise.resolve());
jest.mock('@/lib/shareCsv', () => ({
  shareCsv: (...args: unknown[]) => (mockShareCsv as jest.Mock)(...args),
}));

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
/** Le bouton du formulaire : la barre du bas de l'écran (après, dans l'arbre) en a un du même nom. */
const submitForm = () =>
  fireEvent.press(screen.getAllByRole('button', { name: 'Ajouter un invité' })[0]!);
const type = (label: string, value: string) =>
  fireEvent.changeText(screen.getByLabelText(label), value);
const lastToast = () => useToastStore.getState().toasts[0];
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
    expect(screen.getByRole('button', { name: 'Ajouter un invité' })).toBeOnTheScreen();
  });

  it('ajoute un invité : champs obligatoires, groupe proposé, accompagnants et réponse', async () => {
    const { db } = await openGuests();
    await screen.findByRole('button', { name: 'Invités : 14' });
    await press('Ajouter un invité');
    await submitForm();
    expect(await screen.findByText('Indique le prénom de l’invité')).toBeOnTheScreen();
    expect(screen.getByRole('alert')).toHaveTextContent('Vérifie les champs en rouge.');

    await type('Prénom', 'Awa');
    await type('Nom', 'Cissé');
    await type('Groupe (facultatif)', 'coll');
    await press('Collègues');
    expect(screen.getByLabelText('Groupe (facultatif)').props.value).toBe('Collègues');
    await press('Accompagnants : un de plus');
    await press('Enfants : un de plus');
    await press('Enfants : un de plus');
    await press('Enfants : un de moins');
    await press('Confirmé');
    await submitForm();
    await waitFor(() => expect(lastToast()?.title).toBe('Invité ajouté'));
    expect(lastToast()?.description).toBe('Awa Cissé est dans ta liste.');
    expect(screen.queryByLabelText('Prénom')).toBeNull();
    expect(screen.getByRole('button', { name: 'Invités : 15' })).toBeOnTheScreen();
    expect(db.data.eventGuests.find((g) => g.lastName === 'Cissé')).toMatchObject({
      group: 'Collègues',
      companions: 1,
      children: 1,
      status: 'confirmed',
    });
  });

  it('doublons : le même numéro bloque, le même nom avertit seulement', async () => {
    const { db } = await openGuests();
    await screen.findByRole('button', { name: 'Invités : 14' });
    await press('Ajouter un invité');
    await type('Prénom', 'fatou');
    await type('Nom', 'SOW');
    await type('Téléphone (facultatif)', '+33 7 81 44 02 13');
    await submitForm();
    expect(await screen.findByText('Ce numéro est déjà celui de Fatou Sow')).toBeOnTheScreen();

    await type('Téléphone (facultatif)', '');
    await submitForm();
    expect(await screen.findByText(/^Fatou Sow est déjà dans ta liste/)).toBeOnTheScreen();
    expect(db.data.eventGuests).toHaveLength(14);
    // Changer le nom retire l'avertissement ; le remettre le garde.
    await type('Prénom', 'Fatim');
    expect(screen.queryByRole('button', { name: 'Ajouter quand même' })).toBeNull();
    await type('Prénom', 'fatou');
    await press('Ajouter quand même');
    await waitFor(() => expect(db.data.eventGuests).toHaveLength(15));
  });

  it('modifie un invité depuis sa fiche ; une erreur du serveur reste dans le formulaire', async () => {
    const { api, db } = await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: /^Fatou Sow, En attente/ }));
    await press('Modifier les informations');
    expect(screen.getByLabelText('Prénom').props.value).toBe('Fatou');
    await type('Alimentation ou commentaire (facultatif)', 'Végétarienne');

    const update = jest.spyOn(api, 'updateEventGuest').mockRejectedValueOnce(new Error('réseau'));
    await press('Enregistrer');
    expect(await screen.findByText(/^Invité non enregistré\./)).toBeOnTheScreen();
    await press('Enregistrer');
    await waitFor(() => expect(lastToast()?.title).toBe('Invité modifié'));
    expect(update).toHaveBeenCalledTimes(2);
    expect(db.data.eventGuests.find((g) => g.lastName === 'Sow')!.notes).toBe('Végétarienne');
    // La fiche suivante s'ouvre bien sur ses informations, pas sur le formulaire.
    await press(/^Didier Zoungrana/);
    expect(screen.getByRole('button', { name: 'Modifier les informations' })).toBeOnTheScreen();
  });

  it('supprime un invité après confirmation', async () => {
    const { api, db } = await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: /^Didier Zoungrana/ }));
    await press('Supprimer l’invité');
    expect(screen.getByText(/retirer « Didier Zoungrana » de ta liste/)).toBeOnTheScreen();
    expect(screen.getByText(/^Ses accompagnants et ses enfants/)).toBeOnTheScreen();
    await press('Annuler');
    expect(screen.getByRole('button', { name: 'Modifier les informations' })).toBeOnTheScreen();

    await press('Supprimer l’invité');
    jest.spyOn(api, 'deleteEventGuests').mockRejectedValueOnce(new Error('réseau'));
    await press('Supprimer');
    expect(await screen.findByText(/^Suppression impossible\./)).toBeOnTheScreen();
    await press('Supprimer');
    await waitFor(() => expect(lastToast()?.title).toBe('Invité supprimé'));
    expect(db.data.eventGuests).toHaveLength(13);
    expect(cards()).not.toContain('Didier Zoungrana');
  });

  it('sélection : cocher, changer la réponse de plusieurs invités, puis les supprimer', async () => {
    const { api, db } = await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: 'Sélectionner' }));
    expect(screen.getByText('Touche les invités à sélectionner')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Changer la réponse' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('checkbox', { name: /^Fatou Sow/ }));
    await fireEvent.press(screen.getByRole('checkbox', { name: /^Rokhaya Sy/ }));
    expect(screen.getByRole('checkbox', { name: /^Fatou Sow/ })).toBeChecked();
    expect(screen.getByText('2 sélectionnés')).toBeOnTheScreen();

    await press('Changer la réponse');
    jest.spyOn(api, 'setEventGuestsStatus').mockRejectedValueOnce(new Error('réseau'));
    await press('Confirmé');
    expect(await screen.findByText(/^Réponse non enregistrée\./)).toBeOnTheScreen();
    await press('Confirmé');
    await waitFor(() => expect(lastToast()?.title).toBe('Réponses enregistrées'));
    expect(lastToast()?.description).toBe('2 invités : « Confirmé ».');
    const statusOf = (name: string) => db.data.eventGuests.find((g) => g.lastName === name)!.status;
    expect([statusOf('Sow'), statusOf('Sy')]).toEqual(['confirmed', 'confirmed']);

    await press('Supprimer');
    expect(screen.getByText('Supprimer 2 invités ?')).toBeOnTheScreen();
    expect(screen.getByText(/Fatou Sow, Rokhaya Sy\.$/)).toBeOnTheScreen();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Supprimer' }).at(-1)!);
    await waitFor(() => expect(lastToast()?.title).toBe('2 invités supprimés'));
    expect(db.data.eventGuests).toHaveLength(12);
    // La liste est revenue à la normale.
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Ajouter un invité' })).toBeOnTheScreen();
  });

  it('« Tout sélectionner » suit les filtres ; filtrer ou changer d’onglet décoche', async () => {
    await openGuests();
    await fireEvent.changeText(await screen.findByLabelText('Rechercher un invité'), 'gmail');
    await press('Sélectionner');
    await press('Tout sélectionner');
    const count = cards().length;
    expect(screen.getByText(`${count} sélectionnés`)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Tout désélectionner' })).toBeOnTheScreen();
    await press('Effacer la recherche');
    expect(screen.getByText('Touche les invités à sélectionner')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('tab', { name: 'Budget' }));
    await fireEvent.press(screen.getByRole('tab', { name: 'Invités' }));
    expect(await screen.findByRole('button', { name: 'Sélectionner' })).toBeOnTheScreen();
  });

  it('export CSV : la liste affichée, ou la sélection ; un échec est dit', async () => {
    await openGuests();
    await fireEvent.press(await screen.findByRole('button', { name: 'Trier et filtrer' }));
    await press('Collègues');
    await press('Exporter les 2 invités en CSV');
    expect(mockShareCsv).toHaveBeenCalledWith(
      'invites-mariage-de-aissatou.csv',
      expect.stringMatching(/^Prénom;Nom;.*\r?\nIbrahim;Traoré;.*\r?\nDidier;Zoungrana;/),
    );
    mockShareCsv.mockRejectedValueOnce(new Error('indisponible'));
    await press('Exporter les 2 invités en CSV');
    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être partagé/);
    await press('Voir la liste');

    await press('Sélectionner');
    await fireEvent.press(screen.getByRole('checkbox', { name: /^Didier/ }));
    await press('Exporter la sélection en CSV');
    expect(mockShareCsv).toHaveBeenLastCalledWith(
      'invites-mariage-de-aissatou-selection.csv',
      expect.not.stringContaining('Ibrahim'),
    );
  });
});
