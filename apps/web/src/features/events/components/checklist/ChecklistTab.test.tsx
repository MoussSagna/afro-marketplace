import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { pinClockAtNoonUtc } from '@/test/noonClock';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

/**
 * L'onglet « Checklist ». Démo : le mariage d'Aïssatou (dans 75 jours), liste proposée commencée il y a 10 jours et
 * deux tâches ajoutées : 23 tâches, 7 faites (dont le budget et les invités, toutes seules), 1 en retard.
 */
pinClockAtNoonUtc();

const EVENT = 'evt-mariage-aissatou';
const BIRTHDAY = 'evt-anniversaire-30-ans';

async function open(eventId = EVENT) {
  const result = renderRoute(`/evenements/${eventId}?onglet=checklist`, { as: 'user-aissatou' });
  await screen.findByRole('tabpanel', { name: /Checklist/ });
  return result;
}
const progress = () => screen.findByRole('region', { name: 'Progression de la checklist' });
const checkbox = (name: string) => screen.getByRole('checkbox', { name });
const row = (name: string) => checkbox(name).closest('li')!;
const openTask = (name: string) =>
  userEvent.click(within(row(name)).getByRole('button', { name: new RegExp(name) }));
const dialog = (name: string) => screen.findByRole('dialog', { name });
const stored = (label: string) => mockDb.data.eventTasks.find((t) => t.label === label);

describe('onglet Checklist : la liste', () => {
  it('progression, pastille, groupes et actions', async () => {
    await open();
    expect(await progress()).toHaveTextContent('30 %7 sur 23 faites1 en retard');
    expect(screen.getByRole('tab', { name: /4 à faire maintenant/ })).toBeVisible();

    const late = screen.getByRole('region', { name: 'En retard' });
    expect(late).toHaveTextContent('Goûter les menus avec les parents');
    expect(late).toHaveTextContent('Moussa · Ajoutée par toi');
    const asap = screen.getByRole('region', { name: 'Dès que possible' });
    expect(
      within(asap).getByRole('link', { name: 'Trouver : Réserver le traiteur' }),
    ).toHaveAttribute('href', expect.stringContaining('/recherche?evenement='));
    const soon = screen.getByRole('region', { name: 'Dans les 7 jours' });
    expect(
      within(soon).getByRole('link', { name: 'Inviter : Envoyer les invitations' }),
    ).toHaveAttribute('href', `/evenements/${EVENT}?onglet=invites`);
  });

  it('cocher : la tâche passe dans « Faites », le focus reste dans la liste, et on peut annuler', async () => {
    await open();
    await progress();
    await userEvent.click(checkbox('Réserver le photographe'));
    await waitFor(() =>
      expect(screen.queryByRole('checkbox', { name: 'Réserver le photographe' })).toBeNull(),
    );
    expect(checkbox('Réserver le traiteur')).toHaveFocus();
    expect(await progress()).toHaveTextContent('8 sur 23 faites');
    await waitFor(() => expect(stored('Réserver le photographe')?.done).toBe(true));

    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(
      await screen.findByRole('checkbox', { name: 'Réserver le photographe' }),
    ).not.toBeChecked();
    await waitFor(() => expect(stored('Réserver le photographe')).not.toHaveProperty('done'));
  });

  it('« Faites » : ce qui s’est coché tout seul dit pourquoi, et se décoche', async () => {
    await open();
    await progress();
    await userEvent.click(screen.getByRole('button', { name: 'Faites (7)' }));
    expect(row('Fixer ton budget')).toHaveTextContent('Budget renseigné');
    expect(row('Réserver la salle')).toHaveTextContent('Cochée par toi');
    await userEvent.click(checkbox('Fixer ton budget'));
    expect(await screen.findByRole('button', { name: 'Faites (6)' })).toBeVisible();
    await waitFor(() => expect(stored('Fixer ton budget')?.done).toBe(false));
  });

  it('refus du serveur : la case revient, avec un message', async () => {
    await open();
    await progress();
    server.use(
      http.put('*/api/events/:id/checklist/tasks/:taskId/done', () =>
        HttpResponse.json({ code: 'internal', message: 'Erreur' }, { status: 500 }),
      ),
    );
    await userEvent.click(checkbox('Faire le plan de table'));
    expect(await screen.findByText('La tâche n’a pas pu être enregistrée')).toBeVisible();
    expect(
      await screen.findByRole('checkbox', { name: 'Faire le plan de table' }),
    ).not.toBeChecked();
  });
});

