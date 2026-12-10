import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

simulatePhoneViewport();

const CLIENT = 'user-aissatou';
const list = () => screen.findByRole('list', { name: 'Conversations' });
const checkboxes = () => screen.getAllByRole('checkbox');
const actions = () => screen.getByRole('toolbar', { name: 'Actions sur les discussions choisies' });
const action = (name: string) => within(actions()).getByRole('button', { name });
const stateOf = (conversationId: string) =>
  mockDb.data.conversationStates.find(
    (s) => s.conversationId === conversationId && s.userId === CLIENT,
  );
/** L'identifiant de la conversation d'une case (son nom : « Choisir la discussion avec … »). */
function conversationIdOf(checkbox: HTMLElement) {
  const name = checkbox.getAttribute('aria-label')!.replace('Choisir la discussion avec ', '');
  const conversation = mockDb.data.conversations.find((c) => {
    const request = mockDb.data.quoteRequests.find((r) => r.id === c.quoteRequestId)!;
    const provider = mockDb.data.providers.find((p) => p.id === request.providerId)!;
    return c.clientId === CLIENT && provider.displayName === name;
  });
  return conversation!.id;
}

async function startSelection() {
  renderRoute('/espace/messages', { as: CLIENT });
  await list();
  const options = screen.getByRole('button', { name: 'Options' });
  expect(options).toHaveAttribute('aria-haspopup', 'menu');
  await userEvent.click(options);
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Choisir des discussions' }));
}

describe('Messagerie sur téléphone : le mode sélection', () => {
  it('le menu « Options » se ferme avec Échap et rend le focus au bouton', async () => {
    renderRoute('/espace/messages', { as: CLIENT });
    await list();
    const options = screen.getByRole('button', { name: 'Options' });
    await userEvent.click(options);
    expect(options).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('menu')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(options).toHaveFocus();
  });

  it('entrer, cocher, « Toutes » / « Aucune », puis sortir avec Échap ou « Annuler »', async () => {
    await startSelection();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Choisir des discussions' }),
    ).toBeVisible();
    // La barre d'actions remplace la barre d'onglets ; tout est grisé tant que rien n'est coché.
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).toBeNull();
    for (const name of ['Lu', 'Non lu', 'Archiver', 'Supprimer']) {
      expect(action(name)).toBeDisabled();
    }

    const [first, second] = checkboxes();
    expect(first).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(first!);
    expect(first).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('heading', { level: 1, name: '1 sélectionnée' })).toBeVisible();
    await userEvent.click(second!);
    expect(screen.getByRole('heading', { level: 1, name: '2 sélectionnées' })).toBeVisible();
    expect(action('Archiver')).toBeEnabled();
    // Toucher la ligne coche : on reste sur la liste.
    expect(await list()).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Toutes' }));
    expect(checkboxes().every((c) => c.getAttribute('aria-checked') === 'true')).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Aucune' }));
    expect(checkboxes().every((c) => c.getAttribute('aria-checked') === 'false')).toBe(true);

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toBeVisible();
    expect(screen.getByRole('navigation', { name: 'Onglets' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Options' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Choisir des discussions' }));
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(screen.queryByRole('toolbar')).toBeNull();
  });

  it('la sélection ne porte que sur les conversations affichées', async () => {
    await startSelection();
    await userEvent.click(screen.getByRole('button', { name: 'Toutes' }));
    const all = checkboxes().length;
    await userEvent.click(screen.getByRole('tab', { name: /^Non lus/ }));
    const unread = checkboxes().length;
    expect(unread).toBeLessThan(all);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: `${unread} sélectionnée${unread > 1 ? 's' : ''}`,
      }),
    ).toBeVisible();
  });

  it('Non lu : un seul appel, un toast, on sort du mode sélection, la liste se met à jour', async () => {
    await startSelection();
    const read = checkboxes()
      .filter((c) => !/non lu/.test(c.textContent ?? ''))
      .slice(0, 2);
    const ids = read.map(conversationIdOf);
    for (const box of read) await userEvent.click(box);
    await userEvent.click(action('Non lu'));

    expect(await screen.findByText('2 discussions marquées comme non lues')).toBeVisible();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(ids.every((id) => stateOf(id)?.markedUnread)).toBe(true);
    await userEvent.click(screen.getByRole('tab', { name: /^Non lus/ }));
    await waitFor(() =>
      expect(
        within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('listitem').length,
      ).toBeGreaterThanOrEqual(2),
    );
  });

  it('Archiver puis Désarchiver dans le filtre « Archivées »', async () => {
    await startSelection();
    const [first, second] = checkboxes();
    const ids = [conversationIdOf(first!), conversationIdOf(second!)];
    const total = checkboxes().length;
    await userEvent.click(first!);
    await userEvent.click(second!);
    await userEvent.click(action('Archiver'));

    expect(await screen.findByText('2 discussions archivées')).toBeVisible();
    await waitFor(() =>
      expect(
        within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('listitem'),
      ).toHaveLength(total - 2),
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Archivées' }));
    await userEvent.click(screen.getByRole('button', { name: 'Options' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Choisir des discussions' }));
    expect(checkboxes()).toHaveLength(2);
    expect(within(actions()).queryByRole('button', { name: 'Archiver' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Toutes' }));
    await userEvent.click(action('Désarchiver'));
    expect(await screen.findByText('2 discussions désarchivées')).toBeVisible();
    expect(await screen.findByText('Aucune discussion archivée.')).toBeVisible();
    expect(ids.every((id) => !stateOf(id)?.archivedAt)).toBe(true);
  });

  it('Supprimer demande une confirmation ; Annuler garde la sélection', async () => {
    await startSelection();
    const [first, second] = checkboxes();
    const ids = [conversationIdOf(first!), conversationIdOf(second!)];
    await userEvent.click(first!);
    await userEvent.click(second!);
    await userEvent.click(action('Supprimer'));

    const dialog = await screen.findByRole('dialog', { name: 'Supprimer 2 discussions ?' });
    expect(
      within(dialog).getByText(
        'Elles disparaîtront de votre messagerie. L’autre personne les garde.',
      ),
    ).toBeVisible();
    // Le focus arrive sur « Annuler », et Échap ferme la confirmation sans quitter la sélection.
    expect(within(dialog).getByRole('button', { name: 'Annuler' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('heading', { level: 1, name: '2 sélectionnées' })).toBeVisible();

    await userEvent.click(action('Supprimer'));
    const again = await screen.findByRole('dialog');
    await userEvent.click(within(again).getByRole('button', { name: 'Supprimer' }));
    expect(await screen.findByText('2 discussions supprimées')).toBeVisible();
    expect(ids.every((id) => stateOf(id)?.deletedAt)).toBe(true);
    await waitFor(() => {
      const names = within(screen.getByRole('list', { name: 'Conversations' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent);
      expect(names).toHaveLength(
        mockDb.data.conversations.filter((c) => c.clientId === CLIENT).length - 2,
      );
    });
  });

  it('en cas d’erreur : un toast, et la sélection reste', async () => {
    server.use(
      http.post('*/api/conversations/actions', () =>
        HttpResponse.json({ code: 'server_error', message: 'Panne' }, { status: 500 }),
      ),
    );
    await startSelection();
    await userEvent.click(checkboxes()[0]!);
    await userEvent.click(action('Lu'));
    expect(
      await screen.findByText('Impossible de modifier ces discussions. Réessaie.'),
    ).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: '1 sélectionnée' })).toBeVisible();
    expect(checkboxes()[0]).toHaveAttribute('aria-checked', 'true');
  });
});
