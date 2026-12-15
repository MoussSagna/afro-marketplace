import { mockDb } from '@afro/common/mocks';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/** Sprint 1 de l'espace pro (15/12/2026) : le menu latéral brun et le nouveau tableau de bord. */
const PRO = { as: 'user-saveurs-de-dakar' } as const;
const myProfile = () => mockDb.data.providers.find((p) => p.userId === 'user-saveurs-de-dakar')!;

describe('Espace pro, sprint 1 : menu latéral', () => {
  it('logo, badge, pages, « Ma page publique » et la mise en avant « Bientôt »', async () => {
    renderRoute('/pro', PRO);
    const side = await screen.findByRole('navigation', { name: 'Espace prestataire' });
    await within(side).findByRole('link', { name: 'Ma page publique' });
    expect(within(side).getByRole('link', { name: 'Tableau de bord' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      within(side)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual([
      '/pro',
      '/pro/demandes',
      '/pro/reservations',
      '/pro/messages',
      '/pro/agenda',
      '/pro/avis',
      '/pro/profil',
      `/prestataires/${myProfile().slug}`,
      '/pro/compte',
    ]);
    // La pastille des demandes à traiter, lue « N à traiter ».
    const requests = within(side).getByRole('link', { name: /^Demandes reçues/ });
    expect(await within(requests).findByText('à traiter')).toBeInTheDocument();
    expect(screen.getByTestId('pro-promo')).toHaveTextContent('Bientôt disponible');
  });

  it('profil pas encore publié : pas de lien « Ma page publique »', async () => {
    myProfile().status = 'pending_review';
    renderRoute('/pro', PRO);
    const side = await screen.findByRole('navigation', { name: 'Espace prestataire' });
    await within(side).findByRole('link', { name: 'Mon profil' });
    expect(within(side).queryByRole('link', { name: /Ma page publique/ })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Voir ma page' })).toBeNull();
  });
});

describe('Espace pro, sprint 1 : tableau de bord', () => {
  it('salutation, « Voir ma page », 4 chiffres et les 3 panneaux', async () => {
    renderRoute('/pro', PRO);
    expect(await screen.findByText(/^Bonjour Mamadou/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Voir ma page' })).toHaveAttribute(
      'href',
      `/prestataires/${myProfile().slug}`,
    );
    expect(await screen.findByText('demandes à traiter')).toBeInTheDocument();
    expect(screen.getByText('réservations à venir')).toBeInTheDocument();
    expect(screen.getByText(/note moyenne \(\d+ avis\)/)).toBeInTheDocument();
    expect(screen.getByText('devis acceptés ce mois')).toBeInTheDocument();

    const recent = screen.getByRole('region', { name: 'Demandes récentes' });
    const rows = within(recent).getAllByRole('article');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThanOrEqual(4);
    expect(within(rows[0]!).getByRole('link').getAttribute('href')).toMatch(/^\/pro\/demandes\//);

    const next = screen.getByRole('region', { name: 'Prochaines dates' });
    expect(within(next).getAllByRole('listitem')).toHaveLength(7);
    const perf = screen.getByRole('region', { name: 'Tes performances' });
    expect(await within(perf).findByRole('img', { name: /^Taux de réponse/ })).toBeInTheDocument();
  });

  it('fiche incomplète : « Complète ta fiche » avec ce qu’il reste à faire', async () => {
    const profile = myProfile();
    profile.siret = undefined;
    profile.culturalOriginIds = [];
    renderRoute('/pro', PRO);
    const card = await screen.findByTestId('complete-profile');
    expect(card).toHaveAttribute('href', '/pro/profil');
    expect(card).toHaveTextContent(/Complète ta fiche : \d+ %/);
    expect(within(card).getByText('Tes cultures')).toBeInTheDocument();
    expect(within(card).getByText('SIRET (badge pro)')).toBeInTheDocument();
  });
});
