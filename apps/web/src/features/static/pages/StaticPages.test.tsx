import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

describe('Pages de contenu (P7)', () => {
  it.each([
    ['/comment-ca-marche', 'Comment ça marche'],
    ['/faq', 'Questions fréquentes'],
    ['/cgu', 'Conditions générales d’utilisation'],
    ['/mentions-legales', 'Mentions légales'],
    ['/confidentialite', 'Politique de confidentialité'],
  ])('%s affiche son titre et le titre de l’onglet', async (path, title) => {
    renderRoute(path);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(`${title} · Wenzee`));
  });

  it.each(['/cgu', '/mentions-legales', '/confidentialite'])(
    '%s signale les informations de l’éditeur encore à compléter',
    async (path) => {
      renderRoute(path);
      expect(await screen.findByRole('note')).toHaveTextContent(/à compléter/);
      expect(screen.getAllByText(/\[à compléter : /).length).toBeGreaterThan(0);
    },
  );

  it('les CGU ont un sommaire qui mène à chaque article', async () => {
    renderRoute('/cgu');
    const summary = await screen.findByRole('navigation', { name: 'Sommaire' });
    const links = within(summary).getAllByRole('link');
    expect(links).toHaveLength(19);
    for (const link of links) {
      const id = link.getAttribute('href')!.slice(1);
      expect(document.getElementById(id)).toHaveAccessibleName(link.textContent!);
    }
  });

  it('les CGU expliquent le classement et le rôle d’intermédiaire', async () => {
    renderRoute('/cgu');
    expect(
      await screen.findByRole('region', { name: '12. Classement des prestataires' }),
    ).toHaveTextContent(/note moyenne, pondérée par le nombre d’avis/);
    expect(screen.getByRole('region', { name: '3. Le rôle de Wenzee' })).toHaveTextContent(
      /pas partie aux contrats/,
    );
  });

  it('la politique de confidentialité nomme les sous-traitants et les bases légales', async () => {
    renderRoute('/confidentialite');
    const processors = await screen.findByRole('region', {
      name: '5. Nos prestataires techniques',
    });
    for (const name of ['Supabase', 'Vercel', 'Brevo', 'Google']) {
      expect(processors).toHaveTextContent(name);
    }
    expect(screen.getByRole('table')).toHaveTextContent(/Exécution du contrat/);
    expect(screen.getByRole('link', { name: 'Mon compte' })).toHaveAttribute(
      'href',
      '/espace/compte',
    );
  });

  it('les mentions légales donnent les hébergeurs', async () => {
    renderRoute('/mentions-legales');
    const hosting = await screen.findByRole('heading', { name: 'Hébergement' });
    const section = hosting.closest('section')!;
    expect(section).toHaveTextContent(/Vercel Inc\./);
    expect(section).toHaveTextContent(/Supabase Pte\. Ltd\./);
    expect(section).toHaveTextContent(/Brevo SAS/);
  });

  it('la FAQ s’ouvre question par question', async () => {
    renderRoute('/faq');
    const question = await screen.findByText('Est-ce que c’est payant ?');
    const details = question.closest('details')!;
    expect(details.open).toBe(false);
    await userEvent.click(question);
    expect(details.open).toBe(true);
  });

  it('le pied de page mène aux pages légales', async () => {
    renderRoute('/');
    const footer = await screen.findByRole('contentinfo');
    for (const [name, href] of [
      ['FAQ', '/faq'],
      ['Conditions d’utilisation', '/cgu'],
      ['Mentions légales', '/mentions-legales'],
      ['Politique de confidentialité', '/confidentialite'],
    ]) {
      expect(within(footer).getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });
});
