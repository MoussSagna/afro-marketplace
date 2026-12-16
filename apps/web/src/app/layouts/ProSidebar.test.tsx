import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useProSidebarStore } from '@/stores/proSidebar';
import { renderRoute } from '@/test/renderRoute';

/** Le menu latéral rétractable de l'espace pro (15/12/2026) : ouvert 280 px, réduit 76 px aux icônes. */
const PRO = { as: 'user-saveurs-de-dakar' } as const;

const sidebar = async () =>
  (await screen.findByRole('navigation', { name: 'Espace prestataire' })).closest('aside')!;

describe('Espace pro : menu latéral rétractable', () => {
  it('ouvert par défaut : libellés, badge « Espace prestataire », bloc du bas, bouton « Réduire »', async () => {
    renderRoute('/pro', PRO);
    const aside = await sidebar();
    expect(aside).toHaveAttribute('data-collapsed', 'false');
    expect(aside).toHaveClass('w-[280px]');
    expect(within(aside).getByText('Espace prestataire')).toBeInTheDocument();
    const button = within(aside).getByRole('button', { name: 'Réduire le menu' });
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('pro-promo')).not.toHaveAttribute('aria-hidden');
  });

  it('réduit : 76 px, icônes seules, liens et pastilles gardés, état mémorisé', async () => {
    const user = userEvent.setup();
    renderRoute('/pro', PRO);
    const aside = await sidebar();
    await user.click(within(aside).getByRole('button', { name: 'Réduire le menu' }));

    expect(aside).toHaveAttribute('data-collapsed', 'true');
    expect(aside).toHaveClass('w-[76px]');
    expect(within(aside).queryByText('Espace prestataire')).toBeNull();
    expect(within(aside).getByRole('button', { name: 'Développer le menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    // Les liens gardent leur nom (lecteurs d'écran), leur page active et leur pastille.
    const side = within(aside).getByRole('navigation', { name: 'Espace prestataire' });
    expect(within(side).getByRole('link', { name: 'Tableau de bord' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const requests = within(side).getByRole('link', { name: /^Demandes reçues/ });
    expect(await within(requests).findByText('à traiter')).toBeInTheDocument();
    expect(within(side).getByText('Demandes reçues')).toHaveClass('opacity-0');
    // Le bloc du bas disparaît (et n'est plus atteignable au clavier).
    expect(screen.getByTestId('pro-promo')).toHaveAttribute('aria-hidden', 'true');
    // Gardé dans le navigateur.
    const saved = JSON.parse(localStorage.getItem('afro-marketplace:pro-sidebar') ?? '{}');
    expect(saved.state.collapsed).toBe(true);

    await user.click(within(aside).getByRole('button', { name: 'Développer le menu' }));
    expect(aside).toHaveAttribute('data-collapsed', 'false');
    expect(within(side).getByText('Demandes reçues')).toHaveClass('opacity-100');
  });

  it('réduit : infobulle à droite au focus clavier, aucune quand il est ouvert', async () => {
    const user = userEvent.setup();
    useProSidebarStore.setState({ collapsed: true });
    renderRoute('/pro', PRO);
    const aside = await sidebar();
    const side = within(aside).getByRole('navigation', { name: 'Espace prestataire' });
    // Le bouton « Développer », puis le premier lien.
    await user.tab();
    await user.tab();
    await user.tab();
    expect(within(side).getByRole('link', { name: 'Tableau de bord' })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Tableau de bord');

    await user.click(within(aside).getByRole('button', { name: 'Développer le menu' }));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});
