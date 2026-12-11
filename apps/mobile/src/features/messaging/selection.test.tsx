import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import MessagesTab from '../../../app/(tabs)/messages';
import { i18n } from '@/i18n';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';
import { useThemeStore } from '@/theme/themeStore';
import { ClientTabsLayout } from '../navigation/ClientTabsLayout';
import { useTabBarStore } from '../navigation/tabBarStore';

/*
 * Le mode sélection de l'onglet Messages (report M-10) : les mêmes cas que le site
 * (apps/web/.../MessagesSelection.test.tsx), avec les mêmes textes (`@afro/common`).
 */

const Empty = () => null;
const routes = {
  '(tabs)/_layout': ClientTabsLayout,
  '(tabs)/index': Empty,
  '(tabs)/favoris': Empty,
  '(tabs)/evenements': Empty,
  '(tabs)/messages': MessagesTab,
  '(tabs)/compte': Empty,
  'conversations/[id]': Empty,
};

/** Ouvre l'onglet Messages, connecté comme la cliente de démo. */
async function open({
  failActions = false,
  archiveAll = false,
}: { failActions?: boolean; archiveAll?: boolean } = {}) {
  const ctx = demoApi();
  if (failActions) {
    ctx.api.updateConversations = jest.fn().mockRejectedValue(new Error('Panne'));
  }
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  if (archiveAll) {
    const now = ctx.db.now().toISOString();
    for (const c of ctx.db.data.conversations.filter((c) => c.clientId === DEMO_CLIENT_ID)) {
      ctx.db.data.conversationStates.push({
        conversationId: c.id,
        userId: DEMO_CLIENT_ID,
        archivedAt: now,
        markedUnread: false,
        updatedAt: now,
      });
    }
  }
  await renderRouter(routes, { initialUrl: '/messages', wrapper: testProviders(ctx.api) });
  // La liste est là quand les pastilles de filtre s'affichent (« Archivées » / « Archived »).
  await screen.findByRole('tab', { name: /^Archiv/ });
  return ctx;
}

/** Le nom du prestataire de chaque conversation de la cliente de démo. */
function providerName(db: MockDb, conversationId: string) {
  const conversation = db.data.conversations.find((c) => c.id === conversationId)!;
  const request = db.data.quoteRequests.find((r) => r.id === conversation.quoteRequestId)!;
  return db.data.providers.find((p) => p.id === request.providerId)!.displayName;
}
function conversationIdOf(db: MockDb, checkbox: { props: { accessibilityLabel?: string } }) {
  const name = checkbox.props.accessibilityLabel!.replace('Choisir la discussion avec ', '');
  return db.data.conversations.find(
    (c) => c.clientId === DEMO_CLIENT_ID && providerName(db, c.id) === name,
  )!.id;
}
const stateOf = (db: MockDb, conversationId: string) =>
  db.data.conversationStates.find(
    (s) => s.conversationId === conversationId && s.userId === DEMO_CLIENT_ID,
  );

const checkboxes = () => screen.getAllByRole('checkbox');
/** La barre d'actions (son conteneur n'est pas un élément accessible : on la trouve par son testID). */
const actions = () => {
  const bar = screen.getByTestId('selection-action-bar');
  expect(bar.props.accessibilityLabel).toBe(i18n.t('messages.selection.actions'));
  return bar;
};
const action = (name: string) => within(actions()).getByRole('button', { name });
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const toast = () => useToastStore.getState().toasts[0];
const tabBar = () => screen.queryByTestId('glass-tab-bar');

async function startSelection() {
  await press('Options');
  await fireEvent.press(await screen.findByRole('menuitem', { name: 'Choisir des discussions' }));
}

afterEach(async () => {
  useTabBarStore.setState({ collapsed: false, hiddenBy: 0 });
  useToastStore.setState({ toasts: [] });
  useThemeStore.setState({ preference: 'system' });
  useSessionStore.setState({ user: null, token: null });
  await act(() => i18n.changeLanguage('fr'));
});

