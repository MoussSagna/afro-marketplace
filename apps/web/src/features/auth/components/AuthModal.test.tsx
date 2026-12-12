import { authFormMessages, authMessages } from '@afro/common';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

const DEMO_PASSWORD = 'Wenzee2026';
const TITLE = 'Se connecter ou s’inscrire';

/** Ouvre la modal avec l'icône Profil de la navbar (visiteur), sur la FAQ. */
async function openFromProfile(path = '/faq') {
  const user = userEvent.setup();
  const rendered = renderRoute(path);
  const profile = await screen.findByRole('button', { name: 'Se connecter' });
  await user.click(profile);
  const dialog = await screen.findByRole('dialog', { name: TITLE });
  return { ...rendered, user, profile, dialog };
}

describe('AuthModal : la modal « Se connecter ou s’inscrire »', () => {
  it('reprend la maquette : symbole seul, titre, description, onglets, formulaire de connexion', async () => {
    const { dialog, router } = await openFromProfile();

    // Le symbole Wenzee seul (l'asset de la marque), sans le nom écrit à côté.
    const logo = within(dialog).getByRole('img', { name: 'Wenzee' });
    expect(logo).toHaveAttribute('src', '/wenzee-symbole.svg');
    expect(within(dialog).queryByText('Wenzee')).not.toBeInTheDocument();

    expect(dialog).toHaveAccessibleDescription(
      'Accédez à votre espace Wenzee pour organiser vos événements, enregistrer vos favoris et contacter des prestataires.',
    );
    const tabs = within(dialog).getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Se connecter', 'S’inscrire']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');

    expect(within(dialog).getByLabelText('Adresse e-mail')).toHaveAttribute('type', 'email');
    expect(within(dialog).getByLabelText('Mot de passe')).toHaveAttribute('type', 'password');
    expect(within(dialog).getByRole('link', { name: 'Mot de passe oublié ?' })).toHaveAttribute(
      'href',
      '/mot-de-passe-oublie?retour=%2Ffaq',
    );
    // Seulement les méthodes qui marchent vraiment : Google oui, Apple pas encore.
    expect(
      within(dialog).getByRole('button', { name: 'Continuer avec Google' }),
    ).toBeInTheDocument();
    expect(
      within(dialog).queryByRole('button', { name: 'Continuer avec Apple' }),
    ).not.toBeInTheDocument();
    // Pas de « Se souvenir de moi » : la session est toujours gardée, une case serait factice.
    expect(within(dialog).queryByRole('checkbox')).not.toBeInTheDocument();
    // Les comptes de démo restent sur la page de connexion.
    expect(within(dialog).getByRole('link', { name: 'comptes de test' })).toHaveAttribute(
      'href',
      '/connexion?retour=%2Ffaq',
    );
    // On n'a pas changé de page.
    expect(router.state.location.pathname).toBe('/faq');
  });

  it('pas de lien « comptes de test » sur le site de production', async () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'false');
    try {
      const { dialog } = await openFromProfile();

      expect(within(dialog).getByLabelText('Adresse e-mail')).toBeInTheDocument();
      expect(within(dialog).queryByText(/Version de démonstration/)).not.toBeInTheDocument();
      expect(
        within(dialog).queryByRole('link', { name: 'comptes de test' }),
      ).not.toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('afficher / masquer le mot de passe', async () => {
    const { user, dialog } = await openFromProfile();
    const password = within(dialog).getByLabelText('Mot de passe');
    await user.click(within(dialog).getByRole('button', { name: 'Afficher le mot de passe' }));
    expect(password).toHaveAttribute('type', 'text');
  });

  it('se ferme avec la croix et rend le focus à l’icône Profil', async () => {
    const { user, dialog, profile } = await openFromProfile();
    // Le focus entre dans la modal et bloque le défilement de la page derrière.
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    expect(document.body).toHaveAttribute('data-scroll-locked');

    await user.click(within(dialog).getByRole('button', { name: 'Fermer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(profile).toHaveFocus());
    expect(document.body).not.toHaveAttribute('data-scroll-locked');
  });

  it('se ferme avec Échap', async () => {
    const { user } = await openFromProfile();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('se ferme au clic à côté (sur le voile)', async () => {
    const { user } = await openFromProfile();
    await user.click(screen.getByTestId('auth-modal-overlay'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('connexion : valide les champs, affiche l’erreur du serveur', async () => {
    const { user, dialog } = await openFromProfile();

    await user.click(within(dialog).getByRole('button', { name: 'Se connecter' }));
    expect(await within(dialog).findByText(authMessages.emailInvalid)).toBeInTheDocument();
    expect(within(dialog).getByText(authMessages.passwordRequired)).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Adresse e-mail'), 'aissatou.ndiaye@example.com');
    await user.type(within(dialog).getByLabelText('Mot de passe'), 'Mauvais2026');
    await user.click(within(dialog).getByRole('button', { name: 'Se connecter' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Email ou mot de passe incorrect.',
    );
    expect(useSessionStore.getState().user).toBeNull();
  });

  it('connexion réussie : la modal se ferme et on reste sur la page, connecté', async () => {
    const { user, dialog, router } = await openFromProfile();

    await user.type(within(dialog).getByLabelText('Adresse e-mail'), 'aissatou.ndiaye@example.com');
    await user.type(within(dialog).getByLabelText('Mot de passe'), DEMO_PASSWORD);
    await user.click(within(dialog).getByRole('button', { name: 'Se connecter' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe('/faq');
    expect(useSessionStore.getState().user?.id).toBe('user-aissatou');
    expect(useToastStore.getState().toasts[0]?.title).toBe('Bienvenue, Aïssatou !');
    // La navbar passe à l'avatar, lien vers le profil.
    expect(await screen.findByRole('link', { name: 'Profil de Aïssatou' })).toBeInTheDocument();
  });

  it('change d’onglet sans perdre ce qui a été tapé (et reprend l’e-mail)', async () => {
    const { user, dialog } = await openFromProfile();

    await user.type(within(dialog).getByLabelText('Adresse e-mail'), 'awa@example.com');
    await user.click(within(dialog).getByRole('tab', { name: 'S’inscrire' }));
    expect(within(dialog).getByRole('tab', { name: 'S’inscrire' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // L'e-mail tapé à la connexion est repris à l'inscription.
    expect(within(dialog).getByLabelText('Adresse e-mail')).toHaveValue('awa@example.com');
    await user.type(within(dialog).getByLabelText('Prénom'), 'Awa');
    await user.type(within(dialog).getByLabelText('Nom'), 'Diallo');

    await user.click(within(dialog).getByRole('tab', { name: 'Se connecter' }));
    expect(within(dialog).getByLabelText('Adresse e-mail')).toHaveValue('awa@example.com');
    await user.click(within(dialog).getByRole('tab', { name: 'S’inscrire' }));
    expect(within(dialog).getByLabelText('Prénom')).toHaveValue('Awa');
  });

  it('inscription : valide les champs (dont la confirmation du mot de passe)', async () => {
    const { user, dialog } = await openFromProfile();
    await user.click(within(dialog).getByRole('tab', { name: 'S’inscrire' }));

    await user.click(within(dialog).getByRole('button', { name: 'Créer mon compte' }));
    expect(await within(dialog).findByText(authMessages.firstNameRequired)).toBeInTheDocument();
    expect(within(dialog).getByText(authMessages.lastNameRequired)).toBeInTheDocument();
    expect(within(dialog).getByText(authMessages.acceptTerms)).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Prénom'), 'Awa');
    await user.type(within(dialog).getByLabelText('Nom'), 'Diallo');
    await user.type(within(dialog).getByLabelText('Adresse e-mail'), 'awa@example.com');
    await user.type(within(dialog).getByLabelText('Mot de passe'), 'Bonjour2026');
    await user.type(within(dialog).getByLabelText('Confirmation du mot de passe'), 'Bonjour2027');
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(within(dialog).getByRole('button', { name: 'Créer mon compte' }));
    expect(await within(dialog).findByText(authFormMessages.passwordMismatch)).toBeInTheDocument();
    expect(within(dialog).getByRole('list', { name: 'Règles du mot de passe' })).toHaveTextContent(
      'Au moins 8 caractères : oui',
    );
  });

  it('inscription complète : code à 6 chiffres, puis connecté sur la même page', async () => {
    const { user, dialog, router } = await openFromProfile();
    await user.click(within(dialog).getByRole('tab', { name: 'S’inscrire' }));

    await user.type(within(dialog).getByLabelText('Prénom'), 'Awa');
    await user.type(within(dialog).getByLabelText('Nom'), 'Diallo');
    await user.type(within(dialog).getByLabelText('Adresse e-mail'), 'awa.modal@example.com');
    await user.type(within(dialog).getByLabelText('Mot de passe'), 'Bonjour2026');
    await user.type(within(dialog).getByLabelText('Confirmation du mot de passe'), 'Bonjour2026');
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(within(dialog).getByRole('button', { name: 'Créer mon compte' }));

    expect(
      await within(dialog).findByRole('heading', { name: 'Vérifiez votre e-mail' }),
    ).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText('Code à 6 chiffres'), '123456');
    await user.click(within(dialog).getByRole('button', { name: 'Confirmer' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe('/faq');
    expect(useSessionStore.getState().user?.firstName).toBe('Awa');
    expect(useSessionStore.getState().user?.lastName).toBe('Diallo');
  });

  it('inscription sans confirmation de l’e-mail (Supabase en dev) : connecté sans étape du code', async () => {
    // Le back-end renvoie la session dès l'inscription (« Confirm email » coupé dans Supabase).
    server.use(
      http.post('*/api/auth/sign-up', async ({ request }) => {
        const signIn = await fetch(new URL('/api/auth/sign-in', request.url), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'aissatou.ndiaye@example.com', password: DEMO_PASSWORD }),
        });
        return HttpResponse.json(
          { email: 'awa.directe@example.com', session: await signIn.json() },
          { status: 201 },
        );
      }),
    );
    const { user, dialog, router } = await openFromProfile();
    await user.click(within(dialog).getByRole('tab', { name: 'S’inscrire' }));

    await user.type(within(dialog).getByLabelText('Prénom'), 'Awa');
    await user.type(within(dialog).getByLabelText('Nom'), 'Diallo');
    await user.type(within(dialog).getByLabelText('Adresse e-mail'), 'awa.directe@example.com');
    await user.type(within(dialog).getByLabelText('Mot de passe'), 'Bonjour2026');
    await user.type(within(dialog).getByLabelText('Confirmation du mot de passe'), 'Bonjour2026');
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(within(dialog).getByRole('button', { name: 'Créer mon compte' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe('/faq');
    expect(useSessionStore.getState().token).toBe('demo:user-aissatou');
  });

  it('inscription : un e-mail déjà inscrit est signalé sous le champ', async () => {
    const { user, dialog } = await openFromProfile();
    await user.click(within(dialog).getByRole('tab', { name: 'S’inscrire' }));

    await user.type(within(dialog).getByLabelText('Prénom'), 'Aïssatou');
    await user.type(within(dialog).getByLabelText('Nom'), 'Diallo');
    await user.type(within(dialog).getByLabelText('Adresse e-mail'), 'aissatou.ndiaye@example.com');
    await user.type(within(dialog).getByLabelText('Mot de passe'), 'Bonjour2026');
    await user.type(within(dialog).getByLabelText('Confirmation du mot de passe'), 'Bonjour2026');
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(within(dialog).getByRole('button', { name: 'Créer mon compte' }));

    expect(await within(dialog).findByText(/Un compte existe déjà/)).toBeInTheDocument();
  });

  it('« Mot de passe oublié ? » ferme la modal et ouvre la page existante', async () => {
    const { user, dialog, router } = await openFromProfile();
    await user.click(within(dialog).getByRole('link', { name: 'Mot de passe oublié ?' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/mot-de-passe-oublie'));
    expect(router.state.location.search).toBe('?retour=%2Ffaq');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
