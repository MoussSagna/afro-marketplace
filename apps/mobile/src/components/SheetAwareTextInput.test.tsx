import { render, screen } from '@testing-library/react-native';
import { Text as MockText } from 'react-native';
import { InBottomSheetContext } from './inBottomSheet';
import { Input } from './ui';

jest.mock('@gorhom/bottom-sheet', () => ({
  BottomSheetTextInput: () => <MockText>champ du panneau</MockText>,
}));

it('prend le champ de @gorhom/bottom-sheet dans un panneau, et seulement là', async () => {
  const { rerender } = await render(<Input label="Prénom" />);
  expect(screen.getByLabelText('Prénom')).toBeOnTheScreen();
  expect(screen.queryByText('champ du panneau')).toBeNull();
  await rerender(
    <InBottomSheetContext.Provider value>
      <Input label="Prénom" />
    </InBottomSheetContext.Provider>,
  );
  expect(screen.getByText('champ du panneau')).toBeOnTheScreen();
});
