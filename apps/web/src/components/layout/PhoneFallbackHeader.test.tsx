import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/**
 * Téléphone : plus de navbar côté client et visiteur (10/12/2026). Une page sans onglets et sans en-tête propre
 * reçoit l'en-tête de secours (« Retour ») ; les autres n'en ont pas.
 */
simulatePhoneViewport();

const navbarOf = () =>
  screen.getAllByRole('link', { name: 'Wenzee, accueil' })[0]!.closest('header')!;

describe('Téléphone : plus de navbar côté client', () => {
  it('avec la barre d’onglets (accueil) : ni navbar ni en-tête de secours', async () => {
    renderRoute('/');
    await screen.findByRole('navigation', { name: 'Onglets' });
    expect(navbarOf()).toHaveClass('max-md:hidden');
    expect(screen.queryByTestId('phone-fallback-header')).toBeNull();
  });

  it('fiche introuvable (ni onglets ni en-tête propre) : en-tête de secours, Retour ramène à l’accueil', async () => {
    const { router } = renderRoute('/prestataires/nimporte-quoi');
    await screen.findByRole('heading', { name: 'Page introuvable' });
    expect(navbarOf()).toHaveClass('max-md:hidden');
    const header = screen.getByTestId('phone-fallback-header');
    await userEvent.click(within(header).getByRole('button', { name: 'Retour' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });

  it('une page avec son propre en-tête (fiche prestataire) : pas d’en-tête de secours en plus', async () => {
    renderRoute('/prestataires/saveurs-de-dakar');
    await screen.findByTestId('provider-mobile-header');
    expect(screen.queryByTestId('phone-fallback-header')).toBeNull();
  });

  it('espace prestataire : pas de navbar, la barre d’onglets du mode pro', async () => {
    renderRoute('/pro', { as: 'user-saveurs-de-dakar' });
    await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' });
    expect(screen.getByRole('navigation', { name: 'Onglets' })).toHaveAttribute(
      'data-side',
      'provider',
    );
    expect(navbarOf()).toHaveClass('max-md:hidden');
    expect(screen.queryByTestId('phone-fallback-header')).toBeNull();
  });

  it('formulaire de devis (sans onglets) : en-tête de secours, Retour ramène au tableau de bord', async () => {
    const { router } = renderRoute('/pro/demandes/req-1/devis', { as: 'user-saveurs-de-dakar' });
    const header = await screen.findByTestId('phone-fallback-header');
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).toBeNull();
    await userEvent.click(within(header).getByRole('button', { name: 'Retour' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/pro'));
  });
});
