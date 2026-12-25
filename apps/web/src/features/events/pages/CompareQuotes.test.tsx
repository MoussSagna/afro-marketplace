import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { addCaterersToCompare } from '@/test/caterersToCompare';
import { renderRoute } from '@/test/renderRoute';

const EVENT = '/evenements/evt-mariage-aissatou';
const PAGE = `${EVENT}/comparer/traiteurs`;

/** Intl sépare les milliers et le « € » par des espaces insécables. */
const normalize = (text: string | null | undefined) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ');

async function openPage(options?: { naijaExpired?: boolean }) {
  mockDb.update((data) => addCaterersToCompare(data, options));
  const result = renderRoute(PAGE, { as: 'user-aissatou' });
  await screen.findByRole('table');
  return result;
}

const columnNames = () =>
  screen
    .getAllByRole('columnheader')
    .slice(1)
    .map((th) => normalize(th.querySelector('p')?.textContent));
/** Les cellules d'une ligne, dans l'ordre des colonnes. */
const row = (name: RegExp) =>
  within(screen.getByRole('row', { name }))
    .getAllByRole('cell')
    .map((td) => normalize(td.textContent));

describe('entrée du comparateur, onglet « Prestataires »', () => {
  it('dès deux devis du même métier : le nombre, les prix, le plus pressé', async () => {
    mockDb.update((data) => addCaterersToCompare(data));
    renderRoute(`${EVENT}?onglet=prestataires`, { as: 'user-aissatou' });
    const card = await screen.findByRole('region', { name: 'Compare tes 3 devis de traiteur' });
    expect(normalize(card.textContent)).toContain(
      'De 4 700 € à 6 450 €, un devis expire dans 5 jours',
    );
    expect(within(card).getByRole('link', { name: /Comparer/ })).toHaveAttribute('href', PAGE);
  });

  it('un seul devis par métier (démo) : rien à comparer', async () => {
    renderRoute(`${EVENT}?onglet=prestataires`, { as: 'user-aissatou' });
    await screen.findByRole('heading', { name: /Mes prestataires/ });
    expect(screen.queryByRole('link', { name: /Comparer/ })).toBeNull();
  });

  it('un devis expiré est signalé dans la liste, et sort de la fourchette', async () => {
    mockDb.update((data) => addCaterersToCompare(data, { naijaExpired: true }));
    renderRoute(`${EVENT}?onglet=prestataires`, { as: 'user-aissatou' });
    const card = await screen.findByRole('region', { name: 'Compare tes 3 devis de traiteur' });
    expect(normalize(card.textContent)).toContain('De 4 700 € à 5 800 €, 1 devis expiré');
    expect(screen.getByText('devis expiré')).toBeVisible();
  });
});

