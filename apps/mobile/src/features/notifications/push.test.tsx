import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import type { User } from '@afro/common';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Linking } from 'react-native';
import AccountTab from '../../../app/(tabs)/compte';
import NotificationsRoute from '../../../app/mon-compte/notifications';
import { usePushTokenStore } from '@/stores/pushToken';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { isAlreadyOnScreen, notificationHref } from './push';
import { PushNotifications } from './PushNotifications';

// L'app branchée sur Supabase (en démo, les notifications push sont éteintes).
const mockApi = { usesDemoData: false };
jest.mock('@/lib/api/client', () => ({
  get usesDemoData() {
    return mockApi.usesDemoData;
  },
}));
jest.mock('@/lib/demoData', () => ({ resetDemoData: jest.fn(() => true) }));
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getExpoPushTokenAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  useLastNotificationResponse: jest.fn(),
  clearLastNotificationResponse: jest.fn(),
}));

const TOKEN = 'ExponentPushToken[iphone]';
const PROVIDER_ID = 'user-saveurs-de-dakar';

const permission = (granted: boolean, canAskAgain = true) =>
  ({ granted, canAskAgain }) as Notifications.NotificationPermissionsStatus;
const setPermission = (granted: boolean, canAskAgain?: boolean) =>
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValue(permission(granted, canAskAgain));

const Empty = () => null;
function Root() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <PushNotifications />
    </>
  );
}

async function open(initialUrl: string, prepare?: (user: User, db: MockDb) => void) {
  const ctx = demoApi();
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  prepare?.(user, ctx.db);
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(
    {
      _layout: Root,
      index: Empty,
      compte: AccountTab,
      'mon-compte/notifications': NotificationsRoute,
      'demande/[id]': Empty,
    },
    { initialUrl, wrapper: testProviders(ctx.api) },
  );
  return ctx;
}

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(() => {
  mockApi.usesDemoData = false;
  Constants.expoConfig!.extra = { eas: { projectId: 'projet' } };
  setPermission(true);
  jest.mocked(Notifications.getExpoPushTokenAsync).mockResolvedValue({ type: 'expo', data: TOKEN });
  jest.mocked(Notifications.useLastNotificationResponse).mockReturnValue(null);
});

afterEach(() => {
  useSessionStore.setState({ user: null, token: null });
  usePushTokenStore.setState({ token: null });
  jest.useRealTimers();
  jest.clearAllMocks();
});

describe('téléphone enregistré', () => {
  it('à l’ouverture si c’est autorisé, puis oublié à la déconnexion', async () => {
    const { db } = await open('/compte');
    await waitFor(() =>
      expect(db.data.pushDevices).toEqual([
        { token: TOKEN, platform: 'ios', userId: DEMO_CLIENT_ID },
      ]),
    );
    await waitFor(() => expect(usePushTokenStore.getState().token).toBe(TOKEN));

    await press('Se déconnecter');
    await waitFor(() => expect(db.data.pushDevices).toEqual([]));
    expect(usePushTokenStore.getState().token).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it.each([
    ['sans autorisation', () => setPermission(false)],
    ['en démo', () => (mockApi.usesDemoData = true)],
    ['sans projet Expo', () => (Constants.expoConfig!.extra = {})],
  ])('jamais %s, et sans poser de question', async (_, prepare) => {
    prepare();
    const { db } = await open('/compte');
    await act(async () => {});
    expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(db.data.pushDevices).toEqual([]);
  });
});

describe('autorisation, dans Mon compte → Notifications', () => {
  const noPush = (user: User) => {
    for (const topic of Object.values(user.notificationPrefs)) topic.push = false;
  };

  it('allumer « Notification » pose la question du téléphone, puis l’enregistre', async () => {
    setPermission(false);
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValue(permission(true));
    const { db } = await open('/mon-compte/notifications', noPush);
    expect(screen.queryByText('Notifications pas autorisées sur ce téléphone')).toBeNull();

    setPermission(true);
    await fireEvent(screen.getByLabelText('Nouveaux messages, Notification'), 'valueChange', true);
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(db.data.pushDevices).toHaveLength(1));
    expect(screen.queryByText('Notifications pas autorisées sur ce téléphone')).toBeNull();
  });

  it('refusé : l’écran le dit et mène aux réglages du téléphone', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    setPermission(false, false);
    await open('/mon-compte/notifications', (user) => {
      user.notificationPrefs.messages.push = true;
    });
    expect(
      await screen.findByText('Notifications pas autorisées sur ce téléphone'),
    ).toBeOnTheScreen();
    await press('Ouvrir les réglages');
    expect(openSettings).toHaveBeenCalled();
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });
});

