import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/**
 * Onglet « Invités » sur téléphone (PR 5a, 5b) : des cartes, la fiche d'un invité et le formulaire dans des
 * panneaux du bas, « Importer » et « Ajouter un invité » en bas de l'écran. Démo : les 14 invités du mariage
 * d'Aïssatou.
 */
simulatePhoneViewport();

const EVENT_ID = 'evt-mariage-aissatou';
const guestsInDb = () => mockDb.data.eventGuests.filter((g) => g.eventId === EVENT_ID);
const cards = () => screen.getAllByTestId('guest-card');

async function showGuests() {
  const user = userEvent.setup();
  renderRoute(`/evenements/${EVENT_ID}?onglet=invites`, { as: 'user-aissatou' });
  await screen.findAllByTestId('guest-card');
  return user;
}

describe('Invités sur téléphone', () => {
  it('des cartes à la place du tableau, et les deux actions en bas', async () => {
    await showGuests();
    expect(cards()).toHaveLength(14);
    expect(cards()[0]).toHaveTextContent('Mariama Bah');
    expect(screen.queryByTestId('guest-row')).not.toBeInTheDocument();
    expect(screen.queryByRole('complementary', { name: /invité/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Importer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajouter un invité' })).toBeInTheDocument();
    expect(screen.getByText('14 invités · Nom (A → Z)')).toBeInTheDocument();
  });

  it('la fiche : changer la réponse, puis modifier les informations', async () => {
    const user = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Fiche de Aminata Diop' }));
    const sheet = await screen.findByRole('dialog', { name: 'Aminata Diop' });
    expect(sheet).toHaveTextContent('aminata.diop@gmail.com');
    expect(within(sheet).getByRole('link', { name: /06 12 34 56 78/ })).toHaveAttribute(
      'href',
      'tel:0612345678',
    );

    await user.click(within(sheet).getByRole('button', { name: /Décliné/ }));
    await waitFor(() =>
      expect(guestsInDb().find((g) => g.email === 'aminata.diop@gmail.com')?.status).toBe(
        'declined',
      ),
    );
    expect(within(sheet).getByRole('button', { name: /Décliné/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(within(sheet).getByRole('button', { name: 'Modifier les informations' }));
    const form = await screen.findByRole('dialog', { name: 'Modifier l’invité' });
    const group = within(form).getByRole('combobox', { name: /^Groupe/ });
    await user.clear(group);
    await user.type(group, 'Amis');
    await user.click(within(form).getByRole('button', { name: 'Enregistrer' }));
    // Le panneau se ferme (vaul garde le contenu le temps de l'animation : on lit son état).
    await waitFor(() => expect(form).toHaveAttribute('data-state', 'closed'));
    expect(guestsInDb().find((g) => g.email === 'aminata.diop@gmail.com')?.group).toBe('Amis');
  });

  it('ajouter un invité depuis le bouton du bas', async () => {
    const user = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Ajouter un invité' }));
    const form = await screen.findByRole('dialog', { name: 'Ajouter un invité' });
    await user.type(within(form).getByRole('textbox', { name: /^Prénom/ }), 'Binta');
    await user.type(within(form).getByRole('textbox', { name: /^Nom/ }), 'Sall');
    await user.click(within(form).getByRole('button', { name: /Ajouter l’invité/ }));
    await waitFor(() => expect(cards()).toHaveLength(15));
    expect(form).toHaveAttribute('data-state', 'closed');
    expect(guestsInDb().some((g) => g.firstName === 'Binta')).toBe(true);
  });

  it('supprimer depuis la fiche, après confirmation', async () => {
    const user = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Fiche de Fatou Sow' }));
    const sheet = await screen.findByRole('dialog', { name: 'Fatou Sow' });
    await user.click(within(sheet).getByRole('button', { name: 'Supprimer l’invité' }));
    const confirm = await screen.findByRole('dialog', { name: 'Supprimer l’invité ?' });
    await user.click(within(confirm).getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => expect(cards()).toHaveLength(13));
    expect(guestsInDb().some((g) => g.firstName === 'Fatou' && g.lastName === 'Sow')).toBe(false);
  });

  it('les pastilles de réponse, puis le groupe et le tri dans « Trier et filtrer »', async () => {
    const user = await showGuests();
    const chips = screen.getByRole('group', { name: 'Filtrer par réponse' });
    await user.click(within(chips).getByRole('button', { name: /En attente/ }));
    expect(cards()).toHaveLength(4);
    expect(screen.getByText('4 invités sur 14 · Nom (A → Z)')).toBeInTheDocument();
    await user.click(within(chips).getByRole('button', { name: /Tous/ }));

    await user.click(screen.getByRole('button', { name: 'Trier et filtrer' }));
    const sheet = await screen.findByRole('dialog', { name: 'Trier et filtrer' });
    await user.selectOptions(within(sheet).getByRole('combobox', { name: 'Groupe' }), 'Amis');
    await user.selectOptions(
      within(sheet).getByRole('combobox', { name: 'Trier par' }),
      'Ajoutés récemment',
    );
    await user.click(within(sheet).getByRole('button', { name: 'Voir la liste' }));
    const amis = guestsInDb().filter((g) => g.group === 'Amis');
    expect(cards()).toHaveLength(amis.length);
    expect(
      screen.getByText(`${amis.length} invités sur 14 · Amis · Ajoutés récemment`),
    ).toBeInTheDocument();
    expect(
      // `hidden` : le temps que le panneau finisse de se fermer, le reste de la page est masqué.
      screen.getByRole('button', { name: 'Trier et filtrer (filtres actifs)', hidden: true }),
    ).toBeInTheDocument();
  });

  it('une longue liste arrive par paquets de 30', async () => {
    // Un invité de démo sans e-mail ni téléphone (les doublons sont refusés), recopié 40 fois.
    const { email: _email, phone: _phone, ...model } = guestsInDb()[0]!;
    for (let i = 0; i < 40; i++) {
      mockDb.data.eventGuests.push({
        ...model,
        id: `guest-extra-${i}`,
        firstName: `Zoé${i}`,
        lastName: 'Zinsou',
      });
    }
    const user = await showGuests();
    expect(cards()).toHaveLength(30);
    await user.click(screen.getByRole('button', { name: 'Voir 24 de plus (24 restants)' }));
    expect(cards()).toHaveLength(54);
    expect(screen.queryByRole('button', { name: /de plus/ })).not.toBeInTheDocument();
  });

  it('sélection : cocher, « Tout », réponse groupée puis suppression groupée', async () => {
    const user = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Sélectionner' }));
    expect(screen.getByText('Touche les invités à sélectionner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ajouter un invité' })).not.toBeInTheDocument();
    const bar = screen.getByRole('toolbar', { name: 'Actions sur les invités sélectionnés' });
    expect(within(bar).getByRole('button', { name: 'Supprimer' })).toBeDisabled();

    await user.click(screen.getByRole('checkbox', { name: 'Sélectionner Awa Coulibaly' }));
    await user.click(screen.getByRole('checkbox', { name: 'Sélectionner Fatou Sow' }));
    expect(screen.getByText('2 sélectionnés')).toBeInTheDocument();
    await user.click(within(bar).getByRole('button', { name: /Réponse/ }));
    await user.click(await screen.findByRole('menuitem', { name: /Confirmé/ }));
    await waitFor(() =>
      expect(
        guestsInDb()
          .filter((g) => ['Awa', 'Fatou'].includes(g.firstName))
          .map((g) => g.status),
      ).toEqual(['confirmed', 'confirmed']),
    );

    await user.click(screen.getByRole('button', { name: 'Tout' }));
    expect(screen.getByText('14 sélectionnés')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Aucun' }));
    await user.click(screen.getByRole('checkbox', { name: 'Sélectionner Awa Coulibaly' }));
    await user.click(screen.getByRole('checkbox', { name: 'Sélectionner Fatou Sow' }));
    await user.click(within(bar).getByRole('button', { name: 'Supprimer' }));
    const confirm = await screen.findByRole('dialog', { name: 'Supprimer 2 invités ?' });
    await user.click(within(confirm).getByRole('button', { name: 'Supprimer les 2' }));
    await waitFor(() => expect(cards()).toHaveLength(12));
    // Après une suppression groupée, la liste sort du mode sélection.
    expect(screen.getByRole('button', { name: 'Ajouter un invité' })).toBeInTheDocument();
  });

  it('« Annuler la sélection » décoche tout et rend les boutons du bas', async () => {
    const user = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Sélectionner' }));
    await user.click(screen.getByRole('checkbox', { name: 'Sélectionner Awa Coulibaly' }));
    await user.click(screen.getByRole('button', { name: 'Annuler la sélection' }));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Importer' })).toBeInTheDocument();
  });

  it('« Importer » : un panneau avec le fichier CSV et le modèle', async () => {
    const files: string[] = [];
    URL.createObjectURL = vi.fn(() => 'blob:test') as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      files.push(this.download);
    });
    const user = await showGuests();
    await user.click(screen.getByRole('button', { name: 'Importer' }));
    const sheet = await screen.findByRole('dialog', { name: 'Importer des invités' });
    expect(sheet).not.toHaveTextContent('contacts du téléphone');
    await user.click(within(sheet).getByRole('button', { name: /Télécharger le modèle CSV/ }));
    expect(files).toEqual(['modele-invites-wenzee.csv']);

    await user.click(screen.getByRole('button', { name: 'Importer', hidden: true }));
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Importer des invités' })).getByRole(
        'button',
        { name: /Un fichier CSV/ },
      ),
    );
    expect(await screen.findByText('Étape 1 sur 4 · Fichier')).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
