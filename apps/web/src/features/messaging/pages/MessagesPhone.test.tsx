import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

simulatePhoneViewport();

const CLIENT = 'user-aissatou';
const conversationsOf = (userId: string) =>
  mockDb.data.conversations.filter((c) => c.clientId === userId);
const statusOf = (requestId: string) =>
  mockDb.data.quoteRequests.find((r) => r.id === requestId)!.status;

const rows = () =>
  within(screen.getByRole('list', { name: 'Conversations' })).getAllByRole('listitem');
const listLoaded = () => screen.findByRole('list', { name: 'Conversations' });

describe('Messagerie sur téléphone : la liste', () => {
  it('titre, pastilles de filtre et une ligne par conversation', async () => {
    renderRoute('/espace/messages', { as: CLIENT });
    expect(await screen.findByRole('heading', { level: 1, name: 'Messages' })).toBeVisible();
    const tabs = await screen.findByRole('tablist', { name: 'Filtrer les conversations' });
    await waitFor(() =>
      expect(
        within(tabs)
          .getAllByRole('tab')
          .map((t) => t.textContent),
      ).toEqual([
        'Toutes',
        expect.stringMatching(/^Non lus/),
        'Devis',
        'Réservations',
        'Archivées',
      ]),
    );
    expect(within(tabs).getByRole('tab', { name: 'Toutes' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await listLoaded();
    expect(rows()).toHaveLength(conversationsOf(CLIENT).length);
    // Pas de bouton « nouveau message » ; le bouton « Options » (⋮) ouvre son menu (voir MessagesSelection.test).
    expect(screen.queryByRole('button', { name: /Nouveau message/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Options' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
  });

  it('filtre Non lus, Devis, Réservations ; le filtre vit dans l’adresse', async () => {
    const { router } = renderRoute('/espace/messages', { as: CLIENT });
    const tabs = await screen.findByRole('tablist', { name: 'Filtrer les conversations' });
    const mine = conversationsOf(CLIENT);
    await listLoaded();

    await userEvent.click(within(tabs).getByRole('tab', { name: /^Non lus/ }));
    expect(router.state.location.search).toBe('?filtre=non-lus');
    const unread = mine.filter((c) => c.unreadCountClient > 0).length;
    expect(unread).toBeGreaterThan(0);
    expect(rows()).toHaveLength(unread);
    expect(within(tabs).getByRole('tab', { name: /^Non lus/ })).toHaveTextContent(String(unread));

    await userEvent.click(await within(tabs).findByRole('tab', { name: 'Réservations' }));
    expect(router.state.location.search).toBe('?filtre=reservations');
    const booked = mine.filter((c) => statusOf(c.quoteRequestId) === 'accepted').length;
    if (booked > 0) expect(rows()).toHaveLength(booked);
    else expect(screen.getByText('Aucune conversation ici.')).toBeInTheDocument();

    await userEvent.click(within(tabs).getByRole('tab', { name: 'Toutes' }));
    expect(router.state.location.search).toBe('');
  });

  it('la loupe ouvre « Rechercher un prestataire », qui filtre par nom', async () => {
    renderRoute('/espace/messages', { as: CLIENT });
    await userEvent.click(
      await screen.findByRole('button', { name: 'Rechercher une conversation' }),
    );
    const search = screen.getByRole('searchbox', { name: 'Rechercher un prestataire' });
    await userEvent.type(search, 'dakar');
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent('Saveurs de Dakar');
    await userEvent.type(search, 'zzz');
    expect(screen.getByText('Aucun prestataire ne correspond.')).toBeInTheDocument();
  });
});

describe('Messagerie sur téléphone : le fil', () => {
  it(
    'en-tête (retour, fiche du prestataire), carte de la demande, jours, envoi',
    { timeout: 15_000 },
    async () => {
      const { router } = renderRoute('/espace/messages', { as: CLIENT });
      await userEvent.click(
        within(await screen.findByRole('list', { name: 'Conversations' })).getByRole('link', {
          name: /Saveurs de Dakar/,
        }),
      );
      const thread = await screen.findByRole('region', {
        name: 'Conversation avec Saveurs de Dakar',
      });
      expect(
        await within(thread).findByRole('link', { name: 'Voir la fiche du prestataire' }),
      ).toHaveAttribute('href', '/prestataires/saveurs-de-dakar');
      // La carte de la demande liée : type d'événement, date, invités, statut, puis « Voir ».
      // (Recherche par adresse : `getByRole` est très lent sur un fil aussi long dans jsdom.)
      await waitFor(() =>
        expect(thread.querySelector('a[href^="/espace/demandes/"]')).toHaveTextContent(
          /invités · En attente de réponseVoir la demande$/,
        ),
      );
      await waitFor(() =>
        expect(thread.querySelectorAll('[data-day-separator]').length).toBeGreaterThan(0),
      );

      await userEvent.type(
        within(thread).getByRole('textbox', { name: 'Ton message' }),
        'Merci beaucoup !{Enter}',
      );
      expect(await within(thread).findByText('Merci beaucoup !')).toBeInTheDocument();

      await userEvent.click(within(thread).getByRole('link', { name: 'Retour aux conversations' }));
      expect(router.state.location.pathname).toBe('/espace/messages');
    },
  );
});
