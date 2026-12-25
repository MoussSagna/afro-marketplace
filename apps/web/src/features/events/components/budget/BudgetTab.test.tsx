import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/**
 * L'onglet « Budget ». Démo : le mariage d'Aïssatou, 15 000 € dont 14 500 € répartis, un devis de 550 € reçu de
 * Compagnie Akwaba, aucune dépense.
 */
const EVENT = 'evt-mariage-aissatou';

/** Intl sépare les milliers et le « € » par des espaces insécables. */
const normalize = (text: string | null | undefined) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ');
const card = () => screen.getByRole('region', { name: 'Budget de l’événement' });
const post = (name: string) =>
  screen.getAllByTestId('budget-post').find((row) => row.textContent?.includes(name))!;
const dialog = (name: string) => screen.findByRole('dialog', { name });

async function openBudget(eventId = EVENT) {
  const result = renderRoute(`/evenements/${eventId}?onglet=budget`, { as: 'user-aissatou' });
  await screen.findByRole('list', { name: 'Postes du budget' });
  return result;
}

describe('onglet Budget : lecture', () => {
  it('ce qui reste, les devis reçus à part, les postes et ce qui n’est pas réparti', async () => {
    await openBudget();
    const text = normalize(card().textContent);
    expect(text).toContain('15 000 €encore disponibles');
    expect(text).toContain('0 €engagés550 €en devis reçus');
    expect(text).toContain('Budget total 15 000 € (privé)');
    expect(text).not.toContain('déjà payés');

    expect(normalize(post('Traiteur & boissons').textContent)).toContain(
      'Rien pour l’instant0 €sur 6 000 €',
    );
    // Un devis à étudier : le poste est déplié, et la ligne mène à la demande.
    const music = post('Musique & animation');
    expect(within(music).getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    const quote = within(music).getByRole('link', { name: /Compagnie Akwaba/ });
    expect(quote).toHaveAttribute('href', expect.stringMatching(/^\/espace\/demandes\//));
    expect(quote).toHaveTextContent('Pas encore compté dans ton budget');
    expect(post('Beauté & soins')).toHaveTextContent('Pas de montant');
    const posts = screen.getByRole('region', { name: 'Par poste' });
    expect(normalize(posts.textContent)).toContain('Pas encore réparti500 €');
    expect(screen.getByText(/Les prestataires ne voient jamais ces montants/)).toBeVisible();
  });

  it('rien de réparti ni d’engagé : invitation à répartir, et comment ça se remplit', async () => {
    mockDb.update((data) => {
      data.eventBudgetPosts = [];
      data.eventProviders = data.eventProviders.filter((l) => l.eventId !== EVENT);
    });
    await openBudget();
    expect(screen.getByRole('heading', { name: 'Comment ça se remplit' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Répartir' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Répartir mon budget' }));
    expect(await dialog('Répartir mon budget')).toBeVisible();
  });

  it('sans budget total : « Ajouter un budget », et on peut quand même noter des dépenses', async () => {
    await openBudget('evt-anniversaire-30-ans');
    expect(within(card()).getByText('Pas encore de budget')).toBeVisible();
    expect(within(card()).getByRole('link', { name: 'Ajouter un budget' })).toHaveAttribute(
      'href',
      '/evenements/evt-anniversaire-30-ans/modifier?etape=4',
    );
    expect(screen.getByRole('button', { name: 'Ajouter une dépense' })).toBeEnabled();
  });
});

describe('onglet Budget : dépenses', () => {
  it('ajouter avec un acompte, modifier, puis supprimer', async () => {
    const user = userEvent.setup();
    await openBudget();
    await user.click(screen.getByRole('button', { name: 'Ajouter une dépense' }));
    let panel = await dialog('Ajouter une dépense');

    // Envoyé vide : les erreurs sont sous les champs, rien ne part.
    await user.click(within(panel).getByRole('button', { name: 'Ajouter' }));
    expect(await within(panel).findByText(/Indique à quoi correspond/)).toBeVisible();
    expect(within(panel).getByText(/Indique un montant/)).toBeVisible();

    await user.type(within(panel).getByLabelText('C’est pour quoi ?'), 'Salle des fêtes');
    await user.type(within(panel).getByLabelText('Montant'), '2 800');
    await user.selectOptions(
      within(panel).getByLabelText('Poste'),
      within(panel).getByRole('option', { name: 'Organisation & lieux' }),
    );
    await user.click(within(panel).getByRole('radio', { name: 'Un acompte' }));
    await user.type(within(panel).getByLabelText('Acompte versé'), '1000');
    await user.click(within(panel).getByRole('button', { name: 'Ajouter' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    const text = normalize(card().textContent);
    expect(text).toContain('12 200 €encore disponibles');
    expect(text).toContain('1 000 € déjà payés1 800 € à payer');
    const venue = post('Organisation & lieux');
    expect(normalize(venue.textContent)).toContain('Reste 200 €2 800 €sur 3 000 €');
    await user.click(within(venue).getByRole('button', { name: /Organisation/ }));
    const line = within(venue).getByRole('button', { name: /Salle des fêtes/ });
    expect(normalize(line.textContent)).toContain('Ajoutée par toiReste 1 800 €');

    // Modifier : sous ce qui est déjà payé, le serveur refuse et l'erreur est sous le montant.
    await user.click(line);
    await user.click(
      within(await dialog('Salle des fêtes')).getByRole('button', { name: 'Modifier la dépense' }),
    );
    panel = await dialog('Modifier la dépense');
    expect(within(panel).queryByText('Déjà payé')).toBeNull();
    const amount = within(panel).getByLabelText('Montant');
    expect(amount).toHaveValue('2800');
    await user.clear(amount);
    await user.type(amount, '900');
    await user.click(within(panel).getByRole('button', { name: 'Enregistrer' }));
    expect(await within(panel).findByText(/déjà noté des paiements plus élevés/)).toBeVisible();
    await user.clear(amount);
    await user.type(amount, '3 100');
    await user.click(within(panel).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(normalize(post('Organisation & lieux').textContent)).toContain('100 € de trop');

    await user.click(within(venue).getByRole('button', { name: /Salle des fêtes/ }));
    await user.click(
      within(await dialog('Salle des fêtes')).getByRole('button', { name: 'Modifier la dépense' }),
    );
    await user.click(
      within(await dialog('Modifier la dépense')).getByRole('button', { name: 'Supprimer' }),
    );
    const confirm = await dialog('Supprimer la dépense ?');
    expect(confirm).toHaveTextContent('Les paiements notés sur cette dépense sont supprimés aussi');
    await user.click(within(confirm).getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(normalize(card().textContent)).toContain('15 000 €encore disponibles');
    expect(mockDb.data.eventPayments).toEqual([]);
  });

  it('la vue d’ensemble compte aussi la dépense', async () => {
    const user = userEvent.setup();
    await openBudget();
    await user.click(screen.getByRole('button', { name: 'Ajouter une dépense' }));
    const panel = await dialog('Ajouter une dépense');
    await user.type(within(panel).getByLabelText('C’est pour quoi ?'), 'Alliances');
    await user.type(within(panel).getByLabelText('Montant'), '1500');
    await user.click(within(panel).getByRole('button', { name: 'Ajouter' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(post('Autre')).toHaveTextContent('1 dépense');
    await user.click(screen.getByRole('tab', { name: /Vue d’ensemble/ }));
    await waitFor(() =>
      expect(
        normalize(screen.getByRole('img', { name: /^Budget engagé/ }).getAttribute('aria-label')),
      ).toBe('Budget engagé : 10 %, 1 500 € sur 15 000 €'),
    );
  });
});

describe('onglet Budget : répartir', () => {
  it('« Pas encore réparti » suit la saisie ; ajouter puis retirer un poste', async () => {
    const user = userEvent.setup();
    await openBudget();
    await user.click(screen.getByRole('button', { name: 'Répartir' }));
    let panel = await dialog('Répartir mon budget');
    const left = () => normalize(within(panel).getByRole('status').textContent);
    expect(left()).toBe('Pas encore répartisur 15 000 €500 €');

    await user.click(within(panel).getByRole('button', { name: 'Ajouter un poste' }));
    expect(within(panel).getByLabelText('Nom du poste')).toHaveFocus();
    await user.type(within(panel).getByLabelText('Nom du poste'), 'Alliances');
    await user.type(within(panel).getByLabelText('Montant prévu pour Alliances'), '800');
    expect(left()).toBe('Réparti en tropsur 15 000 €300 €');
    await user.click(within(panel).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(normalize(post('Alliances').textContent)).toContain('0 €sur 800 €');

    await user.click(screen.getByRole('button', { name: 'Répartir' }));
    panel = await dialog('Répartir mon budget');
    // Une famille souhaitée ne se retire pas, un poste à soi oui.
    expect(within(panel).getAllByRole('button', { name: /^Retirer/ })).toHaveLength(1);
    await user.click(within(panel).getByRole('button', { name: 'Retirer Alliances' }));
    await user.click(within(panel).getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('list', { name: 'Postes du budget' })).not.toHaveTextContent(
      'Alliances',
    );
  });
});

describe('onglet Budget : paiements', () => {
  /** Le devis de Compagnie Akwaba (550 €, acompte de 30 %) est accepté. */
  function bookAkwaba(change: { status?: 'cancelled'; paid?: number } = {}) {
    mockDb.update((data) => {
      const link = data.eventProviders.find((l) => {
        const quote = data.quotes.find((q) => q.quoteRequestId === l.quoteRequestId);
        return l.eventId === EVENT && quote;
      })!;
      const quote = data.quotes.find(
        (q) => q.quoteRequestId === link.quoteRequestId && q.status === 'sent',
      )!;
      quote.status = 'accepted';
      data.bookings.push({
        ...data.bookings[0]!,
        id: 'book-akwaba',
        quoteId: quote.id,
        quoteRequestId: quote.quoteRequestId,
        providerId: link.providerId,
        eventDate: data.events.find((e) => e.id === EVENT)!.date,
        totalAmount: 55_000,
        depositAmount: 16_500,
        status: change.status ?? 'confirmed',
      });
      if (change.paid) {
        data.eventPayments.push({
          id: 'pay-1',
          eventId: EVENT,
          bookingId: 'book-akwaba',
          amount: change.paid,
          paidOn: '2026-01-12',
          method: 'transfer',
          createdAt: '2026-01-12T10:00:00.000Z',
        });
      }
    });
  }
  const due = () => screen.getByRole('region', { name: 'À payer' });

  it('une réservation : l’acompte, puis le solde, puis un paiement retiré', async () => {
    bookAkwaba();
    const user = userEvent.setup();
    await openBudget();
    const rows = within(due()).getAllByRole('button');
    expect(rows.map((r) => normalize(r.textContent))).toEqual([
      'AcompteCompagnie Akwaba165 €',
      expect.stringMatching(/Compagnie Akwaba, Solde à payer385 €$/),
    ]);

    await user.click(rows[0]!);
    const panel = await dialog('Compagnie Akwaba');
    expect(panel).toHaveTextContent('Musique & animation · devis accepté');
    expect(panel).toHaveTextContent('il ne se modifie pas ici');
    expect(within(panel).queryByRole('button', { name: /Modifier/ })).toBeNull();
    expect(within(panel).getByRole('link', { name: 'Voir la réservation' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/espace\/demandes\//),
    );

    await user.click(within(panel).getByRole('button', { name: 'J’ai payé l’acompte' }));
    expect(within(panel).getByLabelText('Montant payé')).toHaveValue('165');
    await user.selectOptions(within(panel).getByLabelText(/Comment/), 'Virement');
    await user.click(within(panel).getByRole('button', { name: 'Enregistrer le paiement' }));
    await within(panel).findByText('Acompte payé');
    expect(panel).toHaveTextContent(/· virement/);
    // La page suit, derrière la fenêtre restée ouverte.
    const behind = screen.getByRole('region', { name: 'Budget de l’événement', hidden: true });
    expect(normalize(behind.textContent)).toContain('165 € déjà payés385 € à payer');

    // Le solde : trop élevé, l'erreur est sous le champ ; puis le bon montant.
    await user.click(within(panel).getByRole('button', { name: 'J’ai payé le solde' }));
    const amount = within(panel).getByLabelText('Montant payé');
    expect(amount).toHaveValue('385');
    await user.clear(amount);
    await user.type(amount, '400');
    await user.click(within(panel).getByRole('button', { name: 'Enregistrer le paiement' }));
    expect(await within(panel).findByText(/dépasse ce qui reste à payer/)).toBeVisible();
    await user.clear(amount);
    await user.type(amount, '385');
    await user.click(within(panel).getByRole('button', { name: 'Enregistrer le paiement' }));
    await within(panel).findByText('Solde payé');
    expect(within(panel).queryByRole('button', { name: /J’ai payé/ })).toBeNull();
    expect(screen.queryByText('À payer')).toBeNull();

    await user.click(within(panel).getByRole('button', { name: /Retirer le paiement de 385/ }));
    expect(within(panel).getByRole('button', { name: 'Garder' })).toHaveFocus();
    await user.click(within(panel).getByRole('button', { name: 'Retirer' }));
    await within(panel).findByText('Solde à payer');
    expect(mockDb.data.eventPayments.map((p) => p.amount)).toEqual([16_500]);
  });

  it('réservation annulée avec un acompte versé : à retirer une fois remboursé', async () => {
    bookAkwaba({ status: 'cancelled', paid: 16_500 });
    const user = userEvent.setup();
    await openBudget();
    expect(screen.queryByRole('region', { name: 'À payer' })).toBeNull();
    const cancelled = screen.getByRole('region', { name: 'Payé, puis annulé' });
    await user.click(within(cancelled).getByRole('button', { name: /Compagnie Akwaba/ }));
    const panel = await dialog('Compagnie Akwaba');
    expect(panel).toHaveTextContent('Réservation annulée');
    expect(within(panel).queryByRole('button', { name: /payé|Noter/ })).toBeNull();
    await user.click(within(panel).getByRole('button', { name: /Retirer le paiement/ }));
    await user.click(within(panel).getByRole('button', { name: 'Retirer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.queryByText('Payé, puis annulé')).toBeNull();
  });
});

describe('onglet Budget : effet d’un devis et dépassement', () => {
  const effect = () => screen.getByRole('region', { name: /^Devis de/ });

  async function spend(label: string, amount: string) {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Ajouter une dépense' }));
    const panel = await dialog('Ajouter une dépense');
    await user.type(within(panel).getByLabelText('C’est pour quoi ?'), label);
    await user.type(within(panel).getByLabelText('Montant'), amount);
    await user.selectOptions(
      within(panel).getByLabelText('Poste'),
      within(panel).getByRole('option', { name: 'Musique & animation' }),
    );
    await user.click(within(panel).getByRole('button', { name: 'Ajouter' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  }

  it('« Si tu l’acceptes » : l’engagé, le reste et la marge du poste, puis les dépassements', async () => {
    await openBudget();
    expect(effect()).toHaveAccessibleName('Devis de Compagnie Akwaba');
    let text = normalize(effect().textContent);
    expect(text).toContain('Musique & animation · 550 €');
    expect(text).toContain('Budget engagé0 →  % puis 4 %');
    expect(text).toContain('Il te restera14 450 €');
    expect(text).toContain('Poste Musique & animation950 € de marge');
    expect(within(effect()).getByRole('link', { name: 'Voir le devis' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/espace\/demandes\//),
    );
    expect(screen.queryByRole('alert')).toBeNull();

    // Pas encore dépassé, mais ce devis ferait dépasser le total et le poste.
    await spend('Orchestre', '14800');
    text = normalize(effect().textContent);
    expect(text).toContain('Tu dépasseras de350 €');
    expect(text).toContain('13 850 € de trop');
    expect(screen.queryByRole('alert')).toBeNull();

    await spend('Sono', '700');
    const alert = screen.getByRole('alert');
    expect(normalize(alert.textContent)).toContain(
      'Tu dépasses ton budget de 500 €.Un poste est au-dessus : Musique & animation.',
    );
    expect(within(alert).getByRole('link', { name: 'Augmenter mon budget' })).toHaveAttribute(
      'href',
      `/evenements/${EVENT}/modifier?etape=4`,
    );
  });

  it('plusieurs devis reçus : on choisit lequel regarder', async () => {
    mockDb.update((data) => {
      const link = data.eventProviders.find(
        (l) =>
          l.eventId === EVENT &&
          data.quotes.some((q) => q.quoteRequestId === l.quoteRequestId && q.status === 'sent'),
      )!;
      const request = data.quoteRequests.find((r) => r.id === link.quoteRequestId)!;
      const quote = data.quotes.find(
        (q) => q.quoteRequestId === request.id && q.status === 'sent',
      )!;
      const other = data.providers.find(
        (p) =>
          p.status === 'published' &&
          !data.eventProviders.some((l) => l.eventId === EVENT && l.providerId === p.id),
      )!;
      other.displayName = 'Autre Troupe';
      data.quoteRequests.push({ ...request, id: 'qr-other', providerId: other.id });
      data.quotes.push({
        ...quote,
        id: 'q-other',
        quoteRequestId: 'qr-other',
        totalAmount: 90_000,
      });
      data.eventProviders.push({
        ...link,
        id: 'evp-other',
        providerId: other.id,
        quoteRequestId: 'qr-other',
      });
    });
    await openBudget();
    const select = within(effect()).getByLabelText('Devis à regarder');
    const option = within(select).getByRole('option', { name: /Autre Troupe/ });
    await userEvent.selectOptions(select, option);
    expect(effect()).toHaveAccessibleName('Devis de Autre Troupe');
    expect(normalize(effect().textContent)).toContain('Il te restera14 100 €');
  });

  it('aucun devis à étudier : pas de carte', async () => {
    mockDb.update((data) => {
      data.eventProviders = data.eventProviders.filter((l) => l.eventId !== EVENT);
    });
    await openBudget();
    expect(screen.queryByText('Si tu l’acceptes')).toBeNull();
  });
});
