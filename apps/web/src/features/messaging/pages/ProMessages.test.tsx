import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/** Espace pro sur ordinateur, sprint 7 (16/12/2026) : la messagerie refaite (maquette `messages/`). */
const PRO = { as: 'user-saveurs-de-dakar' } as const;
const providerId = () => mockDb.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!.id;
const column = () => screen.getByTestId('desktop-conversations');
const rows = () =>
  within(within(column()).getByRole('list', { name: 'Conversations' })).getAllByRole('listitem');

describe('Messagerie de l’espace pro sur ordinateur', () => {
  it('titre, recherche, pastilles « Demandes » et « ⋯ », étiquette d’état de la demande', async () => {
    renderRoute('/pro/messages', PRO);
    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toBeVisible();
    expect(screen.getByText('Échange avec tes clients et suis tes demandes.')).toBeVisible();
    await screen.findByRole('list', { name: 'Conversations' });
    const all = rows().length;
    expect(all).toBeGreaterThan(1);

    // L'état de la demande et le type d'événement sur chaque ligne liée à une demande ouverte.
    expect(await within(column()).findAllByText(/^À traiter · /)).not.toHaveLength(0);

    // « Demandes » : seulement les demandes à traiter.
    const pending = mockDb.data.quoteRequests.filter(
      (r) => r.providerId === providerId() && r.status === 'pending',
    ).length;
    await userEvent.click(within(column()).getByRole('tab', { name: /^Demandes/ }));
    await waitFor(() => expect(rows()).toHaveLength(pending));

    // « ⋯ » : les autres filtres.
    await userEvent.click(within(column()).getByRole('button', { name: 'Autres filtres' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Réservations' }));
    expect(
      await within(column()).findByRole('button', { name: 'Filtre : Réservations' }),
    ).toBeVisible();
    for (const row of rows()) expect(row).toHaveTextContent(/Réservé/);

    // La recherche par nom.
    await userEvent.click(within(column()).getByRole('tab', { name: 'Toutes' }));
    await userEvent.type(
      within(column()).getByRole('searchbox', { name: 'Rechercher une conversation' }),
      'ibrahim',
    );
    await waitFor(() => expect(rows().length).toBeLessThan(all));
    for (const row of rows()) expect(row).toHaveTextContent('Ibrahim');
  });

  it('le fil : l’événement en en-tête, « Voir la demande », la carte « Faire un devis »', async () => {
    const request = mockDb.data.quoteRequests.find(
      (r) => r.providerId === providerId() && r.status === 'pending',
    )!;
    const conversation = mockDb.data.conversations.find((c) => c.quoteRequestId === request.id)!;
    renderRoute(`/pro/messages/${conversation.id}`, PRO);
    const thread = await screen.findByRole('region', { name: /^Conversation avec / });
    expect(await within(thread).findByText(`${request.guestCount} invités`)).toBeVisible();
    expect(within(thread).getByText(request.eventCity)).toBeVisible();
    expect(within(thread).getByRole('link', { name: 'Voir la demande' })).toHaveAttribute(
      'href',
      `/pro/demandes/${request.id}`,
    );
    const card = await within(thread).findByRole('link', { name: /Demande de devis reçue/ });
    expect(card).toHaveAttribute('href', `/pro/demandes/${request.id}/devis`);
    expect(card).toHaveTextContent('Faire un devis');
    expect(within(thread).getAllByText(/^(Aujourd’hui|Hier|\S+\. \d+ \S+)/).length).toBeGreaterThan(
      0,
    );
  });

  it('le menu « ⋮ » du fil archive la conversation et revient à la liste', async () => {
    const mine = new Set(
      mockDb.data.quoteRequests.filter((r) => r.providerId === providerId()).map((r) => r.id),
    );
    const conversation = mockDb.data.conversations.find((c) => mine.has(c.quoteRequestId))!;
    const { router } = renderRoute(`/pro/messages/${conversation.id}`, PRO);
    const thread = await screen.findByRole('region', { name: /^Conversation avec / });
    await userEvent.click(
      await within(thread).findByRole('button', { name: 'Options de la conversation' }),
    );
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Archiver' }));
    expect(await screen.findByText('Discussion archivée')).toBeVisible();
    await waitFor(() => expect(router.state.location.pathname).toBe('/pro/messages'));
    expect(
      mockDb.data.conversationStates.some(
        (s) => s.conversationId === conversation.id && s.archivedAt,
      ),
    ).toBe(true);
  });
});
