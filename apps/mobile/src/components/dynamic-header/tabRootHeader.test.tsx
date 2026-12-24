import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TabRootHeader } from './TabRootHeader';
import { useTabRootHeader } from './useTabRootHeader';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, right: 0, bottom: 34, left: 0 },
};
const onCreate = jest.fn();
const onScroll = jest.fn();
beforeEach(() => jest.clearAllMocks());

/** Un écran d'onglet réduit à l'essentiel : grand titre dans la liste, barre par-dessus. */
function Tab({ enabled }: { enabled?: boolean }) {
  const header = useTabRootHeader(onScroll);
  return (
    <SafeAreaProvider initialMetrics={METRICS}>
      <ScrollView {...header.scrollProps} testID="list">
        <View {...header.titleProps} testID="title" />
      </ScrollView>
      <TabRootHeader
        {...header.barProps}
        title="Mes événements"
        enabled={enabled}
        actions={
          <Pressable accessibilityRole="button" accessibilityLabel="Créer" onPress={onCreate}>
            <Text>+</Text>
          </Pressable>
        }
      />
    </SafeAreaProvider>
  );
}

/** Le grand titre est à 16 pt du haut de la liste et mesure 34 pt : il est sorti à 50 pt. */
async function open(props: { enabled?: boolean } = {}) {
  await render(<Tab {...props} />);
  await fireEvent(screen.getByTestId('title'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 16, width: 390, height: 34 } },
  });
}
/** Le faux Reanimated n'anime pas : on re-rend pour voir la nouvelle position. */
async function scrollTo(y: number, props: { enabled?: boolean } = {}) {
  await fireEvent.scroll(screen.getByTestId('list'), { nativeEvent: { contentOffset: { y } } });
  await screen.rerender(<Tab {...props} />);
}
const bar = () => screen.getByTestId('tab-root-header', { includeHiddenElements: true });
const opacity = () => StyleSheet.flatten(bar().props.style).opacity as number;

describe('Barre des écrans d’onglet', () => {
  it('en haut de page : invisible, et son bouton ne se lit pas', async () => {
    await open();
    await scrollTo(0);
    expect(opacity()).toBe(0);
    expect(bar().props.pointerEvents).toBe('none');
    expect(screen.queryByRole('button', { name: 'Créer' })).toBeNull();
  });

  it('apparaît en fondu quand le grand titre sort de l’écran, et repart quand il revient', async () => {
    await open();
    await scrollTo(30);
    expect(opacity()).toBeCloseTo(0.5);
    await scrollTo(50);
    expect(opacity()).toBe(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Créer' }));
    expect(onCreate).toHaveBeenCalledTimes(1);

    await scrollTo(0);
    expect(opacity()).toBe(0);
    expect(screen.queryByRole('button', { name: 'Créer' })).toBeNull();
  });

  it('le titre de la barre est un doublon : caché aux lecteurs d’écran', async () => {
    await open();
    await scrollTo(200);
    expect(screen.queryByText('Mes événements')).toBeNull();
    expect(screen.getByText('Mes événements', { includeHiddenElements: true })).toBeTruthy();
  });

  it('« enabled » à faux (mode sélection) : cachée même après défilement', async () => {
    await open({ enabled: false });
    await scrollTo(200, { enabled: false });
    expect(opacity()).toBe(0);
    expect(bar().props.pointerEvents).toBe('none');
  });

  it('prévient l’autre suivi du défilement (la barre d’onglets qui se rétracte)', async () => {
    await open();
    await scrollTo(120);
    expect(onScroll).toHaveBeenCalledTimes(1);
  });
});
