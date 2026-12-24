import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { toast, useToastStore } from '@/stores/toasts';
import { Toaster } from './Toaster';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, right: 0, bottom: 34, left: 0 },
};
const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions');
const screenReader = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled');

async function open() {
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <Toaster />
    </SafeAreaProvider>,
  );
}
const show = (options: Parameters<typeof toast>[0]) => act(async () => void toast(options));
const wait = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
const undo = { label: 'Annuler', onPress: jest.fn() };

beforeEach(() => {
  jest.useFakeTimers();
  announce.mockReset();
  screenReader.mockReset().mockResolvedValue(false);
});
afterEach(() => {
  useToastStore.setState({ toasts: [] });
  jest.useRealTimers();
});

describe('Toaster', () => {
  it('VoiceOver lit le toast, une seule fois', async () => {
    await open();
    await show({ title: 'Tu es hors ligne', description: 'Ce qui est déjà chargé reste visible.' });
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith(
      'Tu es hors ligne. Ce qui est déjà chargé reste visible.',
      { queue: true },
    );
  });

  it('part tout seul : 5 s, ou 8 s avec une action', async () => {
    await open();
    await show({ title: 'Prestataire ajouté' });
    await wait(5000);
    expect(screen.queryByText('Prestataire ajouté')).toBeNull();

    await show({ title: 'Événement supprimé', action: undo });
    await wait(7000);
    expect(screen.getByText('Événement supprimé')).toBeOnTheScreen();
    await wait(1000);
    expect(screen.queryByText('Événement supprimé')).toBeNull();
  });

  it('avec un lecteur d’écran, un toast avec une action attend qu’on le ferme', async () => {
    screenReader.mockResolvedValue(true);
    await open();
    await show({ title: 'Événement supprimé', action: undo });
    await wait(60_000);
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Fermer' }));
    expect(screen.queryByText('Événement supprimé')).toBeNull();
  });
});
