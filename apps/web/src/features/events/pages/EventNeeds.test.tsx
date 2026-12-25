import { mockDb } from '@afro/common/mocks';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/**
 * « Publier un besoin », côté client (PR 2). Démo : le mariage d'Aïssatou a un besoin de DJ ouvert, avec deux
 * propositions (DJ Makossa Vibes, 550 € ; Afro Beats by Kofi, 450 €, la plus récente).
 */
const WEDDING_ID = 'evt-mariage-aissatou';
const WEDDING = `/evenements/${WEDDING_ID}`;
const DJ_NEED = `${WEDDING}/besoins/need-dj-mariage`;
const as = 'user-aissatou';

const need = () => mockDb.data.eventNeeds.find((n) => n.id === 'need-dj-mariage')!;
const normalize = (text: string | null | undefined) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ');
const toastTitle = (text: string) => screen.findByText(text, { selector: '[role="status"] p' });

/** Rend le mariage « passé » (hier). */
function moveWeddingToThePast() {
  const yesterday = new Date(mockDb.now().getTime() - 86_400_000).toISOString().slice(0, 10);
  mockDb.update((data) => {
    data.events.find((e) => e.id === WEDDING_ID)!.date = yesterday;
  });
}

describe('« Mon événement » : besoins publiés et « À trouver »', () => {
  it('le besoin, sa date limite, ses propositions ; sa famille n’est plus « à trouver »', async () => {
    renderRoute(`${WEDDING}?onglet=prestataires`, { as });
    const needs = await screen.findByRole('region', { name: 'Mes besoins publiés (1)' });
    expect(needs).toHaveTextContent('DJ afro pour notre soirée de mariage');
    expect(needs).toHaveTextContent(/Jusqu’au \d+/);
    expect(needs).toHaveTextContent('2 propositions');
    expect(within(needs).getByRole('link', { name: /^Voir : DJ afro/ })).toHaveAttribute(
      'href',
      DJ_NEED,
    );
    const toFind = await screen.findByRole('region', { name: 'À trouver' });
    expect(toFind).not.toHaveTextContent('Musique & animation');
    expect(
      within(toFind).getByRole('link', { name: 'Publier un besoin : Beauté & soins' }),
    ).toHaveAttribute('href', `${WEDDING}/besoins/nouveau?prestation=beaute-soins`);
  });

  it('événement passé : on ne publie plus', async () => {
    moveWeddingToThePast();
    renderRoute(`${WEDDING}?onglet=prestataires`, { as });
    const toFind = await screen.findByRole('region', { name: 'À trouver' });
    expect(within(toFind).getAllByRole('link', { name: /^Chercher/ }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: /^Publier un besoin/ })).toBeNull();
  });
});

