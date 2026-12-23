import { DEMO_CLIENT_ID } from '@afro/common/mocks';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import EventScreensLayout from '../../../../../app/evenements/_layout';
import EventDetailRoute from '../../../../../app/evenements/[eventId]/index';
import ImportGuestsRoute from '../../../../../app/evenements/[eventId]/importer';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';

/** Le sélecteur de fichiers du téléphone : le prochain fichier choisi (`null` : fenêtre fermée). */
let mockPicked: { name: string; text: string } | null = null;
const mockDeleted = jest.fn();
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: () =>
    Promise.resolve(
      mockPicked
        ? { canceled: false, assets: [{ name: mockPicked.name, size: 100, uri: 'file:///x' }] }
        : { canceled: true, assets: null },
    ),
}));
jest.mock('expo-file-system', () => ({
  File: class {
    exists = true;
    bytes = () => Promise.resolve(new Uint8Array(Buffer.from(mockPicked!.text)));
    delete = () => mockDeleted();
  },
}));
const mockShareCsv = jest.fn(() => Promise.resolve());
jest.mock('@/lib/shareCsv', () => ({
  shareCsv: (...args: unknown[]) => (mockShareCsv as jest.Mock)(...args),
}));

const WEDDING = 'evt-mariage-aissatou';

/** Une ligne prête, un invité déjà dans la liste (même e-mail), une ligne sans nom, une réponse inconnue. */
const CSV = [
  'Prénom;Nom;Mail;Réponse;+1;Remarques perso',
  'Awa;Cissé;awa@exemple.fr;oui;2;x',
  'Fatou;Sow;fatou.sow@outlook.fr;oui;;x',
  'Sans;;;;;x',
  'Bintou;Ba;;bof;;x',
].join('\n');

async function openImport() {
  const ctx = demoApi();
  const user = ctx.db.data.users.find((u) => u.id === DEMO_CLIENT_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(
    {
      // La vraie pile : en revenant, l'écran de l'événement est toujours sur l'onglet « Invités ».
      'evenements/_layout': EventScreensLayout,
      'evenements/[eventId]/index': EventDetailRoute,
      'evenements/[eventId]/importer': ImportGuestsRoute,
    },
    { initialUrl: `/evenements/${WEDDING}`, wrapper: testProviders(ctx.api) },
  );
  await fireEvent.press(await screen.findByRole('tab', { name: 'Invités' }));
  await press('Importer des invités');
  await screen.findByText('Étape 1 sur 4 · Fichier');
  return ctx;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
async function pick(text: string, name = 'invites.csv') {
  mockPicked = { name, text };
  await press('Choisir un fichier');
}

afterEach(() => {
  useSessionStore.setState({ user: null, token: null });
  mockPicked = null;
  jest.clearAllMocks();
  jest.restoreAllMocks();
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Importer des invités', () => {
  it('du fichier au bilan : colonnes devinées, doublons, erreurs, puis retour à la liste', async () => {
    const { db } = await openImport();
    await pick(CSV);
    expect(await screen.findByText('Étape 2 sur 4 · Colonnes')).toBeOnTheScreen();
    expect(mockDeleted).toHaveBeenCalled(); // la copie du fichier n'est pas gardée
    expect(screen.getByText('4 lignes · 6 colonnes')).toBeOnTheScreen();
    const field = (column: string) =>
      screen.getByRole('button', { name: `Champ pour la colonne « ${column} »` });
    expect(field('Mail')).toHaveAccessibilityValue({ text: 'E-mail' });
    expect(field('+1')).toHaveAccessibilityValue({ text: 'Accompagnants' });

    // « Remarques perso » a été prise pour les notes : on ne l'importe pas.
    await fireEvent.press(field('Remarques perso'));
    await fireEvent.press(screen.getByRole('radio', { name: 'Ne pas importer' }));
    expect(field('Remarques perso')).toHaveAccessibilityValue({ text: 'Ne pas importer' });

    await press('Vérifier les lignes');
    expect(screen.getByRole('button', { name: 'Prêtes (1)' })).toBeOnTheScreen();
    expect(screen.getByText('Déjà dans ta liste (Fatou Sow)')).toBeOnTheScreen();
    expect(screen.getByText('Indique le nom de l’invité')).toBeOnTheScreen();
    expect(screen.getByText('2 lignes en erreur ne seront pas importées.')).toBeOnTheScreen();
    await press('Erreurs (2)');
    expect(screen.getAllByTestId('import-line')).toHaveLength(2);

    await fireEvent.press(
      screen.getByRole('radio', { name: /^Mettre à jour les invités existants/ }),
    );
    await press('Importer 2 invités');
    expect(await screen.findByText(/^1 invité a été ajouté à « Mariage/)).toBeOnTheScreen();
    expect(screen.getByText('Soit 3 personnes, avec accompagnants et enfants')).toBeOnTheScreen();
    expect(screen.getByLabelText('Mis à jour : 1')).toBeOnTheScreen();
    expect(screen.getByLabelText('Lignes rejetées : 2')).toBeOnTheScreen();
    const saved = (name: string) => db.data.eventGuests.find((g) => g.lastName === name);
    expect(saved('Cissé')).toMatchObject({ status: 'confirmed', companions: 2 });
    expect(saved('Cissé')!.notes).toBeUndefined();
    expect(saved('Sow')!.status).toBe('confirmed');

    await press('Récupérer les lignes rejetées');
    expect(mockShareCsv).toHaveBeenCalledWith(
      'lignes-rejetees.csv',
      expect.stringMatching(/^Prénom;Nom;.*;Erreur\r?\nSans;/),
    );
    await press('Voir ma liste');
    expect(await screen.findByRole('button', { name: 'Invités : 15' })).toBeOnTheScreen();
  });

  it('fichier refusé : dit pourquoi ; fermer le sélecteur ne change rien', async () => {
    await openImport();
    await press('Choisir un fichier');
    expect(screen.queryByRole('alert')).toBeNull();
    await pick('x', 'liste.xlsx');
    expect(await screen.findByRole('alert')).toHaveTextContent(/n’est pas un CSV/);
    await pick('Prénom;Nom');
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(/ne contient aucun invité/),
    );
    await press('Obtenir le modèle CSV');
    expect(mockShareCsv).toHaveBeenCalledWith(
      'modele-invites-wenzee.csv',
      expect.stringContaining('Aminata;Diop'),
    );
  });

  it('colonnes obligatoires, retour à l’étape d’avant, et import en échec', async () => {
    const { api, db } = await openImport();
    await pick('Qui;Nom\nAwa;Cissé');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Colonnes obligatoires à choisir : Prénom.',
    );
    expect(screen.getByRole('button', { name: 'Vérifier les lignes' })).toBeDisabled();
    await press('Champ pour la colonne « Qui »');
    await fireEvent.press(screen.getByRole('radio', { name: 'Prénom' }));
    await press('Vérifier les lignes');

    jest.spyOn(api, 'importEventGuests').mockRejectedValueOnce(new Error('réseau'));
    await press('Importer 1 invité');
    expect(await screen.findByRole('alert')).toHaveTextContent(/rien n’a été ajouté/);
    expect(db.data.eventGuests).toHaveLength(14);

    await press('Retour');
    expect(screen.getByText('Étape 2 sur 4 · Colonnes')).toBeOnTheScreen();
    await press('Retour');
    expect(screen.getByText('Étape 1 sur 4 · Fichier')).toBeOnTheScreen();
    await press('Retour');
    expect(screen).toHavePathname(`/evenements/${WEDDING}`);
  });
});
