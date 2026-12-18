import { mockDb } from '@afro/common/mocks';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

/**
 * Import CSV des invités (PR 4b), sur le mariage d'Aïssatou (14 invités, dont Aminata Diop,
 * aminata.diop@gmail.com). Le fichier est lu dans le navigateur ; rien n'est ajouté avant « Importer ».
 */
const EVENT_ID = 'evt-mariage-aissatou';
const guestsInDb = () => mockDb.data.eventGuests.filter((g) => g.eventId === EVENT_ID);

const CSV = [
  'Prénom;NOM;Mail;Portable;Table / famille;Nb accompagnants;Date naissance',
  'Ndèye;Fall;ndeye.fall@gmail.com;06 40 50 60 70;Amis;0;01/02/1990',
  'Papa;Gueye;;07 22 33 44 55;Famille du marié;1;',
  'Aminata;Diop Ba;AMINATA.DIOP@gmail.com;;Famille Ndiaye;;',
  ';Mbaye;mbaye@gmail.com;;Amis;;',
  'Yacine;Kane;yacine.kane@;;Amis;;',
  'Papa;G.;;07.22.33.44.55;;;',
].join('\r\n');

const csvFile = (text: string, name = 'invites-mariage.csv') =>
  new File([text], name, { type: 'text/csv' });

async function openImport() {
  const user = userEvent.setup();
  renderRoute(`/evenements/${EVENT_ID}?onglet=invites`, { as: 'user-aissatou' });
  await screen.findAllByTestId('guest-row');
  await user.click(screen.getByRole('button', { name: 'Importer un fichier CSV' }));
  const dialog = await screen.findByRole('dialog', { name: 'Importer des invités' });
  return { user, dialog };
}

const lineStates = (dialog: HTMLElement) =>
  within(dialog)
    .getAllByTestId('import-line')
    .map((row) => within(row).getAllByRole('cell')[1]!.textContent);

