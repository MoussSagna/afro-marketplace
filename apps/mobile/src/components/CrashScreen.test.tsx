import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { startErrorMonitoring } from '@/lib/errorMonitoring';
import { CrashScreen } from './CrashScreen';

let broken = true;
function Fragile() {
  if (broken) throw new Error('écran cassé');
  return null;
}

afterEach(() => {
  jest.restoreAllMocks();
  startErrorMonitoring({ dsn: undefined, usesDemoData: true }, jest.fn());
});

it('un écran plante : un message clair, la panne signalée, et « Réessayer » relance', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const send = jest.fn();
  startErrorMonitoring({ dsn: 'https://cle@exemple.io/1', usesDemoData: false }, () => send);

  await renderRouter({ index: { default: Fragile, ErrorBoundary: CrashScreen } });
  expect(await screen.findByText('Un problème est survenu')).toBeOnTheScreen();
  expect(send).toHaveBeenCalledWith(expect.objectContaining({ message: 'écran cassé' }));

  broken = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
  expect(screen.queryByText('Un problème est survenu')).toBeNull();
});
