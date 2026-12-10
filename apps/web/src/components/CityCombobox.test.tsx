import { GEO_API_URL, type Commune } from '@afro/common';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/server';
import { CityCombobox } from './CityCombobox';

function Harness({ onSelect }: { onSelect?: (commune: Commune) => void }) {
  const [city, setCity] = useState('');
  return (
    <>
      <CityCombobox label="Ville" value={city} onValueChange={setCity} onCommuneSelect={onSelect} />
      <output>{city}</output>
    </>
  );
}

function renderCombobox(onSelect?: (commune: Commune) => void) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <Harness onSelect={onSelect} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

describe('CityCombobox', () => {
  it('propose les communes de France pendant la frappe et remplit la ville choisie', async () => {
    const onSelect = vi.fn();
    const user = renderCombobox(onSelect);
    await user.type(screen.getByRole('combobox', { name: 'Ville' }), 'saint-d');

    const options = await screen.findAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Saint-DenisLa Réunion (974)',
      'Saint-DenisSeine-Saint-Denis (93)',
    ]);

    await user.click(options[1]!);
    expect(screen.getByRole('combobox')).toHaveValue('Saint-Denis');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ code: '93066' }));
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('se pilote au clavier : flèches puis Entrée', async () => {
    const onSelect = vi.fn();
    const user = renderCombobox(onSelect);
    await user.type(screen.getByRole('combobox'), 'mont');
    await screen.findAllByRole('option');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ code: '62588' }));
  });

  it('attend 300 ms après la dernière lettre : un seul appel pour un mot tapé', async () => {
    const queries: string[] = [];
    server.events.on('request:start', ({ request }) => {
      if (request.url.startsWith(GEO_API_URL))
        queries.push(new URL(request.url).searchParams.get('nom')!);
    });
    const user = renderCombobox();
    await user.type(screen.getByRole('combobox'), 'Nanterre');
    await screen.findByRole('option', { name: /Nanterre/ });
    expect(queries).toEqual(['Nanterre']);
    server.events.removeAllListeners();
  });

  it('ne cherche pas avant 2 lettres et garde le texte libre', async () => {
    const user = renderCombobox();
    await user.type(screen.getByRole('combobox'), 'Z');
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.type(screen.getByRole('combobox'), 'zzz');
    expect(await screen.findByText(/Aucune commune trouvée/)).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('Zzzz');
  });

  it('reste utilisable si l’API Géo ne répond pas', async () => {
    server.use(http.get(`${GEO_API_URL}/communes`, () => new HttpResponse(null, { status: 503 })));
    const user = renderCombobox();
    await user.type(screen.getByRole('combobox'), 'Paris');
    expect(await screen.findByText(/Suggestions indisponibles/)).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('Paris');
  });
});
