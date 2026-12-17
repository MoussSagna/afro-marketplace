import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

const PRO = 'user-saveurs-de-dakar';

/** Ouvre la première demande d'un onglet de « Demandes reçues ». */
async function openFirst(onglet: string) {
  const result = renderRoute(`/pro/demandes?onglet=${onglet}`, { as: PRO });
  const panel = await screen.findByRole('tabpanel');
  const firstRow = within(panel).getAllByRole('row')[1]!;
  await userEvent.click(within(firstRow).getAllByRole('link')[0]!);
  await screen.findByRole('heading', { level: 1 });
  return result;
}

describe('Détail d’une demande (prestataire, ordinateur)', () => {
  it('montre une demande à traiter : en-tête, 6 cases, message, actions, client et suivi', async () => {
    const { router } = await openFirst('a-traiter');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/^\S+ (de |d’)\S+$/);
    const crumbs = screen.getByRole('navigation', { name: 'Fil d’Ariane' });
    expect(within(crumbs).getByRole('link', { name: 'Demandes reçues' })).toHaveAttribute(
      'href',
      '/pro/demandes',
    );

    for (const label of ['Date', 'Lieu', 'Invités', 'Budget', 'Organisé', 'Ce jour-là']) {
      expect(screen.getByText(label, { selector: 'dt' })).toBeInTheDocument();
    }
    // « Ce jour-là » est lu dans l'agenda.
    const day = screen.getByText('Ce jour-là', { selector: 'dt' }).nextElementSibling!;
    expect(
      await within(day as HTMLElement).findByText(
        /Tu es libre|Déjà \d réservations?|Tu es complet|Jour bloqué/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Son message' })).toBeInTheDocument();

    const actions = screen.getByRole('region', { name: 'Que faire ?' });
    expect(within(actions).getByText(/pour répondre$/)).toBeInTheDocument();
    expect(within(actions).getByRole('button', { name: 'Refuser la demande' })).toBeInTheDocument();
    expect(within(actions).getByRole('link', { name: 'Poser une question' })).toBeInTheDocument();

    expect(await screen.findByText(/demandes? avec toi/)).toBeInTheDocument();
    const steps = screen.getByRole('region', { name: 'Suivi' });
    expect(
      within(steps)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual([
      expect.stringMatching(/Demande reçue$/),
      'Devis à envoyer (en cours)',
      'Réponse du client',
      'Réservation confirmée',
    ]);

    await userEvent.click(within(actions).getByRole('link', { name: 'Envoyer un devis' }));
    expect(router.state.location.pathname).toMatch(/^\/pro\/demandes\/qr-[\w-]+\/devis$/);
  });

  it('montre un devis envoyé : nouvelle version, conversation, devis et suivi', async () => {
    await openFirst('devis-envoyes');

    const actions = screen.getByRole('region', { name: 'Que faire ?' });
    expect(
      within(actions).getByRole('link', { name: 'Nouvelle version du devis' }),
    ).toBeInTheDocument();
    expect(
      within(actions).getByRole('link', { name: 'Ouvrir la conversation' }),
    ).toBeInTheDocument();
    expect(
      within(actions).queryByRole('button', { name: 'Refuser la demande' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Tes devis' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: /^Devis n° \d+$/ })).toBeInTheDocument();

    const steps = screen.getByRole('region', { name: 'Suivi' });
    expect(
      within(steps)
        .getByText(/Réponse du client/)
        .closest('li'),
    ).toHaveAttribute('aria-current', 'step');
  });
});