describe('page « Comparer »', () => {
  it('du moins cher au plus cher, avec le budget, les lignes et les conditions', async () => {
    await openPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Comparer les traiteurs' })).toBeVisible();
    expect(screen.getByText(/3 devis reçus pour 150 invités/)).toBeVisible();
    expect(columnNames()).toEqual([
      'Chez Tantie Adjoua',
      'Saveurs de Dakar',
      'Naija Kitchen Events',
    ]);
    const prices = row(/^Prix total/);
    expect(prices[0]).toContain('Le moins cher4 700 €31,33 € par invité');
    expect(prices[2]).toContain('6 450 €43 € par invité');

    // 6 000 € prévus pour ce poste, 15 000 € en tout, rien d'engagé.
    const budget = row(/^Budget traiteur & boissons/);
    expect(budget[0]).toBe('1 300 € de margeIl te restera 10 300 € sur ton budget total');
    expect(budget[2]).toContain('450 € de trop');
    expect(row(/^Prestations incluses/)[1]).toContain(
      'Serveurs600 €4 × 150 €Livraison100 €Forfait',
    );
    expect(row(/^Acompte/)[1]).toBe('1 740 €30 % à la réservation, puis 4 060 €');
    expect(row(/^Validité/)[2]).toContain('Plus que 5 jours');
    await waitFor(() =>
      expect(row(/^Si tu annules/)[0]).toMatch(/^(Souple|Modérée|Stricte)Remboursé en entier/),
    );
    expect(screen.getByText('Yaoundé Grill')).toBeVisible();
    expect(screen.getByText(/n’a pas encore répondu/)).toBeVisible();
    // Le devis de danse n'est pas du même métier.
    expect(screen.queryByText('Compagnie Akwaba')).toBeNull();
  });

  it('retenir, puis refuser un devis : sa colonne disparaît', async () => {
    const user = userEvent.setup();
    await openPage();
    await user.click(screen.getByRole('button', { name: /^Retenir : Saveurs de Dakar/ }));
    expect(
      await screen.findByRole('button', { name: /^Retenu : Saveurs de Dakar/, pressed: true }),
    ).toBeVisible();

    await user.click(
      screen.getByRole('button', { name: 'Refuser le devis de Naija Kitchen Events' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Refuser ce devis ?' });
    await user.click(within(dialog).getByRole('button', { name: 'Refuser' }));
    await waitFor(() => expect(columnNames()).toEqual(['Chez Tantie Adjoua', 'Saveurs de Dakar']));
    expect(mockDb.data.quotes.find((q) => q.id === 'quote-naija-kitchen-events')?.status).toBe(
      'declined',
    );
  });

  /** Ouvre la fenêtre « Accepter » de Saveurs de Dakar, la vérifie, et confirme. */
  async function acceptDakar(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: /Accepter ce devis : Saveurs/ }));
    const dialog = await screen.findByRole('dialog', {
      name: 'Accepter le devis de Saveurs de Dakar',
    });
    const text = normalize(dialog.textContent);
    expect(text).toContain(', 150 invités');
    expect(text).toContain('Total5 800 €Acompte à régler au prestataire1 740 €');
    expect(text).toContain('Budget traiteur & boissons200 € de marge');
    const confirm = within(dialog).getByRole('button', { name: 'Confirmer la réservation' });
    // Pas de réservation sans avoir vu les conditions d'annulation, ni sans adresse.
    await waitFor(() => expect(confirm).toBeEnabled());
    expect(dialog).toHaveTextContent(/Si tu annulesRemboursé en entier.*, puis plus rien\./);
    await user.click(confirm);
    expect(await within(dialog).findByText('Indique l’adresse de l’événement')).toBeVisible();
    await user.type(
      within(dialog).getByLabelText('Adresse de l’événement'),
      '5 rue Oberkampf, Paris',
    );
    await user.click(confirm);
    return screen.findByRole('dialog', { name: 'Saveurs de Dakar est réservé' });
  }
  const statusOf = (slug: string) =>
    mockDb.data.quotes.find((q) => q.id === `quote-${slug}`)?.status;

  it('accepter, puis refuser les autres devis : ils sont prévenus, et on arrive à la réservation', async () => {
    const user = userEvent.setup();
    const { router } = await openPage();
    const panel = await acceptDakar(user);
    expect(panel).toHaveTextContent('Prévenir les deux autres traiteurs ?');
    const message = 'Aïssatou a choisi un autre prestataire. Merci pour ton devis.';
    expect(panel).toHaveTextContent(`Ils recevront : « ${message} »`);
    // Rien n'est parti tout seul.
    expect(statusOf('chez-tantie-adjoua')).toBe('sent');

    await user.click(within(panel).getByRole('button', { name: 'Refuser leurs devis' }));
    expect(await screen.findByRole('heading', { name: 'Réservation confirmée' })).toBeVisible();
    expect(router.state.location.pathname).toMatch(/^\/espace\/demandes\//);
    expect(statusOf('saveurs-de-dakar')).toBe('accepted');
    for (const slug of ['chez-tantie-adjoua', 'naija-kitchen-events']) {
      expect(statusOf(slug)).toBe('declined');
      expect(
        mockDb.data.messages.filter((m) => m.conversationId === `conv-${slug}`).at(-1)?.body,
      ).toBe(message);
    }
  });

  it('« Plus tard » : aucun refus, et on peut prévenir les autres depuis la page', async () => {
    const user = userEvent.setup();
    const { router } = await openPage();
    const panel = await acceptDakar(user);
    await user.click(within(panel).getByRole('button', { name: 'Plus tard' }));
    expect(await screen.findByRole('heading', { name: 'Réservation confirmée' })).toBeVisible();
    expect(statusOf('naija-kitchen-events')).toBe('sent');

    await router.navigate(PAGE);
    expect(await screen.findByText('Saveurs de Dakar est réservé.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Prévenir les autres' }));
    const again = await screen.findByRole('dialog', { name: 'Saveurs de Dakar est réservé' });
    await user.click(within(again).getByRole('button', { name: 'Refuser leurs devis' }));
    expect(await screen.findByText('Aucun devis à comparer')).toBeVisible();
    expect(router.state.location.pathname).toBe(PAGE);
  });

  it('devis expiré : signalé, non compté, à relancer ou à retirer', async () => {
    const user = userEvent.setup();
    await openPage({ naijaExpired: true });
    expect(screen.getByText('Le devis de Naija Kitchen Events a expiré.')).toBeVisible();
    expect(row(/^Budget/)[2]).toBe('Devis expiré, non compté');
    expect(screen.queryByRole('button', { name: /Accepter ce devis : Naija/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Demander un nouveau devis : Naija/ })).toHaveAttribute(
      'href',
      '/espace/messages/conv-naija-kitchen-events',
    );

    await user.click(screen.getByRole('button', { name: 'Retirer Naija Kitchen Events' }));
    const dialog = await screen.findByRole('dialog', { name: 'Retirer le prestataire ?' });
    await user.click(within(dialog).getByRole('button', { name: 'Retirer' }));
    await waitFor(() => expect(columnNames()).toHaveLength(2));
  });

  it('un métier inconnu : page introuvable ; un métier sans devis : c’est dit', async () => {
    renderRoute(`${EVENT}/comparer/nimporte-quoi`, { as: 'user-aissatou' });
    expect(await screen.findByRole('heading', { name: /introuvable/i })).toBeVisible();
    renderRoute(`${EVENT}/comparer/fleuristes`, { as: 'user-aissatou' });
    expect(await screen.findByText('Aucun devis à comparer')).toBeVisible();
  });
});

it('budget de l’événement : un devis expiré n’est plus dans les devis reçus', async () => {
  mockDb.update((data) => addCaterersToCompare(data, { naijaExpired: true }));
  renderRoute(`${EVENT}?onglet=budget`, { as: 'user-aissatou' });
  const card = await screen.findByRole('region', { name: 'Budget de l’événement' });
  // 550 € (danse) + 4 700 € + 5 800 €, sans les 6 450 € expirés.
  expect(normalize(card.textContent)).toContain('11 050 €en devis reçus');
});
