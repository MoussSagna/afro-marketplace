import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { eventSearchUrl } from '../lib/eventSearch';

/**
 * « Mon événement » (refonte Événements, PR 3). Démo : le mariage d'Aïssatou, budget 15 000 €, 4
 * prestataires (Saveurs de Dakar : demande envoyée ; Compagnie Akwaba : devis de 550 € reçu ; Wax &
 * Wedding Déco et Studio Sankofa : seulement ajoutés), aucun devis accepté.
 */
const WEDDING = '/evenements/evt-mariage-aissatou';
const BIRTHDAY = '/evenements/evt-anniversaire-30-ans';
const providerId = (slug: string) => mockDb.data.providers.find((p) => p.slug === slug)!.id;
const linksOf = (eventId: string) =>
  mockDb.data.eventProviders.filter((l) => l.eventId === eventId);

/** Intl sépare les milliers et le « € » par des espaces insécables. */
const normalize = (text: string | null | undefined) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ');
const budgetRing = () => screen.findByRole('img', { name: /^Budget engagé/ });

async function showWedding() {
  const result = renderRoute(WEDDING, { as: 'user-aissatou' });
  await screen.findByRole('heading', { level: 1, name: 'Mariage de Aïssatou' });
  // « À trouver » s'affiche une fois les catégories chargées : la page ne bouge plus ensuite.
  await screen.findByRole('heading', { name: 'À trouver' });
  return result;
}

/** Accepte le dernier devis de Compagnie Akwaba (550 €) : il devient « engagé ». */
function acceptAkwabaQuote() {
  const link = linksOf('evt-mariage-aissatou').find(
    (l) => l.providerId === providerId('compagnie-akwaba'),
  )!;
  mockDb.update((data) => {
    for (const quote of data.quotes) {
      if (quote.quoteRequestId === link.quoteRequestId && quote.status === 'sent') {
        quote.status = 'accepted';
      }
    }
  });
}