describe('« Publier un besoin »', () => {
  const nameOf = (slug: string) => mockDb.data.categories.find((c) => c.slug === slug)!;

  it('depuis « À trouver » : famille déjà choisie, aperçu en direct, publié, retour à l’événement', async () => {
    const { router } = renderRoute(`${WEDDING}?onglet=prestataires`, { as });
    await userEvent.click(
      await screen.findByRole('link', { name: 'Publier un besoin : Beauté & soins' }),
    );
    const choices = await screen.findByRole('group', { name: 'Que cherches-tu ?' });
    const beauty = nameOf('beaute-soins');
    const first = mockDb.data.categories.find((c) => c.parentId === beauty.id)!;
    await userEvent.click(within(choices).getByRole('button', { name: first.name }));
    await userEvent.type(screen.getByLabelText('Titre'), 'Coiffure de la mariée');
    await userEvent.type(
      screen.getByLabelText('Décris ton besoin'),
      'Un chignon et des tresses, appelle le 06 12 34 56 78.',
    );
    await userEvent.type(screen.getByLabelText('Budget minimum (€)'), '100');
    await userEvent.type(screen.getByLabelText('Budget maximum (€)'), '250');

    // L'aperçu : ce que voit un prestataire, sans le nom complet, le nombre d'invités ni le téléphone.
    const preview = screen.getByRole('complementary', { name: /Ce que verront/ });
    expect(normalize(preview.textContent)).toContain('100 à 250 €');
    expect(preview).toHaveTextContent('Coiffure de la mariée');
    expect(preview).toHaveTextContent('Mariage, 100 à 200 invités');
    expect(preview).toHaveTextContent('Aïssatou N.');
    expect(preview).not.toHaveTextContent('06 12 34 56 78');
    await userEvent.click(
      screen.getByRole('switch', { name: 'Montrer le budget aux prestataires' }),
    );
    expect(preview).toHaveTextContent('Budget non affiché');

    await userEvent.click(within(preview).getByRole('button', { name: 'Publier mon besoin' }));
    expect(await toastTitle('Ton besoin est en ligne')).toBeVisible();
    await waitFor(() => expect(router.state.location.pathname).toBe(WEDDING));
    expect(router.state.historyAction).toBe('POP');
    expect(
      await screen.findByRole('region', { name: 'Mes besoins publiés (2)' }),
    ).toHaveTextContent('En attente de propositions');
    expect(mockDb.data.eventNeeds.at(-1)).toMatchObject({
      eventId: WEDDING_ID,
      categoryId: first.id,
      title: 'Coiffure de la mariée',
      budgetMin: 10_000,
      budgetMax: 25_000,
      showBudget: false,
      // Le centre de Paris (API Géo) : pour trouver les prestataires qui se déplacent jusque-là.
      location: { lat: 48.8534, lng: 2.3488 },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Voir' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Coiffure de la mariée' }),
    ).toBeVisible();
    expect(await screen.findByText('Pas encore de proposition')).toBeVisible();
  });

  it('champs mal remplis : un message sous chacun, rien n’est envoyé', async () => {
    renderRoute(`${WEDDING}/besoins/nouveau`, { as });
    await userEvent.type(await screen.findByLabelText('Budget minimum (€)'), 'beaucoup');
    const count = mockDb.data.eventNeeds.length;
    await userEvent.click(screen.getByRole('button', { name: 'Publier mon besoin' }));
    expect(await screen.findByText('Choisis ce que tu cherches')).toBeVisible();
    expect(screen.getByText(/^Donne un titre/)).toBeVisible();
    expect(screen.getByText(/^Décris ton besoin \(/)).toBeVisible();
    expect(screen.getByText(/^Montant invalide/)).toBeVisible();
    expect(mockDb.data.eventNeeds).toHaveLength(count);
  });

  it('sans prestation dans l’adresse : la famille d’abord, et on peut en changer', async () => {
    renderRoute(`${WEDDING}/besoins/nouveau`, { as });
    await userEvent.click(await screen.findByRole('button', { name: 'Photo & vidéo' }));
    expect(screen.queryByRole('button', { name: 'Musique & animation' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Autre prestation' }));
    expect(screen.getByRole('button', { name: 'Musique & animation' })).toBeVisible();
  });

  it('refus du serveur (trop de besoins ouverts) : son message, la saisie reste', async () => {
    mockDb.update((data) => {
      for (let i = 0; i < 10; i++) data.eventNeeds.push({ ...need(), id: `need-extra-${i}` });
    });
    renderRoute(`${WEDDING}/besoins/nouveau?prestation=dj`, { as });
    const title = await screen.findByLabelText('Titre');
    fireEvent.change(title, { target: { value: 'Un autre DJ' } });
    fireEvent.change(screen.getByLabelText('Décris ton besoin'), {
      target: { value: 'Un deuxième DJ pour le lendemain.' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Publier mon besoin' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('10 besoins ouverts maximum');
    expect(title).toHaveValue('Un autre DJ');
  });

  it('événement passé : un message à la place du formulaire', async () => {
    moveWeddingToThePast();
    renderRoute(`${WEDDING}/besoins/nouveau`, { as });
    expect(await screen.findByText(/Cet événement est passé/)).toBeVisible();
    expect(screen.queryByLabelText('Titre')).toBeNull();
  });
});

describe('Un besoin et ses propositions', () => {
  const names = () =>
    within(screen.getByRole('list', { name: 'Propositions reçues' }))
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent);

  it('propositions triées, « Demander le devis » repris de l’événement', async () => {
    renderRoute(DJ_NEED, { as });
    expect(await screen.findByRole('heading', { name: '2 propositions' })).toBeVisible();
    expect(names()).toEqual(['Afro Beats by Kofi', 'DJ Makossa Vibes']);
    await userEvent.selectOptions(screen.getByLabelText('Trier les propositions'), 'rating');
    expect(names()).toEqual(['DJ Makossa Vibes', 'Afro Beats by Kofi']);
    expect(
      screen.getByRole('link', { name: 'Demander le devis à DJ Makossa Vibes' }),
    ).toHaveAttribute('href', `/prestataires/dj-makossa-vibes/demande?evenement=${WEDDING_ID}`);
  });

  it('devis déjà demandé : le statut et la demande, plus de « Décliner »', async () => {
    // Le lien d'un prestataire à qui Aïssatou a déjà demandé un devis, donné à DJ Makossa Vibes.
    const makossa = mockDb.data.providers.find((p) => p.slug === 'dj-makossa-vibes')!;
    mockDb.update((data) => {
      const link = data.eventProviders.find((l) => l.eventId === WEDDING_ID && l.quoteRequestId)!;
      link.providerId = makossa.id;
    });
    renderRoute(DJ_NEED, { as });
    expect(await screen.findByRole('link', { name: 'Voir la demande' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/espace\/demandes\//),
    );
    expect(screen.queryByRole('link', { name: 'Demander le devis à DJ Makossa Vibes' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Décliner.*Makossa/ })).toBeNull();
  });

  it('décliner, après confirmation', async () => {
    renderRoute(DJ_NEED, { as });
    await userEvent.click(
      await screen.findByRole('button', { name: 'Décliner la proposition de Afro Beats by Kofi' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Décliner la proposition ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Décliner' }));
    expect(await screen.findByRole('heading', { name: '1 proposition' })).toBeVisible();
    expect(names()).toEqual(['DJ Makossa Vibes']);
  });

  it('fermer le besoin : il reste lisible, mais ne se modifie plus', async () => {
    const { router } = renderRoute(DJ_NEED, { as });
    await userEvent.click(
      await screen.findByRole('button', { name: 'J’ai trouvé, fermer ce besoin' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Fermer ce besoin ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer le besoin' }));
    expect(await toastTitle('Besoin fermé')).toBeVisible();
    expect(need().status).toBe('closed');
    await waitFor(() =>
      expect(screen.queryByRole('link', { name: 'Modifier le besoin' })).toBeNull(),
    );
    expect(await screen.findByRole('heading', { name: '2 propositions' })).toBeVisible();
    await router.navigate(`${DJ_NEED}/modifier`);
    expect(await screen.findByRole('heading', { name: /introuvable|n’existe pas/i })).toBeVisible();
  });

  it('besoin pourvu : « Pourvu » partout, plus rien à demander ni à décliner', async () => {
    mockDb.update(() => {
      need().status = 'filled';
    });
    const { unmount } = renderRoute(DJ_NEED, { as });
    const list = await screen.findByRole('list', { name: 'Propositions reçues' });
    expect(screen.getByText('Pourvu')).toBeVisible();
    expect(within(list).queryByRole('link', { name: /^Demander le devis/ })).toBeNull();
    expect(within(list).queryByRole('button', { name: /^Décliner/ })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Modifier le besoin' })).toBeNull();
    unmount();
    renderRoute(`${WEDDING}?onglet=prestataires`, { as });
    expect(
      await screen.findByRole('region', { name: 'Mes besoins publiés (1)' }),
    ).toHaveTextContent('Pourvu');
  });

  it('modifier : pré-rempli, prestation bloquée dès qu’il y a une proposition', async () => {
    const { router } = renderRoute(`${DJ_NEED}/modifier`, { as });
    const title = await screen.findByLabelText('Titre');
    expect(title).toHaveValue('DJ afro pour notre soirée de mariage');
    expect(screen.getByLabelText('Budget minimum (€)')).toHaveValue('400');
    expect(screen.getByText(/Des prestataires ont déjà répondu/)).toBeVisible();
    await userEvent.clear(title);
    await userEvent.type(title, 'DJ zouk et mbalax');
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(DJ_NEED));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'DJ zouk et mbalax' }),
    ).toBeVisible();
  });

  it('besoin inconnu ou événement d’un autre compte : page introuvable', async () => {
    const { unmount } = renderRoute(`${WEDDING}/besoins/need-inconnu`, { as });
    expect(await screen.findByRole('heading', { name: /introuvable|n’existe pas/i })).toBeVisible();
    unmount();
    renderRoute(DJ_NEED, { as: 'user-ibrahim' });
    expect(await screen.findByRole('heading', { name: /introuvable|n’existe pas/i })).toBeVisible();
  });
});

describe('Recherche « pour un événement » sans résultat', () => {
  it('propose de publier un besoin, avec la prestation cherchée', async () => {
    renderRoute(`/recherche?evenement=${WEDDING_ID}&categorie=dj&ville=Paris&q=introuvable`, {
      as,
    });
    expect(await screen.findByText('Aucun prestataire ne correspond')).toBeVisible();
    expect(await screen.findByRole('link', { name: 'Publier un besoin' })).toHaveAttribute(
      'href',
      `${WEDDING}/besoins/nouveau?prestation=dj`,
    );
  });
});