describe('Messagerie : le mode sélection (M-10)', () => {
  it('« ⋮ » → « Choisir des discussions » : cocher, « Toutes » / « Aucune », puis « Annuler »', async () => {
    await open();
    expect(tabBar()).toBeOnTheScreen();
    await startSelection();

    expect(screen.getByRole('header', { name: 'Choisir des discussions' })).toBeOnTheScreen();
    // La barre d'actions remplace la barre d'onglets ; tout est grisé tant que rien n'est coché.
    expect(tabBar()).toBeNull();
    for (const name of ['Lu', 'Non lu', 'Archiver', 'Supprimer']) {
      expect(action(name)).toBeDisabled();
    }

    const [first, second] = checkboxes();
    expect(first).not.toBeChecked();
    await fireEvent.press(first!);
    expect(first).toBeChecked();
    expect(screen.getByRole('header', { name: '1 sélectionnée' })).toBeOnTheScreen();
    await fireEvent.press(second!);
    expect(screen.getByRole('header', { name: '2 sélectionnées' })).toBeOnTheScreen();
    expect(action('Archiver')).toBeEnabled();

    await press('Toutes');
    expect(checkboxes().every((c) => c.props.accessibilityState?.checked)).toBe(true);
    await press('Aucune');
    expect(checkboxes().every((c) => !c.props.accessibilityState?.checked)).toBe(true);

    await press('Annuler');
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByTestId('selection-action-bar')).toBeNull();
    expect(screen.getByRole('header', { name: 'Messages' })).toBeOnTheScreen();
    expect(tabBar()).toBeOnTheScreen();
  });

  it('un appui long sur une conversation entre en mode sélection, elle déjà cochée', async () => {
    await open();
    const row = screen.getAllByRole('button', { name: / non lus?, / })[0]!;
    const name = /^([^,]+), /.exec(row.props.accessibilityLabel as string)![1]!;
    await fireEvent(row, 'longPress');
    expect(screen.getByRole('header', { name: '1 sélectionnée' })).toBeOnTheScreen();
    const checked = checkboxes().filter((c) => c.props.accessibilityState?.checked);
    expect(checked).toHaveLength(1);
    expect(checked[0]!.props.accessibilityLabel).toBe(`Choisir la discussion avec ${name}`);
    // Toucher la ligne coche ou décoche, sans ouvrir la conversation.
    await fireEvent.press(checked[0]!);
    expect(screen.getByRole('header', { name: 'Choisir des discussions' })).toBeOnTheScreen();
    expect(screen).toHavePathname('/messages');
  });

  it('la sélection ne porte que sur les conversations affichées', async () => {
    await open();
    await startSelection();
    await press('Toutes');
    const all = checkboxes().length;
    await fireEvent.press(screen.getByRole('tab', { name: /^Non lus/ }));
    const unread = checkboxes().length;
    expect(unread).toBeLessThan(all);
    expect(
      screen.getByRole('header', {
        name: `${unread} sélectionnée${unread > 1 ? 's' : ''}`,
      }),
    ).toBeOnTheScreen();
  });

  it('Non lu : un seul appel, un toast, on sort du mode sélection', async () => {
    const ctx = await open();
    const spy = jest.spyOn(ctx.api, 'updateConversations');
    await startSelection();
    const read = checkboxes()
      .filter((c) => !/ non lus?, /.test(c.props.accessibilityHint ?? ''))
      .slice(0, 2);
    const ids = read.map((c) => conversationIdOf(ctx.db, c));
    for (const box of read) await fireEvent.press(box);
    await fireEvent.press(action('Non lu'));

    await waitFor(() => expect(toast()?.title).toBe('2 discussions marquées comme non lues'));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(tabBar()).toBeOnTheScreen();
    expect(ids.every((id) => stateOf(ctx.db, id)?.markedUnread)).toBe(true);
  });

  it('Archiver, puis Désarchiver dans le filtre « Archivées »', async () => {
    const { db } = await open();
    await startSelection();
    const total = checkboxes().length;
    const [first, second] = checkboxes();
    const ids = [conversationIdOf(db, first!), conversationIdOf(db, second!)];
    await fireEvent.press(first!);
    await fireEvent.press(second!);
    await fireEvent.press(action('Archiver'));

    await waitFor(() => expect(toast()?.title).toBe('2 discussions archivées'));
    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: /, / }).length).toBeLessThan(total),
    );
    for (const id of ids) {
      expect(
        screen.queryByRole('button', { name: new RegExp(`^${providerName(db, id)}, `) }),
      ).toBeNull();
    }

    await fireEvent.press(screen.getByRole('tab', { name: 'Archivées' }));
    await startSelection();
    expect(checkboxes()).toHaveLength(2);
    expect(within(actions()).queryByRole('button', { name: 'Archiver' })).toBeNull();
    await press('Toutes');
    await fireEvent.press(action('Désarchiver'));
    await waitFor(() => expect(toast()?.title).toBe('2 discussions désarchivées'));
    expect(await screen.findByText('Aucune discussion archivée.')).toBeOnTheScreen();
    expect(ids.every((id) => !stateOf(db, id)?.archivedAt)).toBe(true);
  });

  it('Supprimer demande une confirmation ; Annuler garde la sélection', async () => {
    const { db } = await open();
    await startSelection();
    const [first, second] = checkboxes();
    const ids = [conversationIdOf(db, first!), conversationIdOf(db, second!)];
    await fireEvent.press(first!);
    await fireEvent.press(second!);
    await fireEvent.press(action('Supprimer'));

    expect(
      await screen.findByRole('header', { name: 'Supprimer 2 discussions ?' }),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Elles disparaîtront de votre messagerie. L’autre personne les garde.'),
    ).toBeOnTheScreen();
    // Deux « Annuler » : celui de l'en-tête et celui de la confirmation (le dernier affiché).
    await fireEvent.press(screen.getAllByRole('button', { name: 'Annuler' }).at(-1)!);
    expect(screen.queryByRole('header', { name: 'Supprimer 2 discussions ?' })).toBeNull();
    expect(screen.getByRole('header', { name: '2 sélectionnées' })).toBeOnTheScreen();
    expect(ids.every((id) => !stateOf(db, id)?.deletedAt)).toBe(true);

    await fireEvent.press(action('Supprimer'));
    await screen.findByRole('header', { name: 'Supprimer 2 discussions ?' });
    // Deux « Supprimer » : celui de la barre et celui de la confirmation (le dernier affiché).
    await fireEvent.press(screen.getAllByRole('button', { name: 'Supprimer' }).at(-1)!);
    await waitFor(() => expect(toast()?.title).toBe('2 discussions supprimées'));
    expect(ids.every((id) => stateOf(db, id)?.deletedAt)).toBe(true);
    await waitFor(() => {
      for (const id of ids) {
        expect(
          screen.queryByRole('button', { name: new RegExp(`^${providerName(db, id)}, `) }),
        ).toBeNull();
      }
    });
  });

  it('en cas d’erreur : un toast, et la sélection reste', async () => {
    await open({ failActions: true });
    await startSelection();
    await fireEvent.press(checkboxes()[0]!);
    await fireEvent.press(action('Lu'));
    await waitFor(() =>
      expect(toast()).toMatchObject({
        title: 'Impossible de modifier ces discussions. Réessaie.',
        tone: 'info',
      }),
    );
    expect(screen.getByRole('header', { name: '1 sélectionnée' })).toBeOnTheScreen();
    expect(checkboxes()[0]).toBeChecked();
  });

  it('tout archivé : « Tous » le dit et mène aux archivées (pas « Pas encore de messages »)', async () => {
    await open({ archiveAll: true });
    expect(await screen.findByText('Toutes tes discussions sont archivées')).toBeOnTheScreen();
    expect(screen.queryByText('Pas encore de messages')).toBeNull();
    await press('Voir les archivées');
    expect(screen.getByRole('tab', { name: 'Archivées' })).toBeSelected();
    expect(screen.getAllByRole('button', { name: /, / }).length).toBeGreaterThan(0);
  });

  it('en anglais et en thème sombre : les mêmes écrans, traduits', async () => {
    useThemeStore.setState({ preference: 'dark' });
    await act(() => i18n.changeLanguage('en'));
    await open();
    await press('Options');
    await fireEvent.press(await screen.findByRole('menuitem', { name: 'Select chats' }));
    expect(screen.getByRole('header', { name: 'Select chats' })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Archived' })).toBeOnTheScreen();
    const [first, second] = checkboxes();
    expect(first!.props.accessibilityLabel).toMatch(/^Select the chat with /);
    await fireEvent.press(first!);
    await fireEvent.press(second!);
    expect(screen.getByRole('header', { name: '2 selected' })).toBeOnTheScreen();
    for (const name of ['Read', 'Unread', 'Archive', 'Delete']) {
      expect(action(name)).toBeEnabled();
    }
    await fireEvent.press(action('Delete'));
    expect(await screen.findByRole('header', { name: 'Delete 2 chats?' })).toBeOnTheScreen();
    expect(
      screen.getByText('They will disappear from your messages. The other person keeps them.'),
    ).toBeOnTheScreen();
  });
});
