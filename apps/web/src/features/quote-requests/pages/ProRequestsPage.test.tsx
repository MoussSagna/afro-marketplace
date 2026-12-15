import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

const PRO = 'user-saveurs-de-dakar';

describe('Demandes reçues : la liste du prestataire (ordinateur)', () => {
  it('ouvre l’onglet « À traiter » avec ses compteurs, le tableau et « Faire un devis »', async () => {
    const { router } = renderRoute('/pro/demandes', { as: PRO });

    const toHandle = await screen.findByRole('tab', { name: /À traiter/ });
    expect(toHandle).toHaveAttribute('aria-selected', 'true');
    for (const name of [/Devis envoyés/, /Acceptées/, /Terminées/, /Refusées ou expirées/]) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument();
    }

    const panel = screen.getByRole('tabpanel');
    const headers = within(panel)
      .getAllByRole('columnheader')
      .map((h) => h.textContent);
    expect(headers).toEqual([
      'Client et événement',
      'Date',
      'Lieu',
      'Budget',
      'Reçue',
      'Statut',
      'Action',
    ]);

    const rows = within(panel).getAllByRole('row').slice(1);
    expect(rows.length).toBeGreaterThan(0);
    // Le compteur de l'onglet = le nombre de lignes.
    expect(toHandle).toHaveTextContent(String(rows.length));

    await userEvent.click(within(rows[0]!).getByRole('link', { name: /^Faire un devis à/ }));
    expect(router.state.location.pathname).toMatch(/^\/pro\/demandes\/qr-[\w-]+\/devis$/);
  });

  it('garde l’onglet dans l’adresse ; une valeur inconnue revient à « À traiter »', async () => {
    const { router } = renderRoute('/pro/demandes?onglet=inconnu', { as: PRO });
    expect(await screen.findByRole('tab', { name: /À traiter/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.click(screen.getByRole('tab', { name: /Devis envoyés/ }));
    expect(router.state.location.search).toBe('?onglet=devis-envoyes');
    expect(screen.queryByRole('link', { name: /^Faire un devis à/ })).not.toBeInTheDocument();
  });

  it('cherche une demande et efface la recherche', async () => {
    renderRoute('/pro/demandes', { as: PRO });
    const panel = await screen.findByRole('tabpanel');
    const before = within(panel).getAllByRole('row').length;

    await userEvent.type(screen.getByRole('searchbox', { name: 'Chercher une demande' }), 'zzz');
    expect(
      await screen.findByText('Aucune demande ne correspond à ta recherche.'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Effacer la recherche' }));
    expect(within(screen.getByRole('tabpanel')).getAllByRole('row')).toHaveLength(before);
  });

  it('propose les filtres de date et de tri, et l’astuce mène aux demandes refusées ou expirées', async () => {
    const { router } = renderRoute('/pro/demandes', { as: PRO });
    expect(await screen.findByRole('combobox', { name: 'Trier' })).toHaveValue('deadline');
    expect(screen.getByRole('combobox', { name: 'Date de l’événement' })).toHaveValue('all');

    const tip = screen.getByRole('complementary', { name: 'Astuce' });
    expect(within(tip).getByText('Astuce : réponds vite')).toBeInTheDocument();
    await userEvent.click(
      within(tip).getByRole('button', { name: /Voir les demandes refusées ou expirées/ }),
    );
    expect(router.state.location.search).toBe('?onglet=refusees');
    expect(screen.getByRole('tab', { name: /Refusées ou expirées/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // Le tri par défaut d'un onglet fermé : les plus récentes d'abord.
    expect(screen.getByRole('combobox', { name: 'Trier' })).toHaveValue('recent');
  });
});
