import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mockDb } from '@afro/common/mocks';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

const PRO = { as: 'user-saveurs-de-dakar' } as const;

/** Sprint T5 (17/12/2026) : l'agenda sur téléphone (maquette `telephone-agenda/`). */
describe('Agenda sur téléphone', () => {
  it('toucher un jour libre le sélectionne, puis « Bloquer ce jour » / « Débloquer ce jour »', async () => {
    renderRoute('/pro/agenda', PRO);
    expect(await screen.findByTestId('agenda-phone')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Agenda' })).toHaveClass('sr-only');
    await userEvent.click(screen.getByRole('button', { name: 'Mois suivant' }));
    // Le dernier jour libre du mois (le 1er janvier, par exemple, est bloqué dans les données de démo).
    const free = (await screen.findAllByRole('button', { name: / : libre$/ })).at(-1);
    const name = free!.getAttribute('aria-label')!.split(' : ')[0]!;

    await userEvent.click(free!);
    // Sélectionné, pas encore bloqué.
    expect(free).toHaveAttribute('aria-pressed', 'true');
    const detail = screen.getByRole('region', { name: `Le ${name}` });
    expect(within(detail).getByText('Libre')).toBeInTheDocument();

    await userEvent.click(within(detail).getByRole('button', { name: 'Bloquer ce jour' }));
    expect(await screen.findByRole('button', { name: `${name} : bloqué` })).toBeInTheDocument();
    await userEvent.click(await within(detail).findByRole('button', { name: 'Débloquer ce jour' }));
    expect(await screen.findByRole('button', { name: `${name} : libre` })).toBeInTheDocument();
  });

  it('un jour réservé montre la réservation, qui ouvre la demande', async () => {
    renderRoute('/pro/agenda', PRO);
    await screen.findByTestId('agenda-phone');
    // Les données de démo ont une réservation à venir dans les semaines qui viennent.
    let booked: HTMLElement[] = [];
    for (let i = 0; i < 12; i++) {
      try {
        booked = await screen.findAllByRole('button', { name: / : réservé/ }, { timeout: 500 });
        break;
      } catch {
        await userEvent.click(screen.getByRole('button', { name: 'Mois suivant' }));
      }
    }
    await userEvent.click(booked[0]!);
    const card = await screen.findByRole('article');
    expect(within(card).getByRole('link', { name: /^.+ · .+$/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/pro\/demandes\/qr-/),
    );
  });

  it('« max. par jour » s’ouvre en panneau du bas avec − / +', async () => {
    renderRoute('/pro/agenda', PRO);
    const before = mockDb.data.providers.find(
      (p) => p.slug === 'saveurs-de-dakar',
    )!.maxBookingsPerDay;
    await userEvent.click(await screen.findByRole('button', { name: /max\. par jour/ }));
    const sheet = await screen.findByRole('dialog', { name: 'Réservations par jour' });
    await userEvent.click(within(sheet).getByRole('button', { name: 'Une de plus' }));
    await userEvent.click(within(sheet).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() =>
      expect(
        mockDb.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!.maxBookingsPerDay,
      ).toBe(before + 1),
    );
    expect(
      await screen.findByRole('button', { name: `${before + 1} max. par jour`, hidden: true }),
    ).toBeInTheDocument();
  });
});
