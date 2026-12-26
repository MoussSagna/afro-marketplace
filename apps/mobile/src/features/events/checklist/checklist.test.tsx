import { ApiError } from '@afro/common';
import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import EventDetailRoute from '../../../../app/evenements/[eventId]/index';
import AddProviderRoute from '../../../../app/evenements/[eventId]/ajouter';
import { i18n } from '@/i18n';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';

/*
 * L'onglet « Checklist » (M-28). Démo : le mariage d'Aïssatou (dans 75 jours), liste proposée commencée il y a 10
 * jours et deux tâches ajoutées : 23 tâches, 7 faites (dont le budget et les invités, toutes seules), 1 en retard.
 */
const WEDDING = 'evt-mariage-aissatou';

async function openChecklist(prepare?: (data: MockDb['data']) => void, eventId = WEDDING) {
  // L'app compte les jours à partir d'aujourd'hui : la démo doit être à la même date.
  const ctx = demoApi({ now: () => new Date() });
  if (prepare) ctx.db.update(prepare);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(
    {
      'evenements/[eventId]/index': EventDetailRoute,
      'evenements/[eventId]/ajouter': AddProviderRoute,
      'evenements/[eventId]/modifier': () => null,
      'evenements/[eventId]/besoins/nouveau': () => null,
    },
    { initialUrl: `/evenements/${eventId}`, wrapper: testProviders(ctx.api) },
  );
  await fireEvent.press(await screen.findByRole('tab', { name: /^Checklist/ }));
  return ctx;
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const checkbox = (name: string) => screen.getByRole('checkbox', { name });
const progress = () => screen.getByTestId('checklist-progress').props.accessibilityLabel as string;
const stored = (db: MockDb, label: string) => db.data.eventTasks.find((t) => t.label === label);
const noChecklist = (data: MockDb['data']) => {
  data.eventChecklists = [];
  data.eventTasks = [];
};

afterEach(async () => {
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
  await i18n.changeLanguage('fr');
});

describe('Checklist : la liste', () => {
  it('progression, pastille de l’onglet et tâches rangées par échéance', async () => {
    await openChecklist();
    await screen.findByTestId('checklist-progress');
    expect(progress()).toMatch(
      /^Progression de la checklist : 30\s%, 7 sur 23 faites, 1 en retard, 3 à faire dans les 7 jours$/,
    );
    expect(screen.getByRole('tab', { name: 'Checklist, 4 à faire maintenant' })).toBeSelected();
    const late = within(screen.getByTestId('tasks-late'));
    expect(late.getByText('Goûter les menus avec les parents')).toBeOnTheScreen();
    expect(late.getByText(/^Prévu avant le .* · Moussa · Ajoutée par toi$/)).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('tasks-asap')).getByText('Conseillé 3 mois avant'),
    ).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('tasks-soon')).getByText('Envoyer les invitations'),
    ).toBeOnTheScreen();
  });

  it('cocher : la tâche passe dans « Faites », et on peut annuler', async () => {
    const { db } = await openChecklist();
    await screen.findByTestId('checklist-progress');
    await fireEvent.press(checkbox('Réserver le photographe'));
    await waitFor(() => expect(progress()).toContain('8 sur 23 faites'));
    expect(screen.queryByRole('checkbox', { name: 'Réserver le photographe' })).toBeNull();
    await waitFor(() => expect(stored(db, 'Réserver le photographe')?.done).toBe(true));

    await act(() => useToastStore.getState().toasts[0]!.action!.onPress());
    expect(
      await screen.findByRole('checkbox', { name: 'Réserver le photographe' }),
    ).not.toBeChecked();
    await waitFor(() => expect(stored(db, 'Réserver le photographe')).not.toHaveProperty('done'));
  });

  it('« Faites » : ce qui s’est coché tout seul dit pourquoi, et se décoche', async () => {
    const { db } = await openChecklist();
    await fireEvent.press(await screen.findByRole('radio', { name: 'Faites (7)' }));
    expect(button(/^Fixer ton budget, Budget renseigné/)).toBeOnTheScreen();
    expect(button(/^Réserver la salle, Cochée par toi/)).toBeOnTheScreen();
    await fireEvent.press(checkbox('Fixer ton budget'));
    expect(await screen.findByRole('radio', { name: 'Faites (6)' })).toBeOnTheScreen();
    await waitFor(() => expect(stored(db, 'Fixer ton budget')?.done).toBe(false));
  });

  it('refus du serveur : la case revient, avec un message', async () => {
    const { api } = await openChecklist();
    await screen.findByTestId('checklist-progress');
    jest.spyOn(api, 'setEventTaskDone').mockRejectedValue(new Error('réseau'));
    await fireEvent.press(checkbox('Faire le plan de table'));
    await waitFor(() =>
      expect(useToastStore.getState().toasts[0]?.title).toBe(
        'La tâche n’a pas pu être enregistrée',
      ),
    );
    await waitFor(() => expect(progress()).toContain('7 sur 23 faites'));
    expect(checkbox('Faire le plan de table')).not.toBeChecked();
  });

  it('en anglais : les tâches proposées sont traduites, pas celles du client', async () => {
    await openChecklist();
    await screen.findByTestId('checklist-progress');
    await act(() => i18n.changeLanguage('en'));
    expect(checkbox('Book the caterer')).toBeOnTheScreen();
    expect(checkbox('Goûter les menus avec les parents')).toBeOnTheScreen();
  });
});

