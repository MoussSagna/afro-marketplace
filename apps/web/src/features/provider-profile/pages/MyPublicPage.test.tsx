import { mockDb } from '@afro/common/mocks';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/** Sprint 5 de l'espace pro (15/12/2026) : « Ma page publique », la fiche vue comme un client. */
const PRO = { as: 'user-saveurs-de-dakar' } as const;
const myProfile = () => mockDb.data.providers.find((p) => p.userId === 'user-saveurs-de-dakar')!;

describe('Ma page publique (espace pro)', () => {
  it('montre la vraie fiche dans l’espace pro, avec le bandeau d’aperçu', async () => {
    renderRoute('/pro/ma-page', PRO);

    expect(
      await screen.findByRole('heading', { level: 1, name: /Saveurs de Dakar/ }),
    ).toBeInTheDocument();
    // Toujours dans l'espace pro : le menu latéral est là, « Ma page publique » actif.
    const side = screen.getByRole('navigation', { name: 'Espace prestataire' });
    expect(within(side).getByRole('link', { name: 'Ma page publique' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const banner = screen.getByRole('region', { name: 'Aperçu de ta page publique' });
    expect(within(banner).getByRole('link', { name: 'Modifier ma fiche' })).toHaveAttribute(
      'href',
      '/pro/profil',
    );
    // Le client verrait « Demander un devis » : ici, désactivé.
    const panel = screen.getByRole('complementary', { name: 'Ce que voit le client' });
    expect(within(panel).getByRole('button', { name: 'Demander un devis' })).toBeDisabled();
    expect(within(panel).getByText(/^(À partir de .+|Sur devis)$/)).toBeInTheDocument();
  });

  it('copie le lien public', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderRoute('/pro/ma-page', PRO);

    await user.click(await screen.findByRole('button', { name: 'Copier le lien' }));
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/prestataires/${myProfile().slug}`,
    );
    expect(await screen.findByRole('button', { name: 'Lien copié' })).toBeInTheDocument();
  });

  it('montre la complétude de la fiche, visible seulement par le prestataire', async () => {
    myProfile().siret = undefined;
    renderRoute('/pro/ma-page', PRO);
    const tip = await screen.findByRole('complementary', { name: 'Visible seulement par toi' });
    expect(tip).toHaveTextContent(/complète à \d+ %/);
    expect(within(tip).getByRole('link', { name: /Compléter ma fiche/ })).toHaveAttribute(
      'href',
      '/pro/profil',
    );
  });

  it('fiche pas encore publiée : un message au lieu de la page', async () => {
    myProfile().status = 'pending_review';
    renderRoute('/pro/ma-page', PRO);
    expect(
      await screen.findByRole('heading', { name: 'Ta page n’est pas encore en ligne' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Compléter ma fiche' })).toHaveAttribute(
      'href',
      '/pro/profil',
    );
  });
});
