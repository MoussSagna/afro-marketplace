import {
  onlineManager,
  QueryClientProvider,
  useMutation,
  useQuery,
  type QueryClient,
} from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { getNetworkStateAsync, NetworkStateType, type NetworkState } from 'expo-network';
import { AppState, Pressable, Text } from 'react-native';
import { QueryState } from '@/components/QueryState';
import { NetworkWatcher } from '@/providers/NetworkWatcher';
import { useToastStore } from '@/stores/toasts';
import { isOnline } from './network';
import { createQueryClient } from './queryClient';

const OFFLINE: NetworkState = { type: NetworkStateType.NONE, isConnected: false };
const ONLINE: NetworkState = { type: NetworkStateType.WIFI, isConnected: true };

let mockListener: ((state: NetworkState) => void) | undefined;
const mockRemove = jest.fn();
jest.mock('expo-network', () => ({
  NetworkStateType: { NONE: 'NONE', UNKNOWN: 'UNKNOWN', WIFI: 'WIFI' },
  getNetworkStateAsync: jest.fn(),
  addNetworkStateListener: (listener: (state: NetworkState) => void) => {
    mockListener = listener;
    return { remove: mockRemove };
  },
}));
const phoneIs = (state: NetworkState) => jest.mocked(getNetworkStateAsync).mockResolvedValue(state);
const networkChanges = (state: NetworkState) => act(async () => mockListener?.(state));

const load = jest.fn();
const send = jest.fn();
function Screen() {
  const query = useQuery({ queryKey: ['noms'], queryFn: load });
  const mutation = useMutation({ mutationFn: send });
  return (
    <>
      <QueryState
        isPending={query.isPending}
        isError={query.isError}
        onRetry={() => void query.refetch()}
        loadingLabel="Chargement des noms"
      >
        <Text>{String(query.data)}</Text>
      </QueryState>
      <Pressable accessibilityRole="button" onPress={() => mutation.mutate()}>
        <Text>{mutation.isError ? 'Échec' : 'Envoyer'}</Text>
      </Pressable>
    </>
  );
}

let client: QueryClient | undefined;
async function open(options?: { localData?: boolean }) {
  client = createQueryClient(options);
  await render(
    <QueryClientProvider client={client}>
      <NetworkWatcher />
      <Screen />
    </QueryClientProvider>,
  );
  await act(async () => {});
}
const lastToast = () => useToastStore.getState().toasts[0]?.title;

beforeEach(() => {
  jest.clearAllMocks();
  phoneIs(ONLINE);
  load.mockResolvedValue('Awa');
});
afterEach(() => {
  client?.clear();
  onlineManager.setOnline(true);
  useToastStore.setState({ toasts: [] });
});

describe('isOnline', () => {
  it('hors ligne seulement quand c’est sûr', () => {
    expect(isOnline(ONLINE)).toBe(true);
    expect(isOnline(OFFLINE)).toBe(false);
    expect(isOnline({})).toBe(true);
    expect(isOnline({ type: NetworkStateType.UNKNOWN, isConnected: false })).toBe(true);
  });
});

describe('Hors ligne', () => {
  it('ouvrir un écran sans réseau : « hors ligne », puis tout se charge seul au retour', async () => {
    phoneIs(OFFLINE);
    onlineManager.setOnline(false);
    await open();
    expect(screen.getByRole('header', { name: 'Tu es hors ligne' })).toBeOnTheScreen();
    expect(load).not.toHaveBeenCalled();

    await networkChanges(ONLINE);
    expect(await screen.findByText('Awa')).toBeOnTheScreen();
    expect(lastToast()).toBe('Connexion rétablie');
  });

  it('le réseau part : un toast, et ce qui est chargé reste affiché', async () => {
    await open();
    expect(await screen.findByText('Awa')).toBeOnTheScreen();
    expect(lastToast()).toBeUndefined();
    await networkChanges(OFFLINE);
    expect(lastToast()).toBe('Tu es hors ligne');
    expect(screen.getByText('Awa')).toBeOnTheScreen();
  });

  it('une action échoue tout de suite, au lieu de partir plus tard en silence', async () => {
    send.mockRejectedValue(new Error('Pas de réseau'));
    await open();
    await networkChanges(OFFLINE);
    await fireEvent.press(screen.getByRole('button', { name: 'Envoyer' }));
    expect(await screen.findByText('Échec')).toBeOnTheScreen();
    await networkChanges(ONLINE);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('données de démo : elles sont dans le téléphone, l’app marche sans réseau', async () => {
    phoneIs(OFFLINE);
    onlineManager.setOnline(false);
    await open({ localData: true });
    expect(await screen.findByText('Awa')).toBeOnTheScreen();
  });

  it('relit l’état quand l’app revient à l’écran, et s’arrête quand elle se ferme', async () => {
    const listen = jest.spyOn(AppState, 'addEventListener');
    await open();
    const onChange = listen.mock.calls.find(([type]) => type === 'change')![1];
    phoneIs(OFFLINE);
    await act(async () => onChange('active'));
    expect(onlineManager.isOnline()).toBe(false);
    await screen.unmount();
    expect(mockRemove).toHaveBeenCalled();
    listen.mockRestore();
  });
});
