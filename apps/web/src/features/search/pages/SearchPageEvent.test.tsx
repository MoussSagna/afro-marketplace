import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { eventSearchUrl } from '@/features/events/lib/eventSearch';
import { renderRoute } from '@/test/renderRoute';

/**
 * La recherche « pour un événement » (`/recherche?evenement=<id>&…`) : bandeau « Pour : … », bouton
 * « Ajouter » sur chaque carte, contexte gardé quand on change de filtre et sur la fiche prestataire.
 */
const WEDDING_ID = 'evt-mariage-aissatou';
const wedding = () => mockDb.data.events.find((e) => e.id === WEDDING_ID)!;
const weddingSearch = (group?: string) => eventSearchUrl(wedding(), group);
const providerId = (slug: string) => mockDb.data.providers.find((p) => p.slug === slug)!.id;
const inWedding = (slug: string) =>
  mockDb.data.eventProviders.some(
    (l) => l.eventId === WEDDING_ID && l.providerId === providerId(slug),
  );

/** Le titre d'un toast (le bouton de la fiche peut porter le même texte). */
const toastTitle = (text: string) => screen.findByText(text, { selector: '[role="status"] p' });
const banner = () => screen.findByRole('region', { name: 'Recherche pour un événement' });
/** La carte (article) d'un prestataire dans les résultats. */
async function card(name: string) {
  const results = await screen.findByRole('region', { name: 'Résultats' });
  const title = await within(results).findByRole('heading', { level: 3, name: new RegExp(name) });
  return title.closest('article')!;
}

