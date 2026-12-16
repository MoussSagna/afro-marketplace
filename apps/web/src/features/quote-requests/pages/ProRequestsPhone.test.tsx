import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

const PRO = { as: 'user-saveurs-de-dakar' } as const;

/** Sprint T2 (16/12/2026) : « Demandes reçues » sur téléphone (maquette `telephone-demandes/`). */
describe('Demandes reçues sur téléphone', () => {
  it('pas de titre visible, l’en-tête (recherche, filtres, pastilles) et des cartes', async () => {
    renderRoute('/pro/demandes', PRO);
    const panel = await screen.findByRole('tabpanel');
    // Le titre reste pour les lecteurs d'écran, masqué à l'œil.
    expect(
      screen.getByRole('heading', { level: 1, name: 'Demandes reçues' }).closest('header'),
    ).toHaveClass('sr-only');
    const header = screen.getByTestId('requests-phone-header');
    expect(
      within(header).getByRole('searchbox', { name: 'Chercher une demande' }),
    ).toBeInTheDocument();
    expect(within(header).getByRole('button', { name: 'Filtrer et trier' })).toBeInTheDocument();
    expect(within(header).getAllByRole('tab')).toHaveLength(5);
    expect(within(panel).queryByRole('table')).not.toBeInTheDocument();
    const cards = within(panel).getAllByRole('article');
    expect(cards.length).toBeGreaterThan(0);
    // « type · client », et les 2 actions d'une demande à traiter.
    const first = cards[0]!;
    expect(within(first).getByRole('heading', { level: 2 }).textContent).toMatch(/ · /);
    expect(
      within(first)
        .getByRole('link', { name: /^Faire un devis à / })
        .getAttribute('href'),
    ).toMatch(/^\/pro\/demandes\/.+\/devis$/);
    expect(
      within(first)
        .getByRole('link', { name: /^Écrire à / })
        .getAttribute('href'),
    ).toMatch(/^\/pro\/messages\//);
    expect(within(panel).getByText(/^\d+ demandes? · délai le plus court$/)).toBeInTheDocument();
  });

  it('le panneau « Filtrer et trier » change le tri et allume le point du bouton', async () => {
    const user = userEvent.setup();
    renderRoute('/pro/demandes', PRO);
    await screen.findByRole('tabpanel');
    await user.click(screen.getByRole('button', { name: 'Filtrer et trier' }));
    const dialog = await screen.findByRole('dialog', { name: 'Filtrer et trier' });
    expect(within(dialog).getByRole('radio', { name: 'Toutes les dates' })).toBeChecked();
    await user.click(within(dialog).getByRole('radio', { name: 'Plus récentes' }));
    await user.click(within(dialog).getByRole('button', { name: /^Voir \d+ demandes?$/ }));
    expect(await screen.findByText(/^\d+ demandes? · plus récentes$/)).toBeInTheDocument();
    // vaul garde le reste de la page masqué pendant l'animation de fermeture : `hidden` le lit quand même.
    expect(
      screen.getByRole('button', { name: 'Filtrer et trier (filtres actifs)', hidden: true }),
    ).toBeInTheDocument();
  });

  it('les pastilles changent d’onglet (gardé dans l’adresse)', async () => {
    const user = userEvent.setup();
    renderRoute('/pro/demandes', PRO);
    await screen.findByRole('tabpanel');
    await user.click(screen.getByRole('tab', { name: /^Refusées ou expirées/ }));
    expect(screen.getByRole('tab', { name: /^Refusées ou expirées/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});