describe('Checklist : une tâche', () => {
  const openTask = async (name: string) => {
    await screen.findByTestId('checklist-progress');
    await fireEvent.press(button(new RegExp(`^${name}`)));
    return within(screen.getByTestId('bottom-sheet-modal'));
  };

  it('chercher un prestataire : la recherche s’ouvre sur ce métier', async () => {
    await openChecklist();
    const sheet = await openTask('Réserver le photographe');
    expect(sheet.getByText('À faire dès que possible')).toBeOnTheScreen();
    expect(sheet.getByText(/dès que tu acceptes le devis d’un photographe/)).toBeOnTheScreen();
    expect(sheet.getByText('Personne pour l’instant')).toBeOnTheScreen();
    await fireEvent.press(button('Chercher un photographe'));
    expect(screen).toHavePathname(`/evenements/${WEDDING}/ajouter`);
    expect(await screen.findByRole('button', { name: 'Photographes' })).toBeSelected();
  });

  it('publier un besoin pour ce métier', async () => {
    await openChecklist();
    const sheet = await openTask('Commander le gâteau');
    await fireEvent.press(sheet.getByRole('button', { name: 'Publier un besoin' }));
    expect(screen).toHavePathname(`/evenements/${WEDDING}/besoins/nouveau`);
    expect(screen).toHaveSearchParams({ eventId: WEDDING, prestation: 'patisserie' });
  });

  it('une tâche qui se fait dans un autre onglet y mène', async () => {
    await openChecklist();
    await openTask('Envoyer les invitations');
    await fireEvent.press(button('Ouvrir la liste des invités'));
    expect(screen.getByRole('tab', { name: 'Invités' })).toBeSelected();
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
  });

  it('« C’est fait » ferme la fiche et coche la tâche', async () => {
    await openChecklist();
    await openTask('Goûter les menus');
    await fireEvent.press(button('C’est fait'));
    await waitFor(() => expect(progress()).toContain('8 sur 23 faites'));
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
    expect(screen.queryByTestId('tasks-late')).toBeNull();
  });
});

