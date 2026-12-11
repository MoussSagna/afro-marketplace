import { fr } from '@afro/common/i18n';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { SIGN_IN_REASONS } from './SignInRequired';

describe('SignInRequired (site), comme l’écran « Connecte-toi » de l’app', () => {
  it('mêmes phrases que l’app', () => {
    expect(SIGN_IN_REASONS.messages).toBe(fr.messages.signIn);
    expect(SIGN_IN_REASONS.events).toBe(fr.events.signIn);
  });

  it('déconnecté sur /espace/messages : le bloc, sans changer d’adresse, onglet Messages actif', async () => {
    const { router } = renderRoute('/espace/messages');

    expect(await screen.findByRole('heading', { level: 1, name: 'Messages' })).toBeInTheDocument();
    const block = screen.getByTestId('sign-in-required');
    expect(within(block).getByRole('heading', { name: fr.guard.title })).toBeInTheDocument();
    expect(within(block).getByText(fr.messages.signIn)).toBeInTheDocument();
    expect(within(block).getByRole('link', { name: fr.guard.signIn })).toHaveAttribute(
      'href',
      '/connexion?retour=%2Fespace%2Fmessages',
    );
    expect(within(block).getByRole('link', { name: fr.guard.signUp })).toHaveAttribute(
      'href',
      '/inscription?retour=%2Fespace%2Fmessages',
    );
    expect(router.state.location.pathname).toBe('/espace/messages');
    // Pas d'onglets « Espace client » pour un visiteur.
    expect(screen.queryByRole('navigation', { name: 'Espace client' })).not.toBeInTheDocument();
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(within(tabs).getByRole('link', { name: 'Messages' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('« Se connecter » ouvre la modal (comme sur ordinateur) ; connecté, on reste sur la page', async () => {
    const { router } = renderRoute('/espace/messages');

    await userEvent.click(await screen.findByRole('link', { name: 'Se connecter' }));
    const dialog = await screen.findByRole('dialog', { name: 'Se connecter ou s’inscrire' });
    await userEvent.type(
      within(dialog).getByLabelText('Adresse e-mail'),
      'aissatou.ndiaye@example.com',
    );
    await userEvent.type(within(dialog).getByLabelText('Mot de passe'), 'Wenzee2026');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByRole('list', { name: 'Conversations' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/espace/messages');
    expect(screen.queryByTestId('sign-in-required')).not.toBeInTheDocument();
  });

  it('« Créer un compte » ouvre la modal sur l’onglet « S’inscrire »', async () => {
    renderRoute('/espace/messages');

    await userEvent.click(await screen.findByRole('link', { name: 'Créer un compte' }));
    const dialog = await screen.findByRole('dialog', { name: 'Se connecter ou s’inscrire' });
    expect(within(dialog).getByRole('tab', { name: 'S’inscrire' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(within(dialog).getByLabelText('Nom')).toBeInTheDocument();
  });

  it('connecté : la page, sans le bloc', async () => {
    renderRoute('/espace/messages', { as: 'user-aissatou' });
    expect(await screen.findByRole('list', { name: 'Conversations' })).toBeInTheDocument();
    expect(screen.queryByTestId('sign-in-required')).not.toBeInTheDocument();
  });

  it('un prestataire connecté reste renvoyé vers son tableau de bord', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-saveurs-de-dakar' });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/pro');
  });
});
