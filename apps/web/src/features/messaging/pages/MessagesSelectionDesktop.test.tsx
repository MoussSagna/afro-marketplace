import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

const CLIENT = 'user-aissatou';
const columnOf = () => screen.getByTestId('desktop-conversations');
const actions = () => screen.getByRole('toolbar', { name: 'Actions sur les discussions choisies' });

describe('Messagerie sur ordinateur : le mode sélection au-dessus de la liste', () => {
  it('le même bouton « Options », la même sélection, la barre d’actions sous la liste', async () => {
    renderRoute('/espace/messages', { as: CLIENT });
    await screen.findByRole('list', { name: 'Conversations' });
    const column = columnOf();
    await userEvent.click(within(column).getByRole('button', { name: 'Options' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Choisir des discussions' }));

    expect(within(column).getByRole('heading', { name: 'Choisir des discussions' })).toBeVisible();
    expect(within(actions()).getByRole('button', { name: 'Lu' })).toBeDisabled();
    const [first, second] = within(column).getAllByRole('checkbox');
    await userEvent.click(first!);
    await userEvent.click(second!);
    expect(within(column).getByRole('heading', { name: '2 sélectionnées' })).toBeVisible();

    await userEvent.click(within(actions()).getByRole('button', { name: 'Archiver' }));
    expect(await screen.findByText('2 discussions archivées')).toBeVisible();
    expect(within(column).queryByRole('checkbox')).toBeNull();
    expect(
      mockDb.data.conversationStates.filter((s) => s.userId === CLIENT && s.archivedAt),
    ).toHaveLength(2);

    // « Archivées » est dans « ⋯ » (même liste que l'espace pro depuis le 20/12/2026).
    await userEvent.click(within(column).getByRole('button', { name: 'Autres filtres' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Archivées' }));
    await waitFor(() =>
      expect(
        within(within(column).getByRole('list', { name: 'Conversations' })).getAllByRole(
          'listitem',
        ),
      ).toHaveLength(2),
    );
  });

  it('supprimer la conversation ouverte ferme son fil', async () => {
    // La plus récente : la première ligne de la liste.
    const [latest] = mockDb.data.conversations
      .filter((c) => c.clientId === CLIENT)
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
    const { router } = renderRoute(`/espace/messages/${latest!.id}`, { as: CLIENT });
    await screen.findByRole('list', { name: 'Conversations' });
    const column = columnOf();
    await userEvent.click(within(column).getByRole('button', { name: 'Options' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Choisir des discussions' }));
    await userEvent.click(within(column).getAllByRole('checkbox')[0]!);
    await userEvent.click(within(actions()).getByRole('button', { name: 'Supprimer' }));
    const dialog = await screen.findByRole('dialog', { name: 'Supprimer 1 discussion ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }));
    expect(await screen.findByText('Discussion supprimée')).toBeVisible();
    await waitFor(() => expect(router.state.location.pathname).toBe('/espace/messages'));
  });
});