describe('Checklist : ajouter, modifier, retirer', () => {
  const field = (name: string) => screen.getByLabelText(name);
  const openForm = async () => {
    await screen.findByTestId('checklist-progress');
    await fireEvent.press(button('Ajouter une tâche'));
    return within(screen.getByTestId('bottom-sheet-modal'));
  };

  it('ajouter : un nom et une date obligatoires, puis la tâche est dans la liste', async () => {
    const { db } = await openChecklist();
    await fireEvent.press(await screen.findByRole('radio', { name: 'Faites (7)' }));
    const sheet = await openForm();
    expect(sheet.getByRole('radio', { name: 'Sans date' })).toBeChecked();
    await fireEvent.press(sheet.getByRole('radio', { name: 'Choisir une date' }));
    await fireEvent.press(sheet.getByRole('button', { name: 'Ajouter' }));
    expect(await sheet.findByText('Indique ce qu’il faut faire')).toBeOnTheScreen();
    expect(sheet.getByText('Choisis une date')).toBeOnTheScreen();

    await fireEvent.changeText(field('Qu’est-ce qu’il faut faire ?'), 'Louer des chaises');
    await fireEvent.changeText(field('Qui s’en occupe ? (facultatif)'), 'Awa');
    await fireEvent.press(sheet.getByRole('button', { name: 'Mois suivant' }));
    await fireEvent.press(sheet.getByRole('button', { name: /^\D* 15 / }));
    await waitFor(() => expect(sheet.queryByText('Choisis une date')).toBeNull());
    await fireEvent.press(sheet.getByRole('button', { name: 'Ajouter' }));

    expect(await screen.findByRole('radio', { name: 'À faire (17)' })).toBeChecked();
    expect(checkbox('Louer des chaises')).toBeOnTheScreen();
    expect(stored(db, 'Louer des chaises')).toMatchObject({
      assignee: 'Awa',
      dueOn: expect.stringMatching(/-15$/),
    });
    expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull();
    expect(useToastStore.getState().toasts[0]?.title).toBe('Tâche ajoutée');
  });

  it('refus du serveur : le formulaire reste ouvert, avec la raison', async () => {
    const { api } = await openChecklist();
    jest
      .spyOn(api, 'addEventTask')
      .mockRejectedValue(new ApiError(422, 'Trop de tâches', 'too_many_tasks'));
    const sheet = await openForm();
    await fireEvent.changeText(field('Qu’est-ce qu’il faut faire ?'), 'Louer des chaises');
    await fireEvent.press(sheet.getByRole('button', { name: 'Ajouter' }));
    expect(await sheet.findByText(/nombre maximum de tâches/)).toBeOnTheScreen();
  });

  it('modifier en anglais : le nom proposé et le délai conseillé restent en base', async () => {
    const { db } = await openChecklist();
    await screen.findByTestId('checklist-progress');
    await act(() => i18n.changeLanguage('en'));
    const before = stored(db, 'Commander le gâteau')!;
    await fireEvent.press(button(/^Order the cake/));
    await fireEvent.press(button('Change who takes care of it'));
    expect(field('What needs to be done?')).toHaveDisplayValue('Order the cake');
    await fireEvent.changeText(field('Who takes care of it? (optional)'), 'Moussa');
    await fireEvent.press(button('Save'));
    await waitFor(() =>
      expect(stored(db, 'Commander le gâteau')).toEqual({ ...before, assignee: 'Moussa' }),
    );
  });

  it('retirer : on confirme ; annuler revient à la tâche', async () => {
    const { db } = await openChecklist();
    await screen.findByTestId('checklist-progress');
    await fireEvent.press(button(/^Goûter les menus/));
    await fireEvent.press(button('Pas besoin de cette tâche'));
    await fireEvent.press(button('Annuler'));
    expect(button('C’est fait')).toBeOnTheScreen();
    await fireEvent.press(button('Pas besoin de cette tâche'));
    expect(
      screen.getByText('« Goûter les menus avec les parents » ne sera plus dans ta checklist.'),
    ).toBeOnTheScreen();
    await fireEvent.press(button('Retirer'));
    await waitFor(() => expect(progress()).toContain('7 sur 22 faites'));
    expect(stored(db, 'Goûter les menus avec les parents')).toBeUndefined();
  });

  it('liste pleine : le bouton est grisé', async () => {
    await openChecklist((data) => {
      const model = data.eventTasks.find((t) => t.eventId === WEDDING)!;
      data.eventTasks = Array.from({ length: 100 }, (_, i) => ({ ...model, id: `tache-${i}` }));
    });
    await screen.findByTestId('checklist-progress');
    expect(button('Ajouter une tâche')).toBeDisabled();
  });
});

describe('Checklist : au départ', () => {
  it('mariage : la liste s’adapte à ce qui est prévu, puis se crée', async () => {
    const { db } = await openChecklist(noChecklist);
    const proposal = within(await screen.findByTestId('checklist-proposal'));
    expect(proposal.getByText('21 tâches')).toBeOnTheScreen();
    expect(proposal.getAllByText('Déjà fait')).toHaveLength(2); // le budget et les invités
    await fireEvent.press(checkbox('Soirée henné'));
    expect(proposal.getByText('23 tâches')).toBeOnTheScreen();
    await fireEvent.press(checkbox('Dot'));
    expect(proposal.queryByText('Acheter les cadeaux de la dot')).toBeNull();

    await fireEvent.press(button('Utiliser cette liste'));
    await screen.findByTestId('checklist-progress');
    expect(progress()).toContain('2 sur 21 faites');
    expect(db.data.eventTasks).toHaveLength(21);
    expect(screen.queryByRole('button', { name: 'Utiliser cette liste' })).toBeNull();
  });

  it('un autre type d’événement : pas de question sur ce qui est prévu', async () => {
    await openChecklist(noChecklist, 'evt-anniversaire-30-ans');
    await screen.findByTestId('checklist-proposal');
    expect(screen.queryByText('Qu’est-ce que tu prévois ?')).toBeNull();
    expect(button('Utiliser cette liste')).toBeOnTheScreen();
  });

  it('partir d’une liste vide, puis ajouter sa première tâche', async () => {
    const { db } = await openChecklist(noChecklist);
    await fireEvent.press(await screen.findByRole('button', { name: 'Partir d’une liste vide' }));
    expect(await screen.findByText('Ta liste est vide')).toBeOnTheScreen();
    await fireEvent.press(button('Ajouter une tâche'));
    await fireEvent.changeText(
      screen.getByLabelText('Qu’est-ce qu’il faut faire ?'),
      'Prévenir les voisins',
    );
    await fireEvent.press(button('Ajouter'));
    expect(await screen.findByRole('checkbox', { name: 'Prévenir les voisins' })).toBeOnTheScreen();
    expect(db.data.eventTasks).toHaveLength(1);
  });
});
