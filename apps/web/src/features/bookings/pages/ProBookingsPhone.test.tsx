import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

const PRO = { as: 'user-saveurs-de-dakar' } as const;

/** Sprint T4 (17/12/2026) : « Réservations » sur téléphone (maquette `telephone-reservations/`). */
describe('Réservations sur téléphone', () => {
  it('pas de titre visible, des pastilles et des cartes compactes', async () => {
    renderRoute('/pro/reservations', PRO);
    const panel = await screen.findByRole('tabpanel');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Réservations' }).closest('header'),
    ).toHaveClass('sr-only');
    const header = screen.getByTestId('bookings-phone-header');
    expect(within(header).getAllByRole('tab')).toHaveLength(3);
    expect(
      within(panel).getByText(/^\d+ réservations? · la plus proche d’abord$/),
    ).toBeInTheDocument();

    const first = within(panel).getAllByRole('article')[0]!;
    expect(within(first).getByRole('heading', { name: /^.+ · .+$/ })).toBeInTheDocument();
    expect(within(first).getByText(/^(Aujourd’hui|Demain|Dans \d+ jours)$/)).toBeInTheDocument();
    expect(within(first).getByRole('link', { name: 'Détails' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/pro\/demandes\/qr-/),
    );
    expect(await within(first).findByRole('link', { name: /^Écrire à / })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/pro\/messages\/conv-/),
    );
    expect(screen.getByRole('complementary', { name: 'Après l’événement' })).toBeInTheDocument();
  });

  it('les passées montrent l’avis et pas de boutons', async () => {
    renderRoute('/pro/reservations?onglet=passees', PRO);
    const panel = await screen.findByRole('tabpanel');
    expect(within(panel).getByText(/· la plus récente d’abord$/)).toBeInTheDocument();
    const cards = within(panel).getAllByRole('article');
    expect(within(panel).getAllByText(/^(Avis reçu|Avis à répondre)$/).length).toBeGreaterThan(0);
    expect(within(cards[0]!).queryByRole('link', { name: 'Détails' })).not.toBeInTheDocument();
  });

  it('s’ouvre depuis l’onglet « Profil » et depuis la case du tableau de bord', async () => {
    const { router } = renderRoute('/pro/compte', PRO);
    const main = await screen.findByRole('main');
    await userEvent.click(
      await within(main).findByRole('link', { name: /^Réservations\s*Les devis/ }),
    );
    expect(router.state.location.pathname).toBe('/pro/reservations');

    renderRoute('/pro', PRO);
    const tile = await screen.findByRole('link', { name: /réservations à venir/ });
    expect(tile).toHaveAttribute('href', '/pro/reservations');
  });
});
