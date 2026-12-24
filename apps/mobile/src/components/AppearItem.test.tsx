import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { appearDelay } from './appearDelay';
import { AppearItem } from './AppearItem';

describe('AppearItem', () => {
  it('les 8 premières cartes se suivent, les autres sont là tout de suite', () => {
    expect([0, 1, 7].map(appearDelay)).toEqual([0, 40, 280]);
    expect(appearDelay(8)).toBeNull();
  });

  it('montre toujours son contenu', async () => {
    await render(
      <>
        <AppearItem index={0}>
          <Text>Première</Text>
        </AppearItem>
        <AppearItem index={30}>
          <Text>Loin dans la liste</Text>
        </AppearItem>
      </>,
    );
    expect(screen.getByText('Première')).toBeOnTheScreen();
    expect(screen.getByText('Loin dans la liste')).toBeOnTheScreen();
  });
});
