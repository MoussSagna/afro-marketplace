import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import EventDetailRoute from '../../../../app/evenements/[eventId]/index';
import EditEventRoute from '../../../../app/evenements/[eventId]/modifier';
import { eventDay, isoDay, longDay } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';

/*
 * L'onglet « Budget » (M-27). Démo : le mariage d'Aïssatou, 15 000 € dont 14 500 € répartis, un devis de 550 € reçu
 * de Compagnie Akwaba, aucune dépense.
 */
const WEDDING = 'evt-mariage-aissatou';

async function openBudget(prepare?: (data: MockDb['data']) => void, eventId = WEDDING) {
  const ctx = demoApi();
  if (prepare) ctx.db.update(prepare);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(
    {
      'evenements/[eventId]/index': EventDetailRoute,
      'evenements/[eventId]/modifier': EditEventRoute,
      'demande/[id]': () => null,
    },
    { initialUrl: `/evenements/${eventId}`, wrapper: testProviders(ctx.api) },
  );
  await fireEvent.press(await screen.findByRole('tab', { name: 'Budget' }));
  await screen.findByRole('header', { name: 'Par poste' });
  return ctx;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const type = (label: string, value: string) =>
  fireEvent.changeText(screen.getByLabelText(label), value);
const lastToast = () => useToastStore.getState().toasts[0];
const summary = () => within(screen.getByTestId('budget-summary'));
/** Ce que VoiceOver lit sur un poste : son nom, où il en est, l'engagé et le prévu. */
const post = (name: string) => screen.getByLabelText(new RegExp(`^${name}, `));
const splitTotal = () => within(screen.getByTestId('split-total'));

/** Une dépense de 2 800 € pour la salle, avec un acompte de 1 000 €. */
function withVenue(data: MockDb['data']) {
  const venue = data.categories.find((c) => c.slug === 'organisation-lieux')!;
  data.eventExpenses.push({
    id: 'exp-salle',
    eventId: WEDDING,
    label: 'Salle des fêtes',
    amount: 280_000,
    groupId: venue.id,
  } as MockDb['data']['eventExpenses'][number]);
  data.eventPayments.push({
    id: 'pay-salle',
    eventId: WEDDING,
    expenseId: 'exp-salle',
    amount: 100_000,
    paidOn: '2026-11-01',
    createdAt: '2026-11-01T10:00:00.000Z',
  });
}

afterEach(() => {
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Onglet Budget : lecture', () => {
  it('ce qui reste, les devis reçus à part, les postes et ce qui n’est pas réparti', async () => {
    const { db } = await openBudget();
    expect(summary().getByText(/^15\s000\s€$/)).toBeOnTheScreen();
    expect(summary().getByText('encore disponibles')).toBeOnTheScreen();
    expect(summary().getByText(/^550\s€$/)).toBeOnTheScreen();
    expect(summary().getByRole('image')).toHaveProp(
      'accessibilityLabel',
      expect.stringMatching(/^Budget engagé : 0\s%, .*, 550\s€ en devis reçus$/),
    );
    expect(summary().queryByText(/déjà payés/)).toBeNull();
    expect(post('Traiteur & boissons')).toHaveProp(
      'accessibilityLabel',
      expect.stringMatching(/Rien pour l’instant, 0\s€ sur 6\s000\s€$/),
    );
    expect(post('Beauté & soins')).toHaveProp(
      'accessibilityLabel',
      'Beauté & soins, Pas de montant',
    );
    expect(
      within(screen.getByTestId('budget-unallocated')).getByText(/^500\s€$/),
    ).toBeOnTheScreen();
    expect(screen.getByText(/ne voient jamais ces montants/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Demander les devis' })).toBeNull();

    // Un devis à étudier : le poste est déjà déplié, et la ligne ouvre la demande.
    expect(post('Musique & animation')).toBeExpanded();
    await fireEvent.press(
      screen.getByRole('link', { name: /^Compagnie Akwaba, Pas encore compté/ }),
    );
    const akwaba = db.data.providers.find((p) => p.displayName === 'Compagnie Akwaba')!;
    const requestId = db.data.eventProviders.find(
      (l) => l.eventId === WEDDING && l.providerId === akwaba.id,
    )!.quoteRequestId;
    expect(screen).toHavePathname(`/demande/${requestId}`);
  });

  it('rien de réparti ni d’engagé : invitation à répartir, et comment ça se remplit', async () => {
    await openBudget((data) => {
      data.eventBudgetPosts = [];
      data.eventProviders = data.eventProviders.filter((l) => l.eventId !== WEDDING);
    });
    expect(screen.getByRole('header', { name: 'Comment ça se remplit' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Répartir' })).toBeNull();
    await press('Répartir mon budget');
    expect(screen.getAllByTestId('split-row').length).toBeGreaterThan(3);
  });

  it('sans budget total : « Ajouter un budget » mène à l’étape Budget', async () => {
    await openBudget(undefined, 'evt-anniversaire-30-ans');
    expect(screen.getByRole('button', { name: 'Ajouter une dépense' })).toBeEnabled();
    await press('Ajouter un budget');
    expect(screen).toHavePathname('/evenements/evt-anniversaire-30-ans/modifier');
  });
});

describe('Onglet Budget : dépenses', () => {
  it('ajouter avec un acompte et une date ; les erreurs sont sous les champs', async () => {
    const { db } = await openBudget();
    // L'app note l'acompte payé « aujourd'hui » : le faux serveur doit être au même jour qu'elle.
    db.now = () => new Date();
    await press('Ajouter une dépense');
    await press('Ajouter');
    expect(await screen.findByText(/Indique à quoi correspond/)).toBeOnTheScreen();
    expect(screen.getByText(/Indique un montant entre/)).toBeOnTheScreen();

    await type('C’est pour quoi ?', 'Salle des fêtes');
    await type('Montant (€)', '2 800');
    await press('Poste : Autre');
    await press('Organisation & lieux');
    await fireEvent.press(screen.getByRole('radio', { name: 'Un acompte' }));
    await type('Acompte versé (€)', '1000');

    // Le 14 du mois prochain : toujours dans le futur.
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const day = isoDay(next.getFullYear(), next.getMonth(), 14);
    await press('Reste à payer le (facultatif) : Pas de date');
    await press('Mois suivant');
    await press(longDay(day, 'fr-FR'));
    expect(
      screen.getByRole('button', {
        name: `Reste à payer le (facultatif) : ${eventDay(day, 'fr-FR')}`,
      }),
    ).toBeOnTheScreen();
    await press('Ajouter');

    await waitFor(() => expect(lastToast()?.title).toBe('Dépense ajoutée'));
    expect(db.data.eventExpenses).toEqual([
      expect.objectContaining({ label: 'Salle des fêtes', amount: 280_000, dueOn: day }),
    ]);
    expect(await summary().findByText(/^12\s200\s€$/)).toBeOnTheScreen();
    expect(summary().getByText(/^1\s000\s€ déjà payés$/)).toBeOnTheScreen();
    expect(summary().getByText(/^1\s800\s€ à payer$/)).toBeOnTheScreen();
    await fireEvent.press(post('Organisation & lieux'));
    expect(
      screen.getByRole('button', {
        name: /^Salle des fêtes, Ajoutée par toi, Reste 1\s800\s€, 2\s800\s€$/,
      }),
    ).toBeOnTheScreen();
  });

  it('modifier : refusé sous ce qui est déjà payé, puis le poste dépasse', async () => {
    await openBudget(withVenue);
    await fireEvent.press(post('Organisation & lieux'));
    await press(/^Salle des fêtes, /);
    await press('Modifier la dépense');
    expect(screen.queryByText('Déjà payé')).toBeNull();
    expect(screen.getByLabelText('Montant (€)')).toHaveDisplayValue('2800');
    await type('Montant (€)', '900');
    await press('Enregistrer');
    expect(await screen.findByText(/déjà noté des paiements plus élevés/)).toBeOnTheScreen();
    await type('Montant (€)', '3100');
    await press('Enregistrer');
    await waitFor(() => expect(lastToast()?.title).toBe('Dépense modifiée'));
    expect(await screen.findByText(/^100\s€ de trop$/)).toBeOnTheScreen();
  });

  it('supprimer, après confirmation dans le même panneau', async () => {
    const { db } = await openBudget(withVenue);
    await fireEvent.press(post('Organisation & lieux'));
    await press(/^Salle des fêtes, /);
    await press('Modifier la dépense');
    await press('Supprimer la dépense');
    expect(screen.getByText(/paiements notés sur cette dépense/)).toBeOnTheScreen();
    await press('Supprimer');
    await waitFor(() => expect(lastToast()?.title).toBe('Dépense supprimée'));
    expect(db.data.eventExpenses).toEqual([]);
    expect(await summary().findByText(/^15\s000\s€$/)).toBeOnTheScreen();
  });
});

describe('Onglet Budget : répartir', () => {
  it('« Pas encore réparti » suit la saisie ; un poste à soi s’ajoute', async () => {
    const { db } = await openBudget();
    await press('Répartir');
    expect(splitTotal().getByText('Pas encore réparti')).toBeOnTheScreen();
    expect(splitTotal().getByText(/^500\s€$/)).toBeOnTheScreen();

    await press('Ajouter un poste');
    await press('Enregistrer');
    expect(await screen.findByText('Donne un nom à ce poste')).toBeOnTheScreen();
    await type('Nom du poste', 'Alliances');
    await type('Montant prévu pour Alliances', '800');
    expect(splitTotal().getByText('Réparti en trop')).toBeOnTheScreen();
    expect(splitTotal().getByText(/^300\s€$/)).toBeOnTheScreen();
    await press('Enregistrer');
    await waitFor(() => expect(lastToast()?.title).toBe('Budget réparti'));
    expect(db.data.eventBudgetPosts).toContainEqual(
      expect.objectContaining({ label: 'Alliances', plannedAmount: 80_000 }),
    );
    expect(await screen.findByLabelText(/^Alliances, .*sur 800\s€$/)).toBeOnTheScreen();
  });

  it('une famille souhaitée ne se retire pas, un poste à soi oui', async () => {
    const { db } = await openBudget((data) => {
      data.eventBudgetPosts.push({
        id: 'post-alliances',
        eventId: WEDDING,
        label: 'Alliances',
        plannedAmount: 20_000,
      });
    });
    await press('Répartir');
    expect(screen.getAllByRole('button', { name: /^Retirer / })).toHaveLength(1);
    await press('Retirer Alliances');
    await press('Enregistrer');
    await waitFor(() => expect(lastToast()?.title).toBe('Budget réparti'));
    expect(db.data.eventBudgetPosts.some((p) => p.label === 'Alliances')).toBe(false);
  });
});

describe('Onglet Budget : paiements', () => {
  /** Le devis de Compagnie Akwaba (550 €, acompte de 165 €) est accepté. */
  function bookAkwaba(change: { status?: 'cancelled'; paid?: number } = {}) {
    return (data: MockDb['data']) => {
      const link = data.eventProviders.find(
        (l) =>
          l.eventId === WEDDING &&
          data.quotes.some((q) => q.quoteRequestId === l.quoteRequestId && q.status === 'sent'),
      )!;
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
        eventDate: '2099-03-05',
        totalAmount: 55_000,
        depositAmount: 16_500,
        status: change.status ?? 'confirmed',
      });
      if (change.paid) {
        data.eventPayments.push({
          id: 'pay-akwaba',
          eventId: WEDDING,
          bookingId: 'book-akwaba',
          amount: change.paid,
          paidOn: '2026-01-12',
          method: 'transfer',
          createdAt: '2026-01-12T10:00:00.000Z',
        });
      }
    };
  }

  it('une réservation : l’acompte, puis le solde (pas plus que le reste), puis un paiement retiré', async () => {
    const { db } = await openBudget(bookAkwaba());
    db.now = () => new Date();
    expect(screen.getByRole('header', { name: 'À payer' })).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: /^5 mars, Compagnie Akwaba, Solde à payer, 385\s€$/ }),
    ).toBeOnTheScreen();
    await press(/^Acompte, Compagnie Akwaba, 165\s€$/);
    expect(screen.getByText('Musique & animation · devis accepté')).toBeOnTheScreen();
    expect(screen.getByText('Avant le 5 mars 2099')).toBeOnTheScreen();
    expect(screen.getByText(/il ne se modifie pas ici/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Modifier la dépense' })).toBeNull();

    await press('J’ai payé l’acompte');
    expect(screen.getByLabelText('Montant payé (€)')).toHaveDisplayValue('165');
    await press('Virement');
    await press('Enregistrer le paiement');
    expect(await screen.findByText('Acompte payé')).toBeOnTheScreen();
    expect(screen.getByText(/ · virement$/)).toBeOnTheScreen();
    expect(db.data.eventPayments).toEqual([
      expect.objectContaining({ bookingId: 'book-akwaba', amount: 16_500, method: 'transfer' }),
    ]);
    // La page suit, derrière le panneau resté ouvert.
    expect(summary().getByText(/^385\s€ à payer$/)).toBeOnTheScreen();

    await press('J’ai payé le solde');
    await type('Montant payé (€)', '400');
    await press('Enregistrer le paiement');
    expect(await screen.findByText(/dépasse ce qui reste à payer/)).toBeOnTheScreen();
    await type('Montant payé (€)', '385');
    await press('Enregistrer le paiement');
    expect(await screen.findByText('Solde payé')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^J’ai payé/ })).toBeNull();

    await press(/^Retirer le paiement de 385/);
    await press('Retirer');
    expect(await screen.findByText('Solde à payer')).toBeOnTheScreen();
    expect(db.data.eventPayments.map((p) => p.amount)).toEqual([16_500]);
  });

  it('« Voir la réservation » ouvre la demande', async () => {
    const { db } = await openBudget(bookAkwaba());
    await press(/^Acompte, Compagnie Akwaba/);
    await press('Voir la réservation');
    const { quoteRequestId } = db.data.bookings.find((b) => b.id === 'book-akwaba')!;
    expect(screen).toHavePathname(`/demande/${quoteRequestId}`);
  });

  it('une dépense en retard ; dater le paiement d’un autre jour', async () => {
    const { db } = await openBudget((data) => {
      withVenue(data);
      data.eventExpenses[0]!.dueOn = '2026-01-20';
    });
    db.now = () => new Date();
    await press(/^20 janv\., Salle des fêtes, En retard, Solde à payer, 1\s800\s€$/);
    expect(screen.getByText('En retard : prévu le 20 janv. 2026')).toBeOnTheScreen();
    await press('J’ai payé le solde');
    await press(/^Payé le : /);
    // Le 14 du mois dernier : toujours dans le passé.
    const now = new Date();
    const past = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const day = isoDay(past.getFullYear(), past.getMonth(), 14);
    await press('Mois précédent');
    await press(longDay(day, 'fr-FR'));
    await press('Enregistrer le paiement');
    await waitFor(() => expect(db.data.eventPayments).toHaveLength(2));
    expect(db.data.eventPayments[1]).toMatchObject({ amount: 180_000, paidOn: day });
  });

  it('réservation annulée avec un acompte versé : retirer le paiement ferme le panneau', async () => {
    await openBudget(bookAkwaba({ status: 'cancelled', paid: 16_500 }));
    expect(screen.queryByRole('header', { name: 'À payer' })).toBeNull();
    expect(screen.getByRole('header', { name: 'Payé, puis annulé' })).toBeOnTheScreen();
    await press(/^Annulée, Compagnie Akwaba, 165\s€$/);
    expect(screen.getByText('Réservation annulée')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^J’ai payé|^Noter/ })).toBeNull();
    await press(/^Retirer le paiement/);
    await press('Retirer');
    await waitFor(() =>
      expect(screen.queryByRole('header', { name: 'Payé, puis annulé' })).toBeNull(),
    );
    // Le panneau suivant s'ouvre normalement.
    await press('Ajouter une dépense');
    expect(screen.getByLabelText('C’est pour quoi ?')).toBeOnTheScreen();
  });
});

