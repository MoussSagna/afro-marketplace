import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useSessionStore } from '@/stores/session';
import { renderRoute } from '@/test/renderRoute';

async function openMenu() {
  const user = userEvent.setup();
  const trigger = await screen.findByRole('button', { name: 'Ouvrir le menu' });
  await user.click(trigger);
  const menu = await screen.findByRole('menu', { name: 'Ouvrir le menu' });
  return { user, trigger, menu };
}

describe('Menu Hamburger V2 : visiteur (non connecté)', () => {
  it('exactement trois entrées : Langue, Devenir prestataire, Se connecter ou s’inscrire', async () => {
    renderRoute('/faq');
    const { menu } = await openMenu();

    const items = within(menu).getAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual([
      'LangueFrançais',
      'Devenir prestataire',
      'Se connecter ou s’inscrire',
    ]);
    expect(within(menu).getByRole('menuitem', { name: 'Devenir prestataire' })).toHaveAttribute(
      'href',
      '/devenir-prestataire',
    );
    // La connexion s'ouvre dans une modal (pas de lien vers une page).
    expect(
      within(menu).getByRole('menuitem', { name: 'Se connecter ou s’inscrire' }),
    ).toHaveAttribute('aria-haspopup', 'dialog');
    // Des séparateurs fins entre les entrées.
    expect(within(menu).getAllByRole('separator')).toHaveLength(2);
  });

  it('se ferme au deuxième clic sur le bouton', async () => {
    renderRoute('/faq');
    const { user, trigger } = await openMenu();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(trigger);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('se ferme avec Échap, et le focus revient sur le bouton', async () => {
    renderRoute('/faq');
    const { user, trigger } = await openMenu();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('se ferme au clic à l’extérieur', async () => {
    renderRoute('/faq');
    const { user } = await openMenu();

    await user.click(screen.getByRole('heading', { level: 1, name: 'Questions fréquentes' }));
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('« Langue » déplie l’information (français seulement) sans fermer le menu', async () => {
    renderRoute('/faq');
    const { user, menu } = await openMenu();
    const language = within(menu).getByRole('menuitem', { name: /Langue/ });
    expect(language).toHaveAttribute('aria-expanded', 'false');

    await user.click(language);
    expect(screen.getByRole('menu', { name: 'Ouvrir le menu' })).toBeInTheDocument();
    expect(language).toHaveAttribute('aria-expanded', 'true');
    expect(within(menu).getByTestId('language-panel')).toHaveTextContent(
      'Le site est disponible en français uniquement pour l’instant.',
    );
  });

  it('« Se connecter ou s’inscrire » ouvre la modal de connexion, sans changer de page', async () => {
    const { router } = renderRoute('/faq');
    const { user, trigger, menu } = await openMenu();

    await user.click(within(menu).getByRole('menuitem', { name: 'Se connecter ou s’inscrire' }));
    const dialog = await screen.findByRole('dialog', { name: 'Se connecter ou s’inscrire' });
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe('/faq');
    // Le focus est dans la modal ; à la fermeture, il revient au bouton du menu.
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('« Devenir prestataire » ouvre la page existante', async () => {
    const { router } = renderRoute('/faq');
    const { user, menu } = await openMenu();

    await user.click(within(menu).getByRole('menuitem', { name: 'Devenir prestataire' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/devenir-prestataire'));
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('connecté : Recherche, Favoris, Événements, Messages, Profil | Notifications, Langue | Se déconnecter', async () => {
    renderRoute('/faq', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });
    const nav = within(dialog).getByRole('navigation', { name: 'Navigation principale' });

    // L'ordre exact, séparateurs compris.
    // (La pastille des non-lus est retirée du texte : elle arrive après le chargement des conversations.)
    const sequence = [...nav.querySelectorAll('a, button, [role="separator"]')].map((element) => {
      if (element.getAttribute('role') === 'separator') return '—';
      const copy = element.cloneNode(true) as Element;
      copy.querySelector('[data-testid="menu-unread"]')?.remove();
      return copy.textContent;
    });
    expect(sequence).toEqual([
      'Recherche',
      'Favoris',
      'Événements',
      'Messages',
      'Profil',
      '—',
      'Notifications',
      'LangueFrançais',
      '—',
      'Se déconnecter',
    ]);
    expect(within(nav).getAllByRole('separator')).toHaveLength(2);

    // Les adresses : « Recherche » remplace « Accueil », « Profil » mène à « Mon compte ».
    const href = (name: string | RegExp) =>
      within(nav).getByRole('link', { name }).getAttribute('href');
    expect(href('Recherche')).toBe('/');
    expect(href('Favoris')).toBe('/favoris');
    expect(href('Événements')).toBe('/evenements');
    expect(href(/^Messages/)).toBe('/espace/messages');
    expect(href('Profil')).toBe('/espace/compte');
    expect(href('Notifications')).toBe('/espace/compte?rubrique=notifications');
    // Plus d'« Accueil », de « Prestataires », de « Notre mission » ni de « Mon espace ».
    for (const name of ['Accueil', 'Prestataires', 'Notre mission', 'Mon espace']) {
      expect(within(nav).queryByRole('link', { name })).not.toBeInTheDocument();
    }
  });

  it('connecté : « Messages » porte la pastille des non-lus et ouvre la messagerie', async () => {
    const { router } = renderRoute('/faq', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });

    const messages = within(dialog).getByRole('link', { name: /^Messages/ });
    await waitFor(() =>
      expect(within(messages).getByTestId('menu-unread')).toHaveTextContent(/non lu/),
    );
    await userEvent.click(messages);
    await waitFor(() => expect(router.state.location.pathname).toBe('/espace/messages'));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument(),
    );
  });

  it('V2-1a : un prestataire ne voit que la navigation pro, aucun lien du côté client', async () => {
    renderRoute('/faq', { as: 'user-saveurs-de-dakar' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });
    const nav = within(dialog).getByRole('navigation', { name: 'Navigation principale' });

    const href = (name: string | RegExp) =>
      within(nav).getByRole('link', { name }).getAttribute('href');
    expect(href('Tableau de bord')).toBe('/pro');
    expect(href('Demandes reçues')).toBe('/pro/demandes');
    expect(href('Agenda')).toBe('/pro/agenda');
    expect(href(/^Messages/)).toBe('/pro/messages');
    expect(href('Mon profil')).toBe('/pro/profil');
    expect(href('Mon compte')).toBe('/pro/compte');
    expect(href('Notifications')).toBe('/pro/compte?rubrique=notifications');
    const hrefs = within(nav)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href') ?? '');
    for (const target of hrefs) {
      expect(target === '/pro' || target.startsWith('/pro/')).toBe(true);
    }
  });

  it('connecté : « Se déconnecter » en rouge (token destructive du thème), texte et icône', async () => {
    renderRoute('/faq', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });

    const signOut = within(dialog).getByRole('button', { name: 'Se déconnecter' });
    // L'icône hérite de la couleur du texte (`currentColor`).
    expect(signOut).toHaveClass('text-destructive');
    expect(signOut.querySelector('svg')).toHaveAttribute('stroke', 'currentColor');
    expect(signOut).toHaveAttribute('aria-haspopup', 'dialog');
  });

  it('connecté : « Langue » déplie l’information sans fermer le menu', async () => {
    renderRoute('/faq', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });
    const language = within(dialog).getByRole('button', { name: /Langue/ });
    expect(language).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(language);
    expect(language).toHaveAttribute('aria-expanded', 'true');
    expect(within(dialog).getByTestId('language-panel')).toHaveTextContent(
      'Le site est disponible en français uniquement pour l’instant.',
    );
  });

  it('connecté : « Profil » ouvre « Mon compte » et ferme le menu', async () => {
    const { router } = renderRoute('/faq', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });

    await userEvent.click(within(dialog).getByRole('link', { name: 'Profil' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/espace/compte'));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument(),
    );
  });

  it('connecté : « Se déconnecter » demande confirmation ; « Annuler » garde la session', async () => {
    const { router } = renderRoute('/faq', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });

    await userEvent.click(within(dialog).getByRole('button', { name: 'Se déconnecter' }));
    const confirm = await screen.findByRole('dialog', { name: 'Se déconnecter ?' });
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();

    await userEvent.click(within(confirm).getByRole('button', { name: 'Annuler' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(useSessionStore.getState().user).not.toBeNull();
    expect(router.state.location.pathname).toBe('/faq');
  });

  it('connecté : après confirmation, « Se déconnecter » ferme la session et ramène à l’accueil', async () => {
    const { router } = renderRoute('/faq', { as: 'user-aissatou' });
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });

    await userEvent.click(within(dialog).getByRole('button', { name: 'Se déconnecter' }));
    const confirm = await screen.findByRole('dialog', { name: 'Se déconnecter ?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Se déconnecter' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(useSessionStore.getState().user).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Se connecter' })).toBeInTheDocument();
  });
});