describe('Recherche « pour un événement »', () => {
  it('bandeau « Pour : nom · date », lien « Retour à l’événement »', async () => {
    renderRoute(weddingSearch(), { as: 'user-aissatou' });
    const region = await banner();
    expect(region).toHaveTextContent('Pour : Mariage de Aïssatou ·');
    expect(within(region).getByRole('link', { name: 'Retour à l’événement' })).toHaveAttribute(
      'href',
      `/evenements/${WEDDING_ID}`,
    );
    // Les filtres de l'événement : ville et date.
    expect(await screen.findByText('7 prestataires')).toBeInTheDocument();
  });

  it('« Ajouter » sur une carte : ajouté sans quitter la page, toast, puis « Ajouté »', async () => {
    const { router } = renderRoute(weddingSearch('organisation-lieux'), { as: 'user-aissatou' });
    await banner();
    const jourJ = await card('Jour J by Mariama');
    // Le cœur des favoris reste sur la carte.
    expect(within(jourJ).getByRole('button', { name: 'Favori : Jour J by Mariama' })).toBeVisible();

    await userEvent.click(
      within(jourJ).getByRole('button', {
        name: 'Ajouter Jour J by Mariama à Mariage de Aïssatou',
      }),
    );
    expect(await toastTitle('Ajouté à Mariage de Aïssatou')).toBeVisible();
    expect(inWedding('jour-j-by-mariama')).toBe(true);
    expect(
      await within(jourJ).findByRole('button', {
        name: 'Jour J by Mariama est dans Mariage de Aïssatou',
      }),
    ).toBeDisabled();
    expect(router.state.location.pathname).toBe('/recherche');

    // « Voir l'événement » dans le toast.
    await userEvent.click(screen.getByRole('button', { name: 'Voir l’événement' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(`/evenements/${WEDDING_ID}`));
  });

  it('un prestataire déjà dans l’événement affiche « Ajouté »', async () => {
    renderRoute(weddingSearch(), { as: 'user-aissatou' });
    await banner();
    const saveurs = await card('Saveurs de Dakar');
    const added = within(saveurs).getByRole('button', {
      name: 'Saveurs de Dakar est dans Mariage de Aïssatou',
    });
    expect(added).toBeDisabled();
    expect(added).toHaveTextContent('Ajouté');
  });

  it('le contexte reste quand on change de filtre (tri, effacer les filtres)', async () => {
    const { router } = renderRoute(weddingSearch(), { as: 'user-aissatou' });
    await banner();
    await userEvent.selectOptions(screen.getByLabelText('Trier par'), 'rating');
    await waitFor(() => expect(router.state.location.search).toContain('tri=note'));
    expect(new URLSearchParams(router.state.location.search).get('evenement')).toBe(WEDDING_ID);
    expect(await banner()).toBeVisible();

    await userEvent.click(screen.getAllByRole('button', { name: 'Tout effacer' })[0]!);
    await waitFor(() => expect(router.state.location.search).toBe(`?evenement=${WEDDING_ID}`));
    expect(await banner()).toBeVisible();
  });

  it('la croix quitte le mode événement : plus de bandeau ni de bouton « Ajouter »', async () => {
    const { router } = renderRoute(weddingSearch(), { as: 'user-aissatou' });
    await userEvent.click(
      within(await banner()).getByRole('button', { name: 'Quitter le mode événement' }),
    );
    await waitFor(() => expect(router.state.location.search).not.toContain('evenement'));
    expect(new URLSearchParams(router.state.location.search).get('ville')).toBe('Paris');
    expect(screen.queryByRole('region', { name: 'Recherche pour un événement' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Ajouter / })).toBeNull();
  });

  it('la fiche ouverte depuis une carte garde le contexte (?evenement=)', async () => {
    renderRoute(weddingSearch(), { as: 'user-aissatou' });
    await banner();
    const jourJ = await card('Jour J by Mariama');
    expect(within(jourJ).getByRole('link', { name: 'Jour J by Mariama' })).toHaveAttribute(
      'href',
      `/prestataires/jour-j-by-mariama?evenement=${WEDDING_ID}`,
    );
  });

  it('événement introuvable : la recherche marche normalement, sans erreur', async () => {
    renderRoute('/recherche?evenement=evt-inconnu&ville=Paris', { as: 'user-aissatou' });
    await card('Saveurs de Dakar');
    expect(screen.queryByRole('region', { name: 'Recherche pour un événement' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Ajouter / })).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('visiteur non connecté ou compte prestataire : pas de contexte', async () => {
    const visitor = renderRoute(weddingSearch());
    await card('Saveurs de Dakar');
    expect(screen.queryByRole('region', { name: 'Recherche pour un événement' })).toBeNull();
    visitor.unmount();

    // Un compte prestataire n'a pas la recherche (renvoyé sur /pro) : jamais de contexte.
    const provider = renderRoute(weddingSearch(), { as: 'user-saveurs-de-dakar' });
    await waitFor(() => expect(provider.router.state.location.pathname).toMatch(/^\/pro/));
    expect(screen.queryByRole('region', { name: 'Recherche pour un événement' })).toBeNull();
  });

  it('régression : la recherche sans contexte n’a ni bandeau ni bouton « Ajouter »', async () => {
    renderRoute('/recherche?ville=Paris', { as: 'user-aissatou' });
    const saveurs = await card('Saveurs de Dakar');
    expect(screen.queryByRole('region', { name: 'Recherche pour un événement' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Ajouter / })).toBeNull();
    expect(within(saveurs).getByRole('link', { name: 'Saveurs de Dakar' })).toHaveAttribute(
      'href',
      '/prestataires/saveurs-de-dakar',
    );
  });
});

describe('Fiche prestataire « pour un événement »', () => {
  it('« Ajouter à <événement> » en un clic ; « Autre événement… » ouvre la fenêtre', async () => {
    renderRoute(`/prestataires/jour-j-by-mariama?evenement=${WEDDING_ID}`, { as: 'user-aissatou' });
    const contact = await screen.findByTestId('profile-contact');
    const add = await within(contact).findByRole('button', {
      name: 'Ajouter Jour J by Mariama à Mariage de Aïssatou',
    });
    expect(add).toHaveTextContent('Ajouter à Mariage de Aïssatou');
    // 21/12/2026 : même style que « Afficher le numéro » (contour bordeaux), plus la pilule orangée des cartes.
    expect(add).not.toHaveClass('bg-cta');
    expect(add).toHaveClass('border-primary/30', 'text-primary', 'h-12');
    await userEvent.click(add);
    expect(await toastTitle('Ajouté à Mariage de Aïssatou')).toBeVisible();
    expect(inWedding('jour-j-by-mariama')).toBe(true);
    expect(
      await within(contact).findByRole('button', {
        name: 'Jour J by Mariama est dans Mariage de Aïssatou',
      }),
    ).toHaveTextContent('Ajouté à Mariage de Aïssatou');

    await userEvent.click(within(contact).getByRole('button', { name: 'Autre événement…' }));
    const dialog = await screen.findByRole('dialog', { name: 'Ajouter à un événement' });
    expect(await within(dialog).findByRole('list', { name: 'Mes événements' })).toBeVisible();
  });

  it('sans contexte : le bouton habituel « Ajouter à un événement »', async () => {
    renderRoute('/prestataires/jour-j-by-mariama', { as: 'user-aissatou' });
    const contact = await screen.findByTestId('profile-contact');
    expect(
      await within(contact).findByRole('button', { name: 'Ajouter à un événement' }),
    ).toBeVisible();
    expect(within(contact).queryByRole('button', { name: 'Autre événement…' })).toBeNull();
  });
});

describe('Ancienne adresse /evenements/:id/ajouter', () => {
  it('redirige vers la recherche « pour cet événement », en gardant ?categorie=', async () => {
    const { router } = renderRoute(
      `/evenements/${WEDDING_ID}/ajouter?categorie=traiteur-boissons`,
      {
        as: 'user-aissatou',
      },
    );
    await waitFor(() => expect(router.state.location.pathname).toBe('/recherche'));
    expect(`${router.state.location.pathname}${router.state.location.search}`).toBe(
      weddingSearch('traiteur-boissons'),
    );
    expect(await banner()).toBeInTheDocument();
    // Remplacée dans l'historique : « Retour » ne revient pas sur l'ancienne adresse.
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('sans catégorie', async () => {
    const { router } = renderRoute(`/evenements/${WEDDING_ID}/ajouter`, { as: 'user-aissatou' });
    await waitFor(() => expect(router.state.location.pathname).toBe('/recherche'));
    expect(router.state.location.search).toBe(weddingSearch().split('/recherche')[1]);
  });

  it('événement introuvable : la recherche simple, avec la catégorie', async () => {
    const { router } = renderRoute('/evenements/evt-inconnu/ajouter?categorie=beaute-soins', {
      as: 'user-aissatou',
    });
    await waitFor(() => expect(router.state.location.pathname).toBe('/recherche'));
    expect(router.state.location.search).toBe('?categorie=beaute-soins');
  });
});
