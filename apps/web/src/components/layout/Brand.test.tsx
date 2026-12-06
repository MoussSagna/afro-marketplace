import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

describe('Marque Wenzee (logo)', () => {
  it("l'en-tête affiche le logo, qui ramène à l'accueil", async () => {
    renderRoute('/faq');
    // Le premier lien « Wenzee, accueil » est celui de la navbar (le pied de page a le sien).
    const [home] = await screen.findAllByRole('link', { name: 'Wenzee, accueil' });
    if (!home) throw new Error('Lien du logo introuvable');
    expect(home).toHaveAttribute('href', '/');
    // Navbar V2 sur fond blanc : le logo d'origine, texte terre (la version claire reste celle de l'admin).
    expect(within(home).getByRole('img', { name: 'Wenzee' })).toHaveAttribute(
      'src',
      '/wenzee-logo.svg',
    );
  });

  it('le pied de page des pages publiques reprend le logo', async () => {
    renderRoute('/faq');
    const footer = await screen.findByRole('contentinfo');
    expect(within(footer).getByRole('img', { name: 'Wenzee' })).toBeInTheDocument();
  });
});
