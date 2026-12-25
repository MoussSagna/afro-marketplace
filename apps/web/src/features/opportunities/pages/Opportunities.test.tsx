import type { Opportunity } from '@afro/common';
import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { pinClockAtNoonUtc } from '@/test/noonClock';
import { renderRoute } from '@/test/renderRoute';
import { sortOpportunities, timeLeftLabel } from '../lib/opportunityDisplay';

/**
 * « Opportunités » du prestataire (« Publier un besoin », PR 3). Démo : Saveurs de Dakar (traiteur, Paris) voit le
 * besoin « Buffet sénégalais » d'Aïssatou, à Saint-Denis, dont le budget n'est pas montré.
 */
const PRO = { as: 'user-saveurs-de-dakar' } as const;
const NEED = 'need-buffet-anniversaire';
const DETAIL = `/pro/opportunites/${NEED}`;
const MESSAGE = 'Bonjour ! Thiéboudienne et pastels pour 60 personnes, service compris.';

// « Nouveau » compte les jours à Paris : entre minuit à Paris et minuit UTC, le besoin de démo a un jour de plus.
pinClockAtNoonUtc();

const provider = () => mockDb.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
const myProposal = () =>
  mockDb.data.eventProposals.find((p) => p.needId === NEED && p.providerId === provider().id);

function addMyProposal(status: 'sent' | 'declined') {
  const at = mockDb.now().toISOString();
  mockDb.update((data) => {
    data.eventProposals.push({
      id: 'prop-saveurs',
      needId: NEED,
      providerId: provider().id,
      message: MESSAGE,
      priceFrom: 120_000,
      status,
      sentAt: at,
      createdAt: at,
      updatedAt: at,
    });
  });
}

describe('Opportunités : la liste', () => {
  it('« Pour moi » : le besoin, sans rien de privé, et pourquoi il est là', async () => {
    renderRoute('/pro/opportunites', PRO);
    const card = await screen.findByRole('article');
    expect(card).toHaveTextContent('Buffet sénégalais pour un anniversaire');
    expect(card).toHaveTextContent('Nouveau');
    expect(card).toHaveTextContent(/Saint-Denis · à \d+ km/);
    expect(card).toHaveTextContent('Budget non affiché');
    expect(card).toHaveTextContent('Sois le premier');
    expect(within(card).getByRole('link', { name: /^Voir le besoin/ })).toHaveAttribute(
      'href',
      DETAIL,
    );
    expect(await screen.findByText(/On te montre les besoins/)).toHaveTextContent(
      'Traiteurs, à moins de 60 km de Paris',
    );
    // Le menu : la page et sa pastille.
    const side = screen.getByRole('navigation', { name: 'Espace prestataire' });
    expect(within(side).getByRole('link', { name: /^Opportunités/ })).toHaveTextContent(
      '1 à découvrir',
    );
  });

  it('profil pas en ligne : il faut d’abord le publier', async () => {
    provider().status = 'pending_review';
    renderRoute('/pro/opportunites', PRO);
    expect(await screen.findByText(/Ton profil doit être en ligne/)).toBeVisible();
    expect(await screen.findByText('Rien pour l’instant')).toBeVisible();
  });

  it('« Mes propositions » : une proposition déclinée est « Pas retenue », et sort de « Pour moi »', async () => {
    addMyProposal('declined');
    renderRoute('/pro/opportunites?onglet=mes-propositions', PRO);
    const card = await screen.findByRole('article');
    expect(card).toHaveTextContent('Pas retenue');
    expect(card).toHaveTextContent(MESSAGE);
    await userEvent.click(screen.getByRole('tab', { name: 'Pour moi' }));
    expect(await screen.findByText('Rien pour l’instant')).toBeVisible();
  });

  it('tableau de bord : une carte mène aux opportunités, seulement s’il y en a', async () => {
    const { unmount } = renderRoute('/pro', PRO);
    expect(await screen.findByRole('link', { name: /Un besoin pour toi/ })).toHaveAttribute(
      'href',
      '/pro/opportunites',
    );
    unmount();
    addMyProposal('sent');
    renderRoute('/pro', PRO);
    await screen.findByRole('heading', { name: 'Demandes récentes' });
    expect(screen.queryByRole('link', { name: /Un besoin pour toi/ })).toBeNull();
  });
});

