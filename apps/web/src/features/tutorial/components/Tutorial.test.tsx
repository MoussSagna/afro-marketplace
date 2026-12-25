import { mockDb } from '@afro/common/mocks';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useSessionStore } from '@/stores/session';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

const CLIENT = 'user-aissatou';
const PROVIDER = 'user-khadija';

const account = (id: string) => mockDb.data.users.find((user) => user.id === id)!;

/** Affiche la page avec un compte tout neuf : le tutoriel est à voir. */
function renderNew(path: string, id = CLIENT) {
  mockDb.update(() => {
    account(id).tutorialPending = true;
  });
  return renderRoute(path, { as: id });
}

const tutorial = () => screen.findByRole('dialog', {}, { timeout: 5000 });
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('le tutoriel de bienvenue', () => {
  it('client : trois fenêtres, puis « Créer mon événement »', async () => {
    const { router } = renderNew('/evenements');
    const dialog = await tutorial();
    expect(dialog).toHaveAccessibleName('Trouve le bon prestataire');
    expect(within(dialog).getByText('Bienvenue Aïssatou')).toBeInTheDocument();
    expect(within(dialog).getByRole('img', { name: 'Étape 1 sur 3' })).toBeInTheDocument();

    await press('Suivant');
    expect(dialog).toHaveAccessibleName(/^Demande\sun\sdevis/);
    expect(within(dialog).getByRole('heading')).toHaveFocus();
    await press('Retour');
    expect(dialog).toHaveAccessibleName('Trouve le bon prestataire');
    await press('Suivant');
    await press('Suivant');
    expect(dialog).toHaveAccessibleName('Organise tout au même endroit');
    expect(within(dialog).queryByRole('button', { name: 'Passer' })).not.toBeInTheDocument();

    await press('Créer mon événement');
    expect(router.state.location.pathname).toBe('/evenements/nouveau');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // Retenu dans le compte, et dans la session de ce navigateur.
    await waitFor(() => expect(account(CLIENT).tutorialPending).toBe(false));
    await waitFor(() => expect(useSessionStore.getState().user?.tutorialPending).toBe(false));
  });

  it('prestataire : ses propres fenêtres ; « Passer » le laisse sur la création de sa page', async () => {
    const { router } = renderNew('/pro/onboarding', PROVIDER);
    expect(await tutorial()).toHaveAccessibleName('Crée ta page en 10 minutes');
    await press('Passer');

    expect(await screen.findByRole('heading', { name: 'Qui es-tu ?' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/pro/onboarding');
    await waitFor(() => expect(account(PROVIDER).tutorialPending).toBe(false));
  });

  it('Échap ferme ; il ne revient pas en changeant de page, même si le serveur ne répond pas', async () => {
    server.use(http.post('*/api/me/tutorial-seen', () => HttpResponse.error()));
    const { router } = renderNew('/evenements');
    await tutorial();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await act(() => router.navigate('/espace/demandes'));
    expect(await screen.findByRole('heading', { name: 'Mes demandes' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('attend une page d’arrivée pour s’ouvrir', async () => {
    const { router } = renderNew('/faq');
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await act(() => router.navigate('/evenements'));
    expect(await tutorial()).toBeInTheDocument();
  });

  it('inscrit pour demander un devis : pas de tutoriel, ni maintenant ni plus tard', async () => {
    renderNew('/prestataires/saveurs-de-dakar/demande');
    await waitFor(() => expect(useSessionStore.getState().user?.tutorialPending).toBe(false));
    expect(account(CLIENT).tutorialPending).toBe(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('un compte d’avant ne le voit pas, mais peut le revoir depuis « Mon compte »', async () => {
    const { router } = renderRoute('/espace/compte', { as: CLIENT });
    const replay = await screen.findByRole('button', { name: 'Revoir le tutoriel' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(replay);
    expect(within(await tutorial()).getByText('Pour commencer')).toBeInTheDocument();
    await press('Suivant');
    await press('Suivant');
    // En relecture, la fin ne change pas de page.
    expect(screen.queryByRole('button', { name: 'Créer mon événement' })).not.toBeInTheDocument();
    await press('Terminer');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/espace/compte');
  });
});
