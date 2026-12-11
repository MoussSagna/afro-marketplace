import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

describe('Pied de page', () => {
  it('a les 4 rubriques et leurs liens', async () => {
    renderRoute('/faq');

    const footer = await screen.findByRole('contentinfo');
    const discover = within(footer).getByRole('navigation', { name: 'Découvrir' });
    expect(
      within(discover)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/', '/recherche', '/evenements', '/favoris', '/comment-ca-marche']);
    const profiles = within(footer).getByRole('navigation', { name: 'Je suis' });
    expect(within(profiles).getByRole('link', { name: /Prestataire/ })).toHaveAttribute(
      'href',
      '/devenir-prestataire',
    );
    expect(within(profiles).getByRole('link', { name: /Particulier/ })).toHaveAttribute(
      'href',
      '/recherche',
    );
    const support = within(footer).getByRole('navigation', { name: 'Aide & Support' });
    // « Contactez-nous » (page pas encore construite) est retiré pour le moment (02/12/2026).
    expect(within(support).getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '/faq');
    expect(within(support).queryByRole('link', { name: 'Contactez-nous' })).not.toBeInTheDocument();
    expect(within(footer).getByRole('heading', { name: 'Restez informé' })).toBeInTheDocument();
    expect(within(footer).getByText(/Wenzee\. Tous droits réservés\./)).toBeInTheDocument();
  });

  it('V2-1a : dans l’espace pro, aucun lien vers le côté client ni « Je suis »', async () => {
    renderRoute('/pro', { as: 'user-saveurs-de-dakar' });

    await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' });
    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByRole('navigation', { name: 'Informations légales' }),
    ).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'Wenzee, accueil' })).toHaveAttribute(
      'href',
      '/pro',
    );
    const hrefs = within(footer)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    for (const clientPath of ['/recherche', '/favoris', '/evenements', '/devenir-prestataire']) {
      expect(hrefs).not.toContain(clientPath);
    }
    expect(within(footer).queryByRole('heading', { name: 'Je suis' })).not.toBeInTheDocument();
  });

  it('V2-1a : une cliente garde les liens du côté client, sans « Je suis »', async () => {
    renderRoute('/espace/demandes', { as: 'user-aissatou' });

    await screen.findByRole('heading', { level: 1, name: 'Mes demandes' });
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'Favoris' })).toHaveAttribute(
      'href',
      '/favoris',
    );
    expect(within(footer).queryByRole('heading', { name: 'Je suis' })).not.toBeInTheDocument();
  });

  it('les réseaux sociaux sans compte ne sont pas des liens', async () => {
    renderRoute('/faq');

    const socials = within(await screen.findByRole('contentinfo')).getByRole('list', {
      name: 'Réseaux sociaux',
    });
    expect(within(socials).getAllByRole('img')).toHaveLength(5);
    expect(within(socials).queryAllByRole('link')).toHaveLength(0);
  });

  it('lettre d’information : refuse une adresse invalide, puis répond honnêtement', async () => {
    renderRoute('/faq');

    const form = within(await screen.findByRole('contentinfo')).getByRole('form', {
      name: 'Lettre d’information',
    });
    const email = within(form).getByLabelText('Votre adresse e-mail');
    const submit = within(form).getByRole('button', {
      name: 'S’inscrire à la lettre d’information',
    });

    await userEvent.type(email, 'pas-une-adresse');
    await userEvent.click(submit);
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(within(form).getByRole('status')).toHaveTextContent('Saisis une adresse e-mail valide');

    await userEvent.clear(email);
    await userEvent.type(email, 'awa@exemple.fr');
    await userEvent.click(submit);
    expect(email).toHaveAttribute('aria-invalid', 'false');
    expect(within(form).getByRole('status')).toHaveTextContent('pas encore été enregistrée');
  });

  it('/contact reste une page « bientôt disponible » (plus de lien pour le moment)', async () => {
    renderRoute('/contact');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Contactez-nous' }),
    ).toBeInTheDocument();
  });

  describe('mention « données fictives »', () => {
    afterEach(() => vi.unstubAllEnvs());

    it('apparaît avec les mocks', async () => {
      vi.stubEnv('VITE_USE_MOCKS', 'true');
      renderRoute('/faq');
      const footer = await screen.findByRole('contentinfo');
      expect(footer).toHaveTextContent('Version de démonstration : données fictives.');
    });

    it('disparaît sur les vraies données (Supabase)', async () => {
      vi.stubEnv('VITE_USE_MOCKS', 'false');
      renderRoute('/faq');
      const footer = await screen.findByRole('contentinfo');
      expect(footer).not.toHaveTextContent('données fictives');
    });
  });
});
