import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

const PRO = 'user-saveurs-de-dakar';

describe('Réservations du prestataire (ordinateur)', () => {
  it('range les réservations en 3 onglets, avec une carte par réservation', async () => {
    renderRoute('/pro/reservations', { as: PRO });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Réservations' }),
    ).toBeInTheDocument();
    const upcoming = await screen.findByRole('tab', { name: /À venir/ });
    expect(upcoming).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /Passées/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Annulées/ })).toBeInTheDocument();

    const panel = screen.getByRole('tabpanel');
    const cards = within(panel).getAllByRole('article');
    expect(upcoming).toHaveTextContent(String(cards.length));
    const first = cards[0]!;
    expect(within(first).getByText(/^(Aujourd’hui|Demain|Dans \d+ jours)$/)).toBeInTheDocument();
    expect(within(first).getByText(/^Devis /)).toBeInTheDocument();
    expect(within(first).getByRole('link', { name: 'Détails' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/pro\/demandes\/qr-/),
    );
    expect(await within(first).findByRole('link', { name: 'Message' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/pro\/messages\/conv-/),
    );
    expect(screen.getByRole('complementary', { name: 'Après l’événement' })).toHaveTextContent(
      /\d+ événements? passés? · \d+ avis reçus?/,
    );
  });

  it('garde l’onglet dans l’adresse et ouvre le détail d’une réservation passée', async () => {
    const { router } = renderRoute('/pro/reservations', { as: PRO });
    await userEvent.click(await screen.findByRole('tab', { name: /Passées/ }));
    expect(router.state.location.search).toBe('?onglet=passees');

    const panel = screen.getByRole('tabpanel');
    const first = within(panel).getAllByRole('article')[0]!;
    // Pas de compte à rebours pour une réservation passée.
    expect(within(first).queryByText(/^Dans \d+ jours$/)).not.toBeInTheDocument();
    await userEvent.click(within(first).getByRole('link', { name: 'Détails' }));
    expect(router.state.location.pathname).toMatch(/^\/pro\/demandes\/qr-/);
  });

  it('est dans le menu latéral, entre « Demandes reçues » et « Messages »', async () => {
    renderRoute('/pro/reservations', { as: PRO });
    const side = await screen.findByRole('navigation', { name: 'Espace prestataire' });
    expect(within(side).getByRole('link', { name: 'Réservations' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