describe('notification touchée', () => {
  it('ouvre le devis, une seule fois', async () => {
    jest.mocked(Notifications.useLastNotificationResponse).mockReturnValue({
      notification: {
        request: { content: { data: { type: 'new_quote', quoteRequestId: 'qr-1' } } },
      },
    } as unknown as Notifications.NotificationResponse);
    await open('/');
    await waitFor(() => expect(screen).toHavePathname('/demande/qr-1'));
    expect(Notifications.clearLastNotificationResponse).toHaveBeenCalledTimes(1);
  });

  it('chaque type mène au bon écran, selon le compte', () => {
    const { users } = demoApi().db.data;
    const client = users.find((u) => u.id === DEMO_CLIENT_ID)!;
    const provider = users.find((u) => u.id === PROVIDER_ID)!;
    const request = { type: 'new_request', quoteRequestId: 'qr-1' };
    expect(notificationHref(request, provider)).toEqual({
      pathname: '/pro/demande/[id]',
      params: { id: 'qr-1' },
    });
    expect(notificationHref({ type: 'quote_accepted' }, provider)).toBe('/pro/reservations');
    expect(notificationHref({ type: 'booking_confirmed' }, client)).toBe('/reservations');
    const message = { type: 'new_message', conversationId: 'conv-1' };
    expect(notificationHref(message, client)).toMatchObject({ pathname: '/conversations/[id]' });
    expect(notificationHref(message, provider)).toMatchObject({
      pathname: '/pro/conversations/[id]',
    });
    const opportunity = { pathname: '/pro/opportunites/[needId]', params: { needId: 'n-1' } };
    expect(notificationHref({ type: 'new_need', needId: 'n-1' }, provider)).toEqual(opportunity);
    expect(notificationHref({ type: 'need_filled', needId: 'n-1' }, provider)).toEqual(opportunity);
    const proposal = { type: 'new_proposal', eventId: 'e-1', needId: 'n-1' };
    expect(notificationHref(proposal, client)).toEqual({
      pathname: '/evenements/[eventId]/besoins/[needId]',
      params: { eventId: 'e-1', needId: 'n-1' },
    });
    // Destinée à l'autre type de compte, incomplète ou inconnue : on n'ouvre rien.
    expect(notificationHref(request, client)).toBeNull();
    expect(notificationHref({ type: 'new_quote' }, client)).toBeNull();
    expect(notificationHref(proposal, provider)).toBeNull();
    expect(notificationHref({ type: 'new_need' }, provider)).toBeNull();
    expect(notificationHref({ type: 'autre' }, client)).toBeNull();
    expect(notificationHref(undefined, client)).toBeNull();
  });

  it('n’annonce pas un message de la conversation à l’écran', () => {
    const message = { type: 'new_message', conversationId: 'conv-1' };
    expect(isAlreadyOnScreen(message, '/pro/conversations/conv-1')).toBe(true);
    expect(isAlreadyOnScreen(message, '/conversations/conv-2')).toBe(false);
    expect(isAlreadyOnScreen({ type: 'new_quote' }, '/conversations/undefined')).toBe(false);
  });
});
