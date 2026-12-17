import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

/**
 * Onglet « Invités » de « Mon événement » (PR 2, ordinateur). Démo : 14 invités sur le mariage
 * d'Aïssatou (8 confirmés, 4 en attente, 2 déclinés ; 17 personnes attendues dont 4 enfants).
 */
const EVENT_ID = 'evt-mariage-aissatou';
const URL = `/evenements/${EVENT_ID}?onglet=invites`;
const guestsInDb = () => mockDb.data.eventGuests.filter((g) => g.eventId === EVENT_ID);

async function showGuests() {
  const user = userEvent.setup();
  const result = renderRoute(URL, { as: 'user-aissatou' });
  await screen.findAllByTestId('guest-row');
  return { user, ...result };
}

const rows = () => screen.getAllByTestId('guest-row');
const rowOf = (name: string) => rows().find((row) => within(row).queryByText(name))!;
const tile = (label: RegExp) =>
  within(screen.getByRole('region', { name: 'Indicateurs des invités' })).getByRole('button', {
    name: label,
  });
const expected = () => screen.getByTestId('expected-people');
const panel = () => screen.getByRole('complementary', { name: /invité/ });
const field = (name: RegExp) => within(panel()).getByRole('textbox', { name });

describe('Invités : liste et statistiques', () => {
  it('14 invités, triés par nom ; les 4 indicateurs et les personnes attendues', async () => {
    await showGuests();
    expect(rows()).toHaveLength(14);
    expect(rows()[0]).toHaveTextContent('Mariama Bah');
    expect(tile(/14\s*Invités enregistrés/)).toHaveTextContent('27 personnes au total');
    expect(tile(/8\s*Confirmés/)).toHaveTextContent('17 personnes');
    expect(tile(/4\s*En attente/)).toHaveTextContent('7 personnes');
    expect(tile(/2\s*Déclinés/)).toHaveTextContent('3 personnes');
    expect(expected()).toHaveTextContent('17 personnes attendues');
    expect(expected()).toHaveTextContent('dont 4 enfants');
    expect(screen.getByRole('region', { name: 'Indicateurs des invités' })).toHaveTextContent(
      '150 invités prévus à la création',
    );
    expect(screen.getByRole('tab', { name: /^Invités\s*\(14\)$/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('chargement puis erreur, « Réessayer » relance', async () => {
    let fail = true;
    server.use(
      http.get('*/api/events/:id/guests', () =>
        fail ? HttpResponse.json({ message: 'Panne' }, { status: 500 }) : undefined,
      ),
    );
    const user = userEvent.setup();
    renderRoute(URL, { as: 'user-aissatou' });
    const retry = await screen.findByRole('button', { name: 'Réessayer' });
    fail = false;
    await user.click(retry);
    expect(await screen.findAllByTestId('guest-row')).toHaveLength(14);
  });

  it('pendant le chargement : la forme de l’onglet', async () => {
    server.use(http.get('*/api/events/:id/guests', () => delay('infinite')));
    renderRoute(URL, { as: 'user-aissatou' });
    expect(await screen.findByRole('status', { name: 'Chargement des invités' })).toBeVisible();
    expect(screen.queryByTestId('guest-row')).not.toBeInTheDocument();
  });

  it('liste vide : message et formulaire d’ajout', async () => {
    mockDb.update((data) => {
      data.eventGuests = data.eventGuests.filter((g) => g.eventId !== EVENT_ID);
    });
    renderRoute(URL, { as: 'user-aissatou' });
    expect(await screen.findByText('Ta liste d’invités est vide')).toBeVisible();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ajouter l’invité/ })).toBeVisible();
  });
});

describe('Invités : recherche, filtres, tri', () => {
  it('recherche par nom sans accents, par e-mail, par téléphone ; aucun résultat puis effacer', async () => {
    const { user } = await showGuests();
    const search = screen.getByRole('searchbox', { name: 'Rechercher un invité' });
    await user.type(search, 'sekou');
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent('Sékou Camara');

    await user.clear(search);
    await user.type(search, '06 12 34');
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent('Aminata Diop');

    await user.clear(search);
    await user.type(search, 'zzz');
    expect(screen.getByText('Aucun invité ne correspond')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Effacer la recherche et les filtres' }));
    expect(rows()).toHaveLength(14);
  });

  it('filtre par réponse (puces ou indicateurs) et par groupe ; tri par réponse', async () => {
    const { user } = await showGuests();
    const chips = screen.getByRole('group', { name: 'Filtrer par réponse' });
    await user.click(within(chips).getByRole('button', { name: /^Déclinés/ }));
    expect(rows()).toHaveLength(2);
    expect(tile(/2\s*Déclinés/)).toHaveAttribute('aria-pressed', 'true');

    await user.click(tile(/8\s*Confirmés/));
    expect(rows()).toHaveLength(8);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Groupe' }), 'Famille Ndiaye');
    expect(rows().length).toBeGreaterThan(0);
    for (const row of rows()) expect(row).toHaveTextContent('Famille Ndiaye');

    await user.click(within(chips).getByRole('button', { name: /^Tous/ }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Groupe' }), '');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Trier par' }), 'status');
    expect(rows()[0]).toHaveTextContent('En attente');
    expect(rows().at(-1)).toHaveTextContent('Décliné');
  });
});

describe('Invités : ajouter, modifier, supprimer', () => {
  it('ajoute un invité : la ligne et les chiffres se mettent à jour, le formulaire se vide', async () => {
    const { user } = await showGuests();
    await user.type(field(/^Prénom/), 'Binta');
    await user.type(field(/^Nom/), 'Sall');
    await user.type(field(/^E-mail/), 'binta.sall@example.fr');
    await user.click(within(panel()).getByRole('button', { name: 'Accompagnants : un de plus' }));
    await user.click(within(panel()).getByRole('radio', { name: /Confirmé/ }));
    await user.click(within(panel()).getByRole('button', { name: /Ajouter l’invité/ }));

    expect(await screen.findByText('Invité ajouté')).toBeVisible();
    expect(rowOf('Binta Sall')).toHaveTextContent('Confirmé');
    expect(tile(/15\s*Invités enregistrés/)).toBeVisible();
    expect(expected()).toHaveTextContent('19 personnes attendues');
    expect(screen.getByRole('tab', { name: /^Invités\s*\(15\)$/ })).toBeVisible();
    expect(field(/^Prénom/)).toHaveValue('');
    expect(guestsInDb().find((g) => g.lastName === 'Sall')).toMatchObject({
      email: 'binta.sall@example.fr',
      companions: 1,
      status: 'confirmed',
    });
  });

  it('champs obligatoires et e-mail invalide : messages sous les champs, rien d’envoyé', async () => {
    const { user } = await showGuests();
    await user.type(field(/^E-mail/), 'pas-un-mail');
    await user.click(within(panel()).getByRole('button', { name: /Ajouter l’invité/ }));
    expect(
      await within(panel()).findAllByText(/./, { selector: '[data-slot="form-message"]' }),
    ).not.toHaveLength(0);
    expect(field(/^Prénom/)).toHaveAttribute('aria-invalid', 'true');
    expect(field(/^E-mail/)).toHaveAttribute('aria-invalid', 'true');
    expect(guestsInDb()).toHaveLength(14);
  });

  it('doublons : même e-mail ou même téléphone bloqués ; même nom = avertissement puis « Ajouter quand même »', async () => {
    const { user } = await showGuests();
    await user.type(field(/^Prénom/), 'Aminata');
    await user.type(field(/^Nom/), 'Diop');
    await user.type(field(/^E-mail/), 'AMINATA.DIOP@gmail.com');
    await user.click(within(panel()).getByRole('button', { name: /Ajouter l’invité/ }));
    expect(
      await within(panel()).findByText(/Cette adresse est déjà celle de Aminata Diop/),
    ).toBeVisible();

    await user.clear(field(/^E-mail/));
    await user.type(field(/^Téléphone/), '+33 6 12 34 56 78');
    await user.click(within(panel()).getByRole('button', { name: /Ajouter l’invité/ }));
    expect(
      await within(panel()).findByText(/Ce numéro est déjà celui de Aminata Diop/),
    ).toBeVisible();

    await user.clear(field(/^Téléphone/));
    await user.click(within(panel()).getByRole('button', { name: /Ajouter l’invité/ }));
    expect(await within(panel()).findByRole('alert')).toHaveTextContent(
      'Aminata Diop est déjà dans ta liste',
    );
    await user.click(within(panel()).getByRole('button', { name: 'Ajouter quand même' }));
    await waitFor(() => expect(rows()).toHaveLength(15));
    expect(guestsInDb().filter((g) => g.lastName === 'Diop')).toHaveLength(2);
  });

  it('modifie un invité dans le panneau, puis change sa réponse depuis la liste', async () => {
    const { user } = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Modifier Mariama Bah' }));
    expect(within(panel()).getByRole('heading', { name: 'Modifier l’invité' })).toBeVisible();
    expect(field(/^Prénom/)).toHaveValue('Mariama');
    const group = within(panel()).getByRole('combobox', { name: /^Groupe/ });
    await user.clear(group);
    await user.type(group, 'Voisins');
    await user.click(within(panel()).getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Invité modifié')).toBeVisible();
    expect(rowOf('Mariama Bah')).toHaveTextContent('Voisins');
    expect(within(panel()).getByRole('heading', { name: 'Ajouter un invité' })).toBeVisible();

    await user.click(
      within(rowOf('Mariama Bah')).getByRole('button', { name: /^Réponse de Mariama Bah/ }),
    );
    await user.click(await screen.findByRole('menuitem', { name: /Décliné/ }));
    expect(await screen.findByText('Réponse enregistrée')).toBeVisible();
    await waitFor(() => expect(tile(/3\s*Déclinés/)).toBeVisible());
    expect(guestsInDb().find((g) => g.lastName === 'Bah')).toMatchObject({
      group: 'Voisins',
      status: 'declined',
    });
  });

  it('supprime un invité après confirmation (annuler ne supprime rien)', async () => {
    const { user } = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Supprimer Aminata Diop' }));
    let dialog = await screen.findByRole('dialog', { name: 'Supprimer l’invité ?' });
    expect(dialog).toHaveTextContent('Ses accompagnants et ses enfants ne seront plus comptés');
    await user.click(within(dialog).getByRole('button', { name: 'Annuler' }));
    expect(guestsInDb()).toHaveLength(14);

    await user.click(screen.getByRole('button', { name: 'Supprimer Aminata Diop' }));
    dialog = await screen.findByRole('dialog', { name: 'Supprimer l’invité ?' });
    await user.click(within(dialog).getByRole('button', { name: 'Supprimer' }));
    expect(await screen.findByText('Invité supprimé')).toBeVisible();
    expect(rows()).toHaveLength(13);
    expect(expected()).toHaveTextContent('13 personnes attendues');
    expect(guestsInDb().some((g) => g.lastName === 'Diop')).toBe(false);
  });
});