describe('Import CSV des invités', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fichier → colonnes devinées → vérification → rapport ; la liste suit', async () => {
    const { user, dialog } = await openImport();
    await user.upload(within(dialog).getByLabelText('Choisir un fichier CSV'), csvFile(CSV));

    // 2. Colonnes : devinées d'après les titres, « Date naissance » non importée.
    expect(await within(dialog).findByText('invites-mariage.csv')).toBeVisible();
    expect(dialog).toHaveTextContent('6 lignes · 7 colonnes · séparateur « ; »');
    const field = (header: string) =>
      within(dialog).getByRole('combobox', { name: `Champ pour la colonne « ${header} »` });
    expect(field('Mail')).toHaveValue('email');
    expect(field('Portable')).toHaveValue('phone');
    expect(field('Table / famille')).toHaveValue('group');
    expect(field('Nb accompagnants')).toHaveValue('companions');
    expect(field('Date naissance')).toHaveValue('');
    await user.click(within(dialog).getByRole('button', { name: 'Vérifier les lignes' }));

    // 3. Vérification : prêtes, doublon d'un invité, erreurs, doublon dans le fichier.
    expect(lineStates(dialog)).toEqual(['Prêt', 'Prêt', 'Doublon', 'Erreur', 'Erreur', 'Doublon']);
    expect(dialog).toHaveTextContent('Déjà dans ta liste (Aminata Diop)');
    expect(dialog).toHaveTextContent('Indique le prénom de l’invité');
    expect(dialog).toHaveTextContent('Cette adresse e-mail n’est pas valide');
    expect(dialog).toHaveTextContent('Déjà plus haut dans le fichier');
    expect(dialog).toHaveTextContent('Les 2 lignes en erreur ne seront pas importées.');
    await user.click(within(dialog).getByRole('button', { name: /^Erreurs/ }));
    expect(lineStates(dialog)).toEqual(['Erreur', 'Erreur']);
    expect(guestsInDb()).toHaveLength(14);

    await user.click(within(dialog).getByRole('button', { name: 'Importer 2 invités' }));

    // 4. Rapport, puis la liste à jour.
    expect(
      await within(dialog).findByText(/2 invités ont été ajoutés à « Mariage de Aïssatou »/),
    ).toBeVisible();
    expect(dialog).toHaveTextContent('2importés');
    expect(dialog).toHaveTextContent('2doublons ignorés');
    expect(dialog).toHaveTextContent('2lignes rejetées');
    await user.click(within(dialog).getByRole('button', { name: 'Voir ma liste' }));
    await waitFor(() => expect(screen.getAllByTestId('guest-row')).toHaveLength(16));
    expect(guestsInDb().find((g) => g.lastName === 'Gueye')).toMatchObject({
      group: 'Famille du marié',
      companions: 1,
      status: 'pending',
    });
    // Le doublon ignoré n'a pas touché à Aminata Diop.
    expect(guestsInDb().find((g) => g.firstName === 'Aminata')?.lastName).toBe('Diop');
  });

  it('« Mettre à jour les invités existants » : Aminata Diop devient Diop Ba', async () => {
    const { user, dialog } = await openImport();
    await user.upload(within(dialog).getByLabelText('Choisir un fichier CSV'), csvFile(CSV));
    await user.click(await within(dialog).findByRole('button', { name: 'Vérifier les lignes' }));
    await user.click(
      within(dialog).getByRole('radio', { name: /Mettre à jour les invités existants/ }),
    );
    expect(lineStates(dialog)[2]).toBe('Mise à jour');
    await user.click(within(dialog).getByRole('button', { name: 'Importer 3 invités' }));
    expect(await within(dialog).findByText(/1 invité mis à jour/)).toBeVisible();
    const aminata = guestsInDb().find((g) => g.firstName === 'Aminata')!;
    expect(aminata).toMatchObject({
      lastName: 'Diop Ba',
      group: 'Famille Ndiaye',
      companions: 1,
      children: 2,
    });
  });

  it('colonnes obligatoires : sans « Nom », on ne peut pas continuer', async () => {
    const { user, dialog } = await openImport();
    await user.upload(within(dialog).getByLabelText('Choisir un fichier CSV'), csvFile(CSV));
    await user.selectOptions(
      await within(dialog).findByRole('combobox', { name: 'Champ pour la colonne « NOM »' }),
      '',
    );
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Choisis la colonne « Nom »');
    expect(within(dialog).getByRole('button', { name: 'Vérifier les lignes' })).toBeDisabled();
    // Choisir un champ déjà pris le retire de l'autre colonne.
    await user.selectOptions(
      within(dialog).getByRole('combobox', { name: 'Champ pour la colonne « Mail »' }),
      'lastName',
    );
    expect(within(dialog).getByRole('button', { name: 'Vérifier les lignes' })).toBeEnabled();
  });

  it('fichiers refusés : pas un CSV, vide, trop de lignes', async () => {
    const { dialog } = await openImport();
    const input = within(dialog).getByLabelText('Choisir un fichier CSV');
    // fireEvent plutôt que user.upload : ce dernier filtre selon « accept » (le .xlsx serait ignoré).
    const pick = (file: File) => fireEvent.change(input, { target: { files: [file] } });
    pick(new File(['x'], 'liste.xlsx'));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Ce fichier n’est pas un CSV',
    );
    pick(csvFile('Prénom;Nom\n'));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('ne contient aucun invité');
    const big = ['Prénom;Nom', ...Array.from({ length: 1001 }, (_, i) => `A${i};B`)].join('\n');
    pick(csvFile(big));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Ce fichier a 1001 lignes : 1000 au maximum',
    );
  });

  it('le modèle CSV et les lignes rejetées se téléchargent', async () => {
    const files: string[] = [];
    URL.createObjectURL = vi.fn(() => 'blob:test') as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      files.push(this.download);
    });
    const { user, dialog } = await openImport();
    await user.click(within(dialog).getByRole('button', { name: 'notre modèle CSV' }));
    expect(files).toEqual(['modele-invites-wenzee.csv']);

    await user.upload(within(dialog).getByLabelText('Choisir un fichier CSV'), csvFile(CSV));
    await user.click(await within(dialog).findByRole('button', { name: 'Vérifier les lignes' }));
    await user.click(within(dialog).getByRole('button', { name: 'Importer 2 invités' }));
    await user.click(await within(dialog).findByRole('button', { name: 'lignes-rejetees.csv' }));
    expect(files).toEqual(['modele-invites-wenzee.csv', 'lignes-rejetees.csv']);
  });
});