describe('Mon événement : bandeau et onglets', () => {
  it('type, nom, date, lieu, invités prévus, « Modifier » ; quatre onglets, « Vue d’ensemble » ouverte', async () => {
    await showWedding();
    const h1 = screen.getByRole('heading', { level: 1 });
    const hero = h1.closest('header')!;
    expect(hero).toHaveTextContent('Mariage');
    expect(hero).toHaveTextContent(/· dans \d+ jours/);
    expect(hero).toHaveTextContent('Paris (75011)');
    expect(hero).toHaveTextContent('150 invités prévus');
    expect(within(hero).getByRole('link', { name: 'Modifier' })).toHaveAttribute(
      'href',
      `${WEDDING}/modifier`,
    );
    const tabs = screen.getByRole('tablist', { name: 'Sections de l’événement' });
    expect(
      within(tabs)
        .getAllByRole('tab')
        .map((t) => t.textContent),
    ).toEqual(['Vue d’ensemble', 'Budget', 'Prestataires', expect.stringMatching(/^Invités/)]);
    expect(within(tabs).getByRole('tab', { name: 'Vue d’ensemble' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // Ordinateur : la navbar reste, et le lien « Mes événements » au-dessus du bandeau (pas d'en-tête de page).
    expect(screen.getByRole('link', { name: 'Mes événements' })).toHaveAttribute(
      'href',
      '/evenements',
    );
    expect(screen.queryByTestId('mobile-page-header')).toBeNull();
  });

  it('?onglet=budget ouvre directement l’onglet Budget ; une valeur inconnue revient à l’aperçu', async () => {
    renderRoute(`${WEDDING}?onglet=budget`, { as: 'user-aissatou' });
    expect(await screen.findByRole('tab', { name: 'Budget' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(await screen.findByRole('list', { name: 'Détail par prestataire' })).toBeVisible();
  });
});

describe('Mon événement : carte Budget', () => {
  it('jauge à 0 %, total privé, engagé, reste et devis reçus (pas engagés)', async () => {
    await showWedding();
    const ring = await budgetRing();
    expect(normalize(ring.getAttribute('aria-label'))).toBe(
      'Budget engagé : 0 %, 0 € sur 15 000 €',
    );
    const card = screen.getByRole('region', { name: 'Budget de l’événement' });
    const text = normalize(card.textContent);
    expect(text).toContain('Budget total, privé15 000 €');
    expect(text).toContain('Engagé (devis acceptés)0 €');
    expect(text).toContain('Reste15 000 €');
    expect(text).toContain('Devis reçus : 550 € (pas encore engagés)');
    expect(within(card).queryByRole('link', { name: 'Ajouter un budget' })).toBeNull();
  });

  it('un devis accepté est engagé ; au-delà du budget : « Dépassement » et jauge rouge', async () => {
    acceptAkwabaQuote();
    mockDb.update((data) => {
      data.events.find((e) => e.id === 'evt-mariage-aissatou')!.budgetAmount = 50_000;
    });
    await showWedding();
    const ring = await budgetRing();
    expect(normalize(ring.getAttribute('aria-label'))).toBe(
      'Budget engagé : 110 %, 550 € sur 500 €, budget dépassé',
    );
    expect(ring).toHaveAttribute('data-tone', 'over');
    const card = screen.getByRole('region', { name: 'Budget de l’événement' });
    expect(normalize(card.textContent)).toContain('Dépassement50 €');
    expect(normalize(card.textContent)).not.toContain('Devis reçus');
    expect(within(card).getByText('Dépassement')).toHaveClass('text-destructive');
  });

  it('sans budget : anneau vide, « — », « Ajouter un budget » ouvre l’étape Budget', async () => {
    const { router } = renderRoute(BIRTHDAY, { as: 'user-aissatou' });
    const ring = await budgetRing();
    expect(ring).toHaveTextContent('—');
    expect(normalize(ring.getAttribute('aria-label'))).toBe(
      'Budget engagé : pas encore de budget total, 0 € engagé',
    );
    expect(screen.getByText('Pas encore de budget')).toBeVisible();
    const add = screen.getByRole('link', { name: 'Ajouter un budget' });
    expect(add).toHaveAttribute('href', `${BIRTHDAY}/modifier?etape=4`);
    await userEvent.click(add);
    expect(
      await screen.findByRole('heading', { name: 'Quel budget prévois-tu ?' }),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe('?etape=4');
  });

  it('« Voir le détail du budget » : onglet Budget, détail par prestataire et rappel de la fourchette', async () => {
    const { router } = await showWedding();
    await userEvent.click(screen.getByRole('button', { name: /Voir le détail du budget/ }));
    expect(screen.getByRole('tab', { name: 'Budget' })).toHaveAttribute('aria-selected', 'true');
    expect(router.state.location.search).toBe('?onglet=budget');

    const lines = within(screen.getByRole('list', { name: 'Détail par prestataire' }))
      .getAllByRole('listitem')
      .map((li) => normalize(li.textContent));
    // Akwaba : devis reçu ; Saveurs de Dakar : demande envoyée, pas encore de devis. Les deux autres
    // ne sont pas encore contactés : pas de ligne.
    expect(lines).toEqual([
      'Saveurs de DakarTraiteursEn attente—',
      'Compagnie AkwabaDanseDevis reçu550 €',
    ]);
    expect(
      screen.getByText(/Les prestataires ne voient que la fourchette 10 000 – 20 000 €/),
    ).toBeVisible();
  });

  it('onglet Budget : un devis accepté passe en « Engagé »', async () => {
    acceptAkwabaQuote();
    renderRoute(`${WEDDING}?onglet=budget`, { as: 'user-aissatou' });
    const list = await screen.findByRole('list', { name: 'Détail par prestataire' });
    const akwaba = within(list).getByText('Compagnie Akwaba').closest('li')!;
    expect(normalize(akwaba.textContent)).toContain('Engagé550 €');
    expect(normalize((await budgetRing()).getAttribute('aria-label'))).toBe(
      'Budget engagé : 4 %, 550 € sur 15 000 €',
    );
  });
});

describe('Mon événement : prestataires et « À trouver »', () => {
  it('aperçu : 3 prestataires avec leur devis ; « Tout voir » ouvre l’onglet Prestataires', async () => {
    await showWedding();
    const section = screen.getByRole('region', { name: /Mes prestataires/ });
    expect(within(section).getByRole('heading')).toHaveTextContent('Mes prestataires (4)');
    expect(within(section).getAllByRole('listitem')).toHaveLength(3);
    const saveurs = within(section).getByRole('link', { name: 'Saveurs de Dakar' }).closest('li')!;
    expect(saveurs).toHaveTextContent('Devis demandé');
    expect(saveurs).toHaveTextContent('devis attendu');
    const akwaba = within(section).getByRole('link', { name: 'Compagnie Akwaba' }).closest('li')!;
    expect(akwaba).toHaveTextContent('Devis reçu');
    expect(normalize(akwaba.textContent)).toContain('550 €');

    await userEvent.click(within(section).getByRole('button', { name: 'Tout voir' }));
    expect(screen.getByRole('tab', { name: 'Prestataires' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const all = screen.getByRole('region', { name: /Mes prestataires/ });
    expect(within(all).getAllByRole('listitem')).toHaveLength(4);
    expect(within(all).queryByRole('button', { name: 'Tout voir' })).toBeNull();
  });

  it('carte prestataire : pas de badge « Ajouté » ; le nom mène à la fiche ; la croix est hors du lien', async () => {
    await showWedding();
    const section = screen.getByRole('region', { name: /Mes prestataires/ });
    const wax = within(section).getByRole('link', { name: 'Wax & Wedding Déco' });
    expect(wax).toHaveAttribute('href', '/prestataires/wax-and-wedding-deco');
    const card = wax.closest('li')!;
    // « Ajouté » ressemblait à un bouton « + Ajouter » : plus de badge pour ce statut.
    expect(card).not.toHaveTextContent('Ajouté');
    // Les autres statuts restent affichés.
    const saveurs = within(section).getByRole('link', { name: 'Saveurs de Dakar' }).closest('li')!;
    expect(saveurs).toHaveTextContent('Devis demandé');
    // Retirer ne passe pas par le lien de la carte (pas de navigation au clic sur la croix).
    const remove = within(card).getByRole('button', { name: 'Retirer Wax & Wedding Déco' });
    expect(wax.contains(remove)).toBe(false);
  });

  it('« À trouver » : les prestations souhaitées sans prestataire, vers la recherche pour l’événement', async () => {
    await showWedding();
    const section = screen.getByRole('region', { name: 'À trouver' });
    expect(
      within(section)
        .getAllByRole('link', { name: /^Chercher/ })
        .map((a) => a.getAttribute('aria-label')),
    ).toEqual([
      'Chercher : Organisation & lieux',
      'Chercher : Mode & tenues',
      'Chercher : Beauté & soins',
    ]);
    const wedding = mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')!;
    expect(
      within(section).getByRole('link', { name: 'Chercher : Beauté & soins' }),
    ).toHaveAttribute('href', eventSearchUrl(wedding, 'beaute-soins'));
    // « Ajouter un prestataire » : la même recherche, sans famille (plus de page /ajouter).
    for (const link of screen.getAllByRole('link', { name: 'Ajouter un prestataire' })) {
      expect(link).toHaveAttribute('href', eventSearchUrl(wedding));
    }
  });

  it('retirer un prestataire : confirmation, seule l’association disparaît', async () => {
    await showWedding();
    const requests = mockDb.data.quoteRequests.length;
    await userEvent.click(screen.getByRole('button', { name: 'Retirer Saveurs de Dakar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Retirer le prestataire ?' });
    expect(dialog).toHaveTextContent('« Saveurs de Dakar »');
    // Déjà contacté : on prévient que la demande reste dans « Mes demandes ».
    expect(dialog).toHaveTextContent('Sa demande de devis reste dans « Mes demandes »');
    expect(within(dialog).getByRole('button', { name: 'Annuler' })).toHaveFocus();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Retirer' }));

    expect(await screen.findByText('Prestataire retiré')).toBeVisible();
    expect(linksOf('evt-mariage-aissatou')).toHaveLength(3);
    expect(mockDb.data.quoteRequests.length).toBe(requests);
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /Mes prestataires/ })).toHaveTextContent(
        'Mes prestataires (3)',
      ),
    );
    // Plus de prestataire de la famille Traiteur : elle revient dans « À trouver ».
    expect(
      await screen.findByRole('link', { name: 'Chercher : Traiteur & boissons' }),
    ).toBeVisible();
  });

  it('retenir un prestataire après son devis (pas une réservation)', async () => {
    await showWedding();
    const akwaba = screen.getByRole('link', { name: 'Compagnie Akwaba' }).closest('li')!;
    await userEvent.click(within(akwaba).getByRole('button', { name: 'Retenir' }));
    expect(await screen.findByText('Prestataire retenu')).toBeVisible();
    await waitFor(() => expect(akwaba).toHaveTextContent('Retenu'));
    expect(
      linksOf('evt-mariage-aissatou').find((l) => l.providerId === providerId('compagnie-akwaba'))!
        .retained,
    ).toBe(true);
    expect(
      mockDb.data.bookings.some(
        (b) => b.clientId === 'user-aissatou' && b.providerId === providerId('compagnie-akwaba'),
      ),
    ).toBe(false);
  });
});

describe('Mon événement : menu « Options »', () => {
  it('supprimer puis « Annuler » restaure l’événement et ses prestataires', async () => {
    const { router } = await showWedding();
    await userEvent.click(screen.getByRole('button', { name: 'Options' }));
    expect(screen.getByRole('menuitem', { name: 'Modifier l’événement' })).toHaveAttribute(
      'href',
      `${WEDDING}/modifier`,
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Supprimer l’événement' }));
    const dialog = await screen.findByRole('dialog', { name: 'Supprimer l’événement ?' });
    expect(dialog).toHaveTextContent('Les comptes des prestataires ne sont pas supprimés.');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
    expect(await screen.findByText('Événement supprimé')).toBeVisible();
    const list = await screen.findByRole('list', { name: 'Mes événements' });
    await waitFor(() => expect(within(list).getAllByTestId('event-card')).toHaveLength(3));
    expect(list).not.toHaveTextContent('Mariage de Aïssatou');

    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(await screen.findByText('Événement restauré')).toBeVisible();
    await waitFor(() =>
      expect(
        within(screen.getByRole('list', { name: 'Mes événements' })).getAllByTestId('event-card'),
      ).toHaveLength(4),
    );
    expect(linksOf('evt-mariage-aissatou')).toHaveLength(4);
  });

  it('événement d’un autre client : page introuvable', async () => {
    renderRoute(WEDDING, { as: 'user-ibrahim' });
    expect(await screen.findByRole('heading', { name: /introuvable|n’existe pas/i })).toBeVisible();
  });
});
