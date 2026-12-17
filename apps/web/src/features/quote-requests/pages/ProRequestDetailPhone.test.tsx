import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

const PRO = { as: 'user-saveurs-de-dakar' } as const;

/** Ouvre la première demande « À traiter » depuis la liste du téléphone. */
async function openFirstPending() {
  const result = renderRoute('/pro/demandes', PRO);
  const panel = await screen.findByRole('tabpanel');
  const card = within(panel).getAllByRole('article')[0]!;
  await userEvent.click(within(card).getByRole('heading', { level: 2 }).querySelector('a')!);
  await screen.findByRole('heading', { level: 1 });
  return result;
}

/** Sprint T3 (17/12/2026) : le détail d'une demande sur téléphone (maquette `telephone-detail/`). */
describe('Détail d’une demande sur téléphone', () => {
  it('en-tête de page, pas de fil d’Ariane, barre d’action en bas à la place du bloc « Que faire ? »', async () => {
    await openFirstPending();
    expect(screen.getByTestId('mobile-page-header')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retour aux demandes' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Fil d’Ariane' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Que faire ?' })).toBeNull();
    const bar = screen.getByTestId('request-action-bar');
    expect(within(bar).getByRole('link', { name: 'Envoyer un devis' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/pro\/demandes\/.+\/devis$/),
    );
    expect(within(bar).getByRole('link', { name: 'Poser une question' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/pro\/messages\//),
    );
    expect(
      screen.getByText(/^(Plus que \d+ jours|Dernier jour) pour répondre$/),
    ).toBeInTheDocument();
  });

  it('le menu « ⋯ » ouvre le refus de la demande', async () => {
    const user = userEvent.setup();
    await openFirstPending();
    await user.click(screen.getByRole('button', { name: 'Plus d’actions' }));
    const menu = await screen.findByRole('dialog', { name: 'Plus d’actions' });
    expect(within(menu).getByRole('link', { name: 'Poser une question' })).toBeInTheDocument();
    await user.click(within(menu).getByRole('button', { name: 'Refuser la demande' }));
    expect(await screen.findByRole('dialog', { name: 'Décliner la demande' })).toBeInTheDocument();
  });
});
