import { addDays, offsetDate } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { formatDayMonth } from '@/lib/dates';
import { pinClockAtNoonUtc } from '@/test/noonClock';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

/**
 * La checklist hors de son onglet : « À faire bientôt » (« Vue d'ensemble ») et « Décaler aussi tes tâches ? »
 * quand la date de l'événement change. Démo : 23 tâches, 7 faites ; une date choisie par le client et en retard.
 */
pinClockAtNoonUtc();
beforeEach(() => sessionStorage.clear());

const WEDDING = '/evenements/evt-mariage-aissatou';
const wedding = () => mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')!;
const stored = (label: string) => mockDb.data.eventTasks.find((t) => t.label === label)!;
const upcoming = () => screen.findByRole('region', { name: 'À faire bientôt' });
const names = (card: HTMLElement) =>
  within(card)
    .getAllByRole('checkbox')
    .map((c) => c.getAttribute('aria-label'));

describe('« À faire bientôt »', () => {
  it('les 3 prochaines tâches ; en cocher une fait venir la suivante', async () => {
    renderRoute(WEDDING, { as: 'user-aissatou' });
    const card = await upcoming();
    expect(card).toHaveTextContent('30 %À faire bientôt7 tâches faites sur 23');
    expect(names(card)).toEqual([
      'Goûter les menus avec les parents',
      'Réserver le photographe',
      'Réserver le traiteur',
    ]);
    await userEvent.click(
      within(card).getByRole('checkbox', { name: 'Goûter les menus avec les parents' }),
    );
    await waitFor(() => expect(names(card)).toContain('Envoyer les invitations'));
    expect(card).toHaveTextContent('8 tâches faites sur 23');
  });

  it('une tâche s’ouvre dans l’onglet Checklist ; « Tout voir » l’ouvre sans fenêtre', async () => {
    const { router } = renderRoute(WEDDING, { as: 'user-aissatou' });
    await userEvent.click(
      within(await upcoming()).getByRole('button', { name: /Réserver le traiteur/ }),
    );
    expect(await screen.findByRole('dialog', { name: 'Réserver le traiteur' })).toBeVisible();
    expect(router.state.location.search).toBe('?onglet=checklist');

    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('tab', { name: 'Vue d’ensemble' }));
    await userEvent.click(within(await upcoming()).getByRole('button', { name: /Tout voir/ }));
    await screen.findByRole('region', { name: 'Progression de la checklist' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('checklist pas commencée : une invitation ; liste vide : rien', async () => {
    const { unmount } = renderRoute('/evenements/evt-anniversaire-30-ans', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Voir la liste' }));
    expect(await screen.findByRole('button', { name: 'Utiliser cette liste' })).toBeVisible();
    unmount();

    mockDb.update((data) => {
      data.eventTasks = [];
    });
    renderRoute(WEDDING, { as: 'user-aissatou' });
    await screen.findByRole('heading', { name: /^Mes prestataires/ });
    expect(screen.queryByRole('region', { name: 'À faire bientôt' })).toBeNull();
    expect(screen.queryByText('Ta checklist t’attend')).toBeNull();
  });
});

describe('« Décaler aussi tes tâches ? »', () => {
  /** Change la date du mariage et enregistre. */
  async function moveWedding(date: string) {
    const result = renderRoute(`${WEDDING}/modifier?etape=2`, { as: 'user-aissatou' });
    const input = await screen.findByLabelText('Date');
    await userEvent.clear(input);
    await userEvent.type(input, date);
    for (const _step of [2, 3, 4, 5]) {
      await userEvent.click(screen.getByRole('button', { name: /^Continuer/ }));
    }
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }));
    await waitFor(() => expect(wedding().date).toBe(date));
    return result;
  }

  it('la date change : les tâches suivent, sauf celles que le client a datées', async () => {
    const minibus = stored('Réserver le minibus pour la famille de Lyon').dueOn!;
    const before = wedding().date;
    const date = addDays(before, 31);
    const { router } = await moveWedding(date);

    const dialog = await screen.findByRole('dialog', { name: 'Décaler aussi tes tâches ?' });
    expect(router.state.location.pathname).toBe(`${WEDDING}/modifier`);
    // Sur téléphone, ce message cacherait les boutons de la fenêtre.
    expect(screen.queryByText('Modifications enregistrées')).toBeNull();
    expect(dialog).toHaveTextContent(`du ${formatDayMonth(before)} au ${formatDayMonth(date)}`);
    expect(dialog).toHaveTextContent(/On ne touche pas aux dates que tu as choisies toi-même/);
    await userEvent.click(within(dialog).getByRole('button', { name: /^Décaler \d+ tâches$/ }));

    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    expect(stored('Envoyer les invitations').dueOn).toBe(offsetDate(date, '10w'));
    expect(stored('Réserver le minibus pour la famille de Lyon').dueOn).toBe(minibus);
  });

  it('« Garder les dates » : rien ne bouge ; un échec se dit et permet de réessayer', async () => {
    const invitations = stored('Envoyer les invitations').dueOn;
    server.use(
      http.put('*/api/events/:id/checklist/dates', () =>
        HttpResponse.json({ code: 'internal', message: 'Erreur' }, { status: 500 }),
      ),
    );
    const { router } = await moveWedding(addDays(wedding().date, 31));
    const dialog = await screen.findByRole('dialog', { name: 'Décaler aussi tes tâches ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: /^Décaler/ }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/pas pu être décalées/);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Garder les dates' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    expect(await screen.findByText('Modifications enregistrées')).toBeVisible();
    expect(stored('Envoyer les invitations').dueOn).toBe(invitations);
  });
});
