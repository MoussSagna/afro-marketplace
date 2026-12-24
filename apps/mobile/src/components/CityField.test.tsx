import type { Commune } from '@afro/common';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useState } from 'react';
import { demoApi, mockGeoApi, testProviders } from '@/test/demoApi';
import { CityField } from './CityField';

const onCommuneSelect = jest.fn<void, [Commune]>();

function Field() {
  const [city, setCity] = useState('');
  return (
    <CityField label="Ville" value={city} onChange={setCity} onCommuneSelect={onCommuneSelect} />
  );
}

const open = () => render(<Field />, { wrapper: testProviders(demoApi().api) });
const type = (text: string) => fireEvent.changeText(screen.getByLabelText('Ville'), text);

beforeEach(() => onCommuneSelect.mockClear());

describe('CityField', () => {
  it('propose les communes avec leur département, et remplit le champ au toucher', async () => {
    mockGeoApi();
    await open();
    await type('saint');
    // Les deux Saint-Denis se distinguent par leur département.
    expect(
      await screen.findByRole('button', { name: 'Saint-Denis, La Réunion (974)' }),
    ).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Saint-Denis, Seine-Saint-Denis (93)' }),
    );
    expect(screen.getByLabelText('Ville')).toHaveProp('value', 'Saint-Denis');
    expect(onCommuneSelect.mock.calls[0]![0].code).toBe('93066');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('rien avant 2 lettres ; commune inconnue : le texte tapé reste', async () => {
    mockGeoApi();
    await open();
    await type('p');
    expect(screen.queryByLabelText('Communes proposées')).toBeNull();
    await type('Dakar');
    expect(await screen.findByText(/Aucune commune trouvée/)).toBeOnTheScreen();
    expect(screen.getByLabelText('Ville')).toHaveProp('value', 'Dakar');
    await fireEvent(screen.getByLabelText('Ville'), 'blur');
    expect(screen.queryByText(/Aucune commune trouvée/)).toBeNull();
  });

  it('API en panne : la saisie reste possible', async () => {
    await open();
    await type('Lyon');
    // Un deuxième essai part après 1 s (`retry: 1`).
    await waitFor(() => expect(screen.getByText(/Suggestions indisponibles/)).toBeOnTheScreen());
    expect(screen.getByLabelText('Ville')).toHaveProp('value', 'Lyon');
  });
});
