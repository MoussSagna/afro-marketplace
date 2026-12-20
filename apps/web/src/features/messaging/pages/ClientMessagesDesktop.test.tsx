import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/** Espace client sur ordinateur (20/12/2026, demande de Mouss) : la même messagerie que l'espace pro. */
const CLIENT = 'user-aissatou';
const column = () => screen.getByTestId('desktop-conversations');
const rows = () =>
  within(within(column()).getByRole('list', { name: 'Conversations' })).getAllByRole('listitem');
const requestsOf = (status: string) =>
  mockDb.data.quoteRequests.filter((r) => r.clientId === CLIENT && r.status === status);

describe('Messagerie de l’espace client sur ordinateur, comme celle du prestataire', () => {
  it('titre, phrase, recherche, pastilles Toutes / Non lus / Devis et « ⋯ », étiquettes', async () => {
    renderRoute('/espace/messages', { as: CLIENT });
    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toBeVisible();
    expect(screen.getByText('Échange avec les prestataires et suis tes demandes.')).toBeVisible();
    await screen.findByRole('list', { name: 'Conversations' });
    const all = rows().length;

    // Les étiquettes du côté client, avec le type d'événement.
    expect(await within(column()).findAllByText(/^Demande envoyée · /)).not.toHaveLength(0);
    // Pas de « Demandes » (à traiter) : c'est un filtre de prestataire.
    expect(within(column()).queryByRole('tab', { name: /^Demandes/ })).toBeNull();

    // « Devis » : les devis reçus.
    await userEvent.click(within(column()).getByRole('tab', { name: /^Devis/ }));
    await waitFor(() => expect(rows()).toHaveLength(requestsOf('quoted').length));
    for (const row of rows()) expect(row).toHaveTextContent(/Devis reçu/);

    // « ⋯ » : Réservations et Archivées.
    await userEvent.click(within(column()).getByRole('button', { name: 'Autres filtres' }));
    expect(await screen.findByRole('menuitem', { name: 'Réservations' })).toBeVisible();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Réservations' }));
    for (const row of rows()) expect(row).toHaveTextContent(/Réservé/);

    // La recherche par nom de prestataire.
    await userEvent.click(within(column()).getByRole('tab', { name: 'Toutes' }));
    await userEvent.type(
      within(column()).getByRole('searchbox', { name: 'Rechercher une conversation' }),
      'dakar',
    );
    await waitFor(() => expect(rows().length).toBeLessThan(all));
    for (const row of rows()) expect(row).toHaveTextContent('Saveurs de Dakar');
  });

  it('le fil : l’événement en en-tête, « Voir la demande », la carte « Devis reçu »', async () => {
    const request = requestsOf('quoted')[0]!;
    const conversation = mockDb.data.conversations.find((c) => c.quoteRequestId === request.id)!;
    renderRoute(`/espace/messages/${conversation.id}`, { as: CLIENT });
    const thread = await screen.findByRole('region', { name: /^Conversation avec / });
    expect(await within(thread).findByText(request.eventCity)).toBeVisible();
    expect(within(thread).getByRole('link', { name: 'Voir la demande' })).toHaveAttribute(
      'href',
      `/espace/demandes/${request.id}`,
    );
    const card = await within(thread).findByRole('link', { name: /Devis reçu/ });
    expect(card).toHaveAttribute('href', `/espace/demandes/${request.id}`);
    expect(card).toHaveTextContent('Voir le devis');
    expect(
      within(thread).getByRole('button', { name: 'Options de la conversation' }),
    ).toBeVisible();
  });

  it('le menu « ⋮ » du fil archive la conversation et revient à la liste', async () => {
    const conversation = mockDb.data.conversations.find((c) => c.clientId === CLIENT)!;
    const { router } = renderRoute(`/espace/messages/${conversation.id}`, { as: CLIENT });
    const thread = await screen.findByRole('region', { name: /^Conversation avec / });
    await userEvent.click(
      await within(thread).findByRole('button', { name: 'Options de la conversation' }),
    );
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Archiver' }));
    expect(await screen.findByText('Discussion archivée')).toBeVisible();
    await waitFor(() => expect(router.state.location.pathname).toBe('/espace/messages'));
  });
});