describe('onglet Checklist : une tâche', () => {
  it('chercher, publier un besoin, dire qui s’en occupe, puis « C’est fait »', async () => {
    await open();
    await progress();
    await openTask('Réserver le traiteur');
    const details = await dialog('Réserver le traiteur');
    expect(details).toHaveTextContent('À faire dès que possible');
    expect(within(details).getByRole('link', { name: 'Chercher un traiteur' })).toBeVisible();
    expect(within(details).getByRole('link', { name: 'Publier un besoin' })).toHaveAttribute(
      'href',
      `/evenements/${EVENT}/besoins/nouveau?prestation=traiteurs`,
    );
    expect(details).toHaveTextContent(/dès que tu acceptes le devis d’un traiteur/);

    await userEvent.click(within(details).getByRole('button', { name: /qui s’en occupe/ }));
    const form = await dialog('Modifier la tâche');
    await userEvent.type(within(form).getByLabelText(/Qui s’en occupe/), 'Moussa');
    await userEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(row('Réserver le traiteur')).toHaveTextContent('Moussa'));
    // La date n'a pas changé : la tâche garde son délai conseillé.
    expect(stored('Réserver le traiteur')).toMatchObject({ offset: '3m', templateKey: 'caterer' });

    await openTask('Réserver le traiteur');
    await userEvent.click(
      within(await dialog('Réserver le traiteur')).getByRole('button', { name: 'C’est fait' }),
    );
    expect(await screen.findByRole('button', { name: 'Faites (8)' })).toBeVisible();
  });

  it('« Pas besoin de cette tâche » : une confirmation, puis elle disparaît', async () => {
    await open();
    await progress();
    await openTask('Commander le gâteau');
    await userEvent.click(
      within(await dialog('Commander le gâteau')).getByRole('button', {
        name: 'Pas besoin de cette tâche',
      }),
    );
    await userEvent.click(
      within(await dialog('Retirer cette tâche ?')).getByRole('button', { name: 'Retirer' }),
    );
    await waitFor(() => expect(stored('Commander le gâteau')).toBeUndefined());
    expect(await progress()).toHaveTextContent('7 sur 22 faites');
  });

  it('ajouter une tâche : nom obligatoire, date au choix', async () => {
    await open();
    await progress();
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter une tâche' }));
    const form = await dialog('Ajouter une tâche');
    await userEvent.click(within(form).getByLabelText('Choisir une date'));
    await userEvent.click(within(form).getByRole('button', { name: 'Ajouter' }));
    expect(await within(form).findByText('Indique ce qu’il faut faire')).toBeVisible();
    expect(within(form).getByText('Choisis une date')).toBeVisible();

    await userEvent.type(within(form).getByLabelText('Qu’est-ce qu’il faut faire ?'), 'Chaises');
    await userEvent.click(within(form).getByLabelText('Sans date'));
    await userEvent.click(within(form).getByRole('button', { name: 'Ajouter' }));
    const undated = await screen.findByRole('region', { name: 'Sans date' });
    expect(within(undated).getByRole('checkbox', { name: 'Chaises' })).toBeVisible();
  });
});

describe('onglet Checklist : au départ', () => {
  const removeChecklist = () =>
    mockDb.update((data) => {
      data.eventChecklists = [];
      data.eventTasks = [];
    });

  it('mariage : la liste s’adapte à ce qui est prévu, puis se crée', async () => {
    removeChecklist();
    await open();
    const proposal = await screen.findByRole('region', { name: 'Ta checklist' });
    expect(proposal).toHaveTextContent('21 tâches');
    expect(within(proposal).getByText('Fixer ton budget').closest('li')).toHaveTextContent(
      'Déjà fait',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Soirée henné' }));
    expect(proposal).toHaveTextContent('23 tâches');
    await userEvent.click(screen.getByRole('button', { name: 'Dot' }));
    expect(proposal).not.toHaveTextContent('Acheter les cadeaux de la dot');

    await userEvent.click(screen.getByRole('button', { name: 'Utiliser cette liste' }));
    expect(await progress()).toHaveTextContent('2 sur 21 faites');
    expect(mockDb.data.eventTasks).toHaveLength(21);
  });

  it('autre événement : pas de question ; on peut partir d’une liste vide', async () => {
    await open(BIRTHDAY);
    await screen.findByRole('region', { name: 'Ta checklist' });
    expect(screen.queryByText('Qu’est-ce que tu prévois ?')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Partir d’une liste vide' }));
    expect(await screen.findByText('Ta liste est vide')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Ajouter une tâche' })).toBeEnabled();
  });
});

describe('onglet Checklist : le rappel du lundi', () => {
  const openReminder = async () => {
    await open();
    await userEvent.click(await screen.findByRole('button', { name: 'Régler mes rappels' }));
    return dialog('Mes rappels');
  };
  const prefs = () => mockDb.data.users.find((u) => u.id === 'user-aissatou')!.notificationPrefs;

  it('montre le prochain e-mail, se coupe, et reste coupé', async () => {
    const panel = await openReminder();
    const preview = within(panel).getByRole('region', { name: 'Aperçu de l’e-mail' });
    expect(preview).toHaveTextContent(/^Lundi \d+ \S+, 8 h/);
    expect(preview).toHaveTextContent(/Cette semaine : \d choses pour ton mariage/);
    expect(preview).toHaveTextContent(/Bonjour Aïssatou, le mariage est dans \d+ jours/);
    expect(preview).toHaveTextContent('Réserver le traiteurDès que possible');

    const toggle = within(panel).getByRole('switch', { name: 'Un e-mail le lundi matin' });
    expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    await userEvent.click(within(panel).getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Rappel du lundi coupé')).toBeVisible();
    expect(prefs().checklist?.email).toBe(false);
    expect(prefs().quotes.email).toBe(true);

    await userEvent.click(screen.getByRole('button', { name: 'Régler mes rappels' }));
    expect(
      within(await dialog('Mes rappels')).getByRole('switch', { name: 'Un e-mail le lundi matin' }),
    ).not.toBeChecked();
  });

  it('« Annuler » ne change rien ; une erreur le dit et garde la fenêtre', async () => {
    const panel = await openReminder();
    await userEvent.click(within(panel).getByRole('switch'));
    server.use(http.patch('*/me', () => HttpResponse.json({}, { status: 500 })));
    await userEvent.click(within(panel).getByRole('button', { name: 'Enregistrer' }));
    expect(await within(panel).findByRole('alert')).toHaveTextContent('n’a pas pu être enregistré');
    await userEvent.click(within(panel).getByRole('button', { name: 'Annuler' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Mes rappels' })).toBeNull());
    expect(prefs().checklist).toBeUndefined();
  });
});
