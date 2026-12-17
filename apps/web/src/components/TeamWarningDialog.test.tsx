import { mockDb } from '@afro/common/mocks';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/** Un avertissement de l'équipe, pas encore lu, pour Aïssatou. */
function warn(message: string, createdAt = new Date().toISOString()) {
  mockDb.data.userWarnings.push({
    id: `warn-${mockDb.data.userWarnings.length + 1}`,
    userId: 'user-aissatou',
    message,
    createdAt,
  });
}

describe('Avertissement de l’équipe (A3 bis)', () => {
  it('s’affiche à la prochaine visite, sur n’importe quelle page, jusqu’à « J’ai compris »', async () => {
    warn('Merci de ne parler que de la prestation reçue.');
    renderRoute('/espace/demandes', { as: 'user-aissatou' });
    const dialog = await screen.findByRole('dialog', { name: 'Un message de l’équipe Wenzee' });
    expect(dialog).toHaveTextContent('Merci de ne parler que de la prestation reçue.');
    // Pas de croix : seule la réponse ferme la fenêtre.
    expect(screen.queryByRole('button', { name: /fermer|close/i })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(dialog).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'J’ai compris' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(mockDb.data.userWarnings[0]!.acknowledgedAt).toBeDefined();
  });

  it('plusieurs avertissements : l’un après l’autre, le plus ancien d’abord', async () => {
    warn('Deuxième message de l’équipe.', '2026-12-16T10:00:00.000Z');
    warn('Premier message de l’équipe.', '2026-12-15T10:00:00.000Z');
    renderRoute('/', { as: 'user-aissatou' });
    expect(await screen.findByText('Premier message de l’équipe.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'J’ai compris' }));
    expect(await screen.findByText('Deuxième message de l’équipe.')).toBeVisible();
  });

  it('rien pour les autres comptes', async () => {
    warn('Pour Aïssatou seulement.');
    renderRoute('/', { as: 'user-claire' });
    await screen.findAllByRole('link');
    expect(screen.queryByText('Pour Aïssatou seulement.')).not.toBeInTheDocument();
  });
});
