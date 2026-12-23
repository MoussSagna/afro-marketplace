import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheet } from './BottomSheet';
import { Button, Input, Text } from './ui';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const onClose = jest.fn();
const sheet = (visible: boolean, name = 'Awa') => (
  <SafeAreaProvider initialMetrics={metrics}>
    <BottomSheet visible={visible} onClose={onClose} title={name} closeLabel="Fermer">
      <Text>{`Fiche de ${name}`}</Text>
      <Input label="Note" />
    </BottomSheet>
  </SafeAreaProvider>
);

beforeEach(() => onClose.mockClear());

describe('BottomSheet (le panneau du bas piloté par `visible`)', () => {
  it('suit `visible`, met à jour son contenu et se rouvre', async () => {
    const { rerender } = await render(sheet(false));
    expect(screen.queryByText('Fiche de Awa')).toBeNull();
    await rerender(sheet(true));
    expect(screen.getByText('Fiche de Awa')).toBeOnTheScreen();
    await rerender(sheet(true, 'Moussa'));
    expect(screen.getByRole('header', { name: 'Moussa' })).toBeOnTheScreen();

    await rerender(sheet(false));
    expect(screen.queryByText('Fiche de Moussa')).toBeNull();
    // Fermé par l'écran : `onClose` ne le lui répète pas.
    expect(onClose).not.toHaveBeenCalled();
    await rerender(sheet(true));
    expect(screen.getByText('Fiche de Awa')).toBeOnTheScreen();
  });

  it('la croix ferme et prévient l’écran, une seule fois', async () => {
    const { rerender } = await render(sheet(true));
    await fireEvent.press(screen.getByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await rerender(sheet(false));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('garde le même bouton de pied quand le contenu change', async () => {
    const onSend = jest.fn();
    function Form() {
      const [note, setNote] = useState('');
      return (
        <SafeAreaProvider initialMetrics={metrics}>
          <BottomSheet
            visible
            onClose={onClose}
            title="Signaler"
            closeLabel="Fermer"
            footer={
              <Button disabled={!note} onPress={() => onSend(note)}>
                Envoyer
              </Button>
            }
          >
            <Input label="Note" value={note} onChangeText={setNote} />
          </BottomSheet>
        </SafeAreaProvider>
      );
    }
    await render(<Form />);
    const send = screen.getByRole('button', { name: 'Envoyer' });
    expect(send).toBeDisabled();
    await fireEvent.changeText(screen.getByLabelText('Note'), 'Bonjour');
    // `send` a été lu avant la frappe : s'il répond encore, c'est qu'il n'a pas été remonté.
    await fireEvent.press(send);
    expect(onSend).toHaveBeenCalledWith('Bonjour');
  });
});
