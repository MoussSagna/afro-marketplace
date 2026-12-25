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

    await user.click(screen.getByRole('button', { name: /Salle des fêtes/ }));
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
