import { mockDb } from '@afro/common/mocks';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

const PRO = { as: 'user-saveurs-de-dakar' } as const;
const myProfile = () => mockDb.data.providers.find((p) => p.userId === 'user-saveurs-de-dakar')!;

/** Sprint T7 (17/12/2026) : « Ma page publique » sur téléphone (maquette `telephone-page-publique/`). */
describe('Ma page publique sur téléphone', () => {
  it('la page du client, avec « Aperçu · vue client » et « Modifier ma fiche » en bas', async () => {
    renderRoute('/pro/ma-page', PRO);

    expect(
      await screen.findByRole('heading', { level: 1, name: /Saveurs de Dakar/ }),
    ).toBeInTheDocument();
    // Pas de bandeau brun ni de panneau « Demander un devis » désactivé.
    expect(screen.queryByRole('region', { name: 'Aperçu de ta page publique' })).toBeNull();
    expect(screen.queryByRole('complementary', { name: 'Ce que voit le client' })).toBeNull();

    const header = screen.getByTestId('provider-mobile-header');
    expect(within(header).getByTestId('preview-badge')).toHaveTextContent('Aperçu · vue client');
    expect(within(header).getByRole('button', { name: 'Retour' })).toBeInTheDocument();
    expect(within(header).queryByRole('button', { name: /favoris/i })).toBeNull();

    const footer = screen.getByTestId('provider-mobile-footer');
    expect(within(footer).getByRole('link', { name: 'Modifier ma fiche' })).toHaveAttribute(
      'href',
      '/pro/profil',
    );
    expect(within(footer).queryByText('Demander un devis')).toBeNull();
    // La barre d'onglets pro est cachée sur cette page.
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).toBeNull();
  });

  it('Partager ouvre le panneau du bas et copie le lien public', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderRoute('/pro/ma-page', PRO);

    await user.click(await screen.findByRole('button', { name: 'Partager ma page' }));
    const sheet = await screen.findByRole('dialog', { name: 'Partager ma page' });
    expect(within(sheet).getByTestId('public-page-url')).toHaveTextContent(
      `/prestataires/${myProfile().slug}`,
    );
    await user.click(within(sheet).getByRole('button', { name: 'Copier le lien' }));
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/prestataires/${myProfile().slug}`,
    );
    expect(within(sheet).getByRole('button', { name: 'Lien copié' })).toBeInTheDocument();
  });

  it('fiche incomplète : le conseil « Visible seulement par toi » sous les onglets, avec sa barre', async () => {
    myProfile().siret = undefined;
    renderRoute('/pro/ma-page', PRO);
    const tip = await screen.findByRole('complementary', { name: 'Visible seulement par toi' });
    expect(within(tip).getByRole('progressbar', { name: 'Fiche complète' })).toBeInTheDocument();
    expect(within(tip).getByRole('link', { name: /Compléter ma fiche/ })).toHaveAttribute(
      'href',
      '/pro/profil',
    );
    // Sous la barre d'onglets, avant le contenu.
    const tabs = screen.getByTestId('profile-tabs-bar');
    expect(tabs.compareDocumentPosition(tip) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