describe('Onglet Budget : effet d’un devis et dépassement', () => {
  const effect = () => within(screen.getByTestId('quote-effect'));
  const spend = (amount: number) => (data: MockDb['data']) => {
    withVenue(data);
    data.eventExpenses[0]!.amount = amount;
    data.eventExpenses[0]!.groupId = data.categories.find(
      (c) => c.slug === 'musique-animation',
    )!.id;
  };

  it('« Si tu l’acceptes » : l’engagé, le reste et la marge du poste', async () => {
    const { db } = await openBudget();
    expect(effect().getByRole('header', { name: 'Devis de Compagnie Akwaba' })).toBeOnTheScreen();
    expect(effect().getByLabelText(/^Budget engagé : 0\s% puis 4\s%$/)).toBeOnTheScreen();
    expect(effect().getByLabelText(/^Il te restera : 14\s450\s€$/)).toBeOnTheScreen();
    expect(
      effect().getByLabelText(/^Poste Musique & animation : 950\s€ de marge$/),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).toBeNull();
    const requestId = db.data.eventProviders.find(
      (l) =>
        l.eventId === WEDDING &&
        db.data.quotes.some((q) => q.quoteRequestId === l.quoteRequestId && q.status === 'sent'),
    )!.quoteRequestId;
    await press('Voir le devis');
    expect(screen).toHavePathname(`/demande/${requestId}`);
  });

  it('ce devis ferait dépasser le total et le poste, sans alerte pour l’instant', async () => {
    await openBudget(spend(1_480_000));
    expect(effect().getByLabelText(/^Tu dépasseras de : 350\s€$/)).toBeOnTheScreen();
    expect(effect().getByLabelText(/^Poste .* : 13\s850\s€ de trop$/)).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('budget dépassé : de combien, quel poste, et « Augmenter mon budget »', async () => {
    await openBudget(spend(1_550_000));
    const alert = within(screen.getByRole('alert'));
    expect(alert.getByText(/^Tu dépasses ton budget de 500\s€\.$/)).toBeOnTheScreen();
    expect(alert.getByText('Un poste est au-dessus : Musique & animation.')).toBeOnTheScreen();
    await press('Augmenter mon budget');
    expect(screen).toHavePathname(`/evenements/${WEDDING}/modifier`);
  });

  it('plusieurs devis reçus : on choisit lequel regarder', async () => {
    await openBudget((data) => {
      const link = data.eventProviders.find(
        (l) =>
          l.eventId === WEDDING &&
          data.quotes.some((q) => q.quoteRequestId === l.quoteRequestId && q.status === 'sent'),
      )!;
      const request = data.quoteRequests.find((r) => r.id === link.quoteRequestId)!;
      const quote = data.quotes.find(
        (q) => q.quoteRequestId === request.id && q.status === 'sent',
      )!;
      const other = data.providers.find(
        (p) =>
          p.status === 'published' &&
          !data.eventProviders.some((l) => l.eventId === WEDDING && l.providerId === p.id),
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
    await fireEvent.press(effect().getByRole('radio', { name: /^Autre Troupe/ }));
    expect(effect().getByRole('header', { name: 'Devis de Autre Troupe' })).toBeOnTheScreen();
    expect(effect().getByLabelText(/^Il te restera : 14\s100\s€$/)).toBeOnTheScreen();
  });
});
