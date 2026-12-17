import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

/** Sprint T6 (17/12/2026) : la messagerie du prestataire sur téléphone (maquette `telephone-messages/`). */
const PRO = { as: 'user-saveurs-de-dakar' } as const;
const providerId = () => mockDb.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!.id;

describe('Messagerie de l’espace pro sur téléphone', () => {
  it('liste pleine page : pastilles « Demandes » et « ⋯ », étiquettes d’état', async () => {
    renderRoute('/pro/messages', PRO);
    const list = await screen.findByTestId('pro-phone-messages');
    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toHaveClass('sr-only');
    expect(
      within(list).getByRole('searchbox', { name: 'Rechercher une conversation' }),
    ).toBeVisible();
    expect(await within(list).findAllByText(/^À traiter · /)).not.toHaveLength(0);
    const pending = mockDb.data.quoteRequests.filter(
      (r) => r.providerId === providerId() && r.status === 'pending',
    ).length;
    await userEvent.click(within(list).getByRole('tab', { name: /^Demandes/ }));
    await waitFor(() =>
      expect(
        within(within(list).getByRole('list', { name: 'Conversations' })).getAllByRole('listitem'),
      ).toHaveLength(pending),
    );
    expect(within(list).getByRole('button', { name: 'Autres filtres' })).toBeInTheDocument();
  });

  it('conversation d’une demande à traiter : en-tête avec l’événement, bandeau « Faire un devis », menu ⋮', async () => {
    const request = mockDb.data.quoteRequests.find(
      (r) => r.providerId === providerId() && r.status === 'pending',
    )!;
    const conversation = mockDb.data.conversations.find((c) => c.quoteRequestId === request.id)!;
    const { router } = renderRoute(`/pro/messages/${conversation.id}`, PRO);

    const header = await screen.findByTestId('pro-phone-thread-header');
    expect(await within(header).findByText(/ invités$/)).toBeInTheDocument();
    const strip = await screen.findByTestId('pro-phone-status-strip');
    expect(within(strip).getByText('Demande à traiter')).toBeInTheDocument();
    expect(within(strip).getByRole('link', { name: 'Faire un devis' })).toHaveAttribute(
      'href',
      `/pro/demandes/${request.id}/devis`,
    );

    await userEvent.click(
      within(header).getByRole('button', { name: 'Options de la conversation' }),
    );
    const menu = await screen.findByRole('dialog', { name: 'Options de la conversation' });
    expect(within(menu).getByRole('link', { name: 'Voir la demande' })).toHaveAttribute(
      'href',
      `/pro/demandes/${request.id}`,
    );
    await userEvent.click(within(menu).getByRole('button', { name: 'Archiver' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/pro/messages'));
  });
});
