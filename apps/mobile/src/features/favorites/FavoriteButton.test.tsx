import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';
import { useFavoritesStore } from '@/stores/favorites';
import { FavoriteButton } from './FavoriteButton';

afterEach(() => {
  useFavoritesStore.getState().clear();
  jest.restoreAllMocks();
});

describe('FavoriteButton', () => {
  it('le cœur touché bat à l’ajout, pas au retrait ; les autres cœurs ne bougent pas', async () => {
    const beat = jest.spyOn(Reanimated, 'withSequence');
    await render(
      <>
        <FavoriteButton providerId="p1" providerName="Awa" />
        <FavoriteButton providerId="p1" providerName="Awa" />
      </>,
    );
    await fireEvent.press(screen.getAllByRole('button', { name: 'Ajouter Awa aux favoris' })[0]!);
    expect(beat).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getAllByRole('button', { name: 'Retirer Awa des favoris' })[0]!);
    expect(beat).toHaveBeenCalledTimes(1);
    expect(useFavoritesStore.getState().ids).toEqual([]);
  });
});