describe('Opportunités : le détail', () => {
  it('se proposer, puis retirer sa proposition', async () => {
    renderRoute(DETAIL, PRO);
    const form = await screen.findByRole('form', { name: 'Me proposer' });
    expect(screen.getByText('Aïssatou N.')).toBeVisible();
    expect(screen.getByText('Tu es libre ce jour-là.')).toBeVisible();

    await userEvent.type(within(form).getByLabelText(/Ton message/), 'Dispo !');
    await userEvent.click(within(form).getByRole('button', { name: 'Envoyer ma proposition' }));
    expect(await within(form).findByText(/^Présente-toi en quelques mots/)).toBeVisible();
    expect(myProposal()).toBeUndefined();

    await userEvent.clear(within(form).getByLabelText(/Ton message/));
    await userEvent.type(within(form).getByLabelText(/Ton message/), MESSAGE);
    await userEvent.type(within(form).getByLabelText(/Ton prix/), '1200');
    await userEvent.click(within(form).getByRole('button', { name: 'Envoyer ma proposition' }));
    const mine = await screen.findByRole('complementary', { name: 'Ma proposition' });
    expect(mine).toHaveTextContent('Envoyée');
    expect(myProposal()).toMatchObject({ message: MESSAGE, priceFrom: 120_000, status: 'sent' });

    await userEvent.click(within(mine).getByRole('button', { name: 'Retirer ma proposition' }));
    const dialog = await screen.findByRole('dialog', { name: 'Retirer ta proposition ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Retirer' }));
    expect(await screen.findByRole('form', { name: 'Me proposer' })).toBeVisible();
    expect(myProposal()!.status).toBe('withdrawn');
  });

  it('refus du serveur (besoin fermé entre-temps) : son message', async () => {
    renderRoute(DETAIL, PRO);
    const form = await screen.findByRole('form', { name: 'Me proposer' });
    mockDb.data.eventNeeds.find((n) => n.id === NEED)!.status = 'closed';
    await userEvent.type(within(form).getByLabelText(/Ton message/), MESSAGE);
    await userEvent.click(within(form).getByRole('button', { name: 'Envoyer ma proposition' }));
    expect(await within(form).findByRole('alert')).toHaveTextContent(
      'Ce besoin ne reçoit plus de propositions.',
    );
  });

  it('date prise dans l’agenda : pas de formulaire', async () => {
    const need = mockDb.data.eventNeeds.find((n) => n.id === NEED)!;
    const { date } = mockDb.data.events.find((e) => e.id === need.eventId)!;
    const model = mockDb.data.unavailabilities[0]!;
    mockDb.update((data) => {
      data.unavailabilities.push({
        ...model,
        id: 'una-test',
        providerId: provider().id,
        date,
        reason: 'manual',
        bookingId: undefined,
      });
    });
    renderRoute(DETAIL, PRO);
    expect(await screen.findByText('Tu n’es pas libre ce jour-là')).toBeVisible();
    expect(screen.queryByRole('form', { name: 'Me proposer' })).toBeNull();
  });

  it('devis demandé : un lien vers la demande, plus de « Retirer » ; la demande dit d’où elle vient', async () => {
    const request = mockDb.data.quoteRequests.find(
      (r) => r.providerId === provider().id && r.status === 'pending',
    )!;
    addMyProposal('sent');
    mockDb.update(() => {
      myProposal()!.quoteRequestId = request.id;
    });
    const { unmount } = renderRoute(DETAIL, PRO);
    const mine = await screen.findByRole('complementary', { name: 'Ma proposition' });
    expect(mine).toHaveTextContent('Devis demandé');
    expect(within(mine).queryByRole('button', { name: 'Retirer ma proposition' })).toBeNull();
    expect(within(mine).getByRole('link', { name: 'Voir la demande de devis' })).toHaveAttribute(
      'href',
      `/pro/demandes/${request.id}`,
    );
    unmount();

    // La liste : une seule demande porte l'étiquette. Le détail aussi.
    const list = renderRoute('/pro/demandes', PRO);
    expect(await screen.findAllByText('Vient de ta proposition')).toHaveLength(1);
    list.unmount();
    renderRoute(`/pro/demandes/${request.id}`, PRO);
    expect(await screen.findByText('Vient de ta proposition')).toBeVisible();
  });

  it('besoin pourvu par un autre : c’est dit, et on ne peut plus rien faire', async () => {
    addMyProposal('sent');
    mockDb.update((data) => {
      data.eventNeeds.find((n) => n.id === NEED)!.status = 'filled';
    });
    renderRoute(DETAIL, PRO);
    const mine = await screen.findByRole('complementary', { name: 'Ma proposition' });
    expect(mine).toHaveTextContent('Besoin pourvu');
    expect(within(mine).queryByRole('button')).toBeNull();
  });

  it('besoin d’une autre catégorie : introuvable', async () => {
    renderRoute('/pro/opportunites/need-dj-mariage', PRO);
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /introuvable|n’existe pas/i })).toBeVisible(),
    );
  });
});

describe('affichage des opportunités', () => {
  const base = { closesOn: '2020-01-01', isOpen: true } as Opportunity;

  it('délai : dernier jour, puis terminé', () => {
    expect(timeLeftLabel(base)).toBe('Dernier jour');
    expect(timeLeftLabel({ ...base, isOpen: false })).toBe('Terminé');
    expect(timeLeftLabel({ ...base, isOpen: false, isFilled: true })).toBe('Pourvu');
  });

  it('tri par date ou par distance (distance inconnue en dernier)', () => {
    const items = [
      { id: 'a', eventDate: '2027-03-01', createdAt: '2026-12-01T00:00:00Z' },
      { id: 'b', eventDate: '2027-02-01', createdAt: '2026-12-02T00:00:00Z', distanceKm: 30 },
      { id: 'c', eventDate: '2027-04-01', createdAt: '2026-12-03T00:00:00Z', distanceKm: 5 },
    ] as Opportunity[];
    const ids = (sort: Parameters<typeof sortOpportunities>[1]) =>
      sortOpportunities(items, sort).map((o) => o.id);
    expect(ids('recent')).toEqual(['c', 'b', 'a']);
    expect(ids('date')).toEqual(['b', 'a', 'c']);
    expect(ids('distance')).toEqual(['c', 'b', 'a']);
  });
});
