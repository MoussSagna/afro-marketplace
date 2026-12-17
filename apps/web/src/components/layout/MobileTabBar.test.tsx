import { CLIENT_TABS, PRO_TABS, TAB_BAR_BLUR_PX, TAB_BAR_GLASS } from '@afro/common';
import { fr } from '@afro/common/i18n';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { hasTabBar, MOBILE_PRO_TABS, MOBILE_TABS, mobileTabLabel, TAB_LABELS } from './mobileTabs';

describe('MobileTabBar : les onglets de l’app mobile sur le site (téléphone)', () => {
  it('ordre et adresses lus dans CLIENT_TABS (partagé avec l’app)', () => {
    expect(MOBILE_TABS.map((tab) => tab.to)).toEqual(CLIENT_TABS.map((tab) => tab.webPath));
    expect(MOBILE_TABS.map((tab) => tab.route)).toEqual(CLIENT_TABS.map((tab) => tab.route));
  });

  it('dépliée au départ ; le rond n’est pas accessible tant qu’elle est dépliée', async () => {
    renderRoute('/');
    await screen.findByRole('search', { name: 'Rechercher un prestataire' });
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(tabs).toHaveAttribute('data-collapsed', 'false');
    expect(
      within(tabs).queryByRole('button', { name: 'Afficher les onglets, Recherche actif' }),
    ).not.toBeInTheDocument();
  });

  it('mêmes onglets, même ordre, mêmes mots que l’app', () => {
    expect(MOBILE_TABS.map((tab) => mobileTabLabel(tab, true))).toEqual([
      fr.tabs.search,
      fr.tabs.favorites,
      fr.tabs.events,
      fr.tabs.messages,
      fr.tabs.profile,
    ]);
    // Tous les libellés écrits dans le site sont ceux de l'app (« Connexion » compris).
    for (const [key, label] of Object.entries(TAB_LABELS)) {
      expect(label).toBe(fr.tabs[key as keyof typeof TAB_LABELS]);
    }
  });

  it('déconnecté, le dernier onglet s’appelle « Connexion » et mène à la connexion', async () => {
    renderRoute('/');
    const tabs = await screen.findByRole('navigation', { name: 'Onglets' });
    expect(within(tabs).getByRole('link', { name: 'Connexion' })).toHaveAttribute(
      'href',
      '/connexion?retour=%2Fespace%2Fcompte',
    );
    expect(within(tabs).queryByRole('link', { name: 'Profil' })).not.toBeInTheDocument();
  });

  it('« Connexion » ouvre la même modal que sur ordinateur, sans quitter la page', async () => {
    const { router } = renderRoute('/favoris');
    const tabs = await screen.findByRole('navigation', { name: 'Onglets' });
    await userEvent.click(within(tabs).getByRole('link', { name: 'Connexion' }));

    expect(
      await screen.findByRole('dialog', { name: 'Se connecter ou s’inscrire' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/favoris');
  });

  it('connecté, le dernier onglet redevient « Profil » vers « Mon compte »', async () => {
    renderRoute('/', { as: 'user-aissatou' });
    const tabs = await screen.findByRole('navigation', { name: 'Onglets' });
    expect(within(tabs).getByRole('link', { name: 'Profil' })).toHaveAttribute(
      'href',
      '/espace/compte',
    );
    expect(within(tabs).queryByRole('link', { name: 'Connexion' })).not.toBeInTheDocument();
  });

  it('5 onglets vers les pages existantes, Recherche active sur l’accueil', async () => {
    renderRoute('/');

    await screen.findByRole('search', { name: 'Rechercher un prestataire' });
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(tabs).toHaveClass('fixed', 'md:hidden');
    const links = within(tabs).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/favoris',
      '/evenements',
      '/espace/messages',
      '/connexion?retour=%2Fespace%2Fcompte', // déconnecté : « Connexion »
    ]);
    expect(within(tabs).getByRole('link', { name: 'Recherche' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(tabs).getByRole('link', { name: 'Favoris' })).not.toHaveAttribute('aria-current');
    // Comme dans l'app : sur téléphone, plus de barre en haut quand les onglets sont là.
    expect(screen.getByRole('banner')).toHaveClass('max-md:hidden');
    // Déconnecté : pas de pastille de non-lus.
    expect(within(tabs).queryByTestId('tab-unread')).not.toBeInTheDocument();
  });

  it('Recherche reste active sur les résultats ; Favoris sur sa page', async () => {
    renderRoute('/favoris');

    await screen.findByRole('heading', { level: 1, name: 'Favoris' });
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(within(tabs).getByRole('link', { name: 'Favoris' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(tabs).getByRole('link', { name: 'Recherche' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('connecté : la pastille des messages non lus', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });

    await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(within(tabs).getByRole('link', { name: /Événements/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await within(tabs).findByTestId('tab-unread')).toHaveTextContent('2');
  });

  it('pas de barre sur les pages qui s’ouvrent par-dessus les onglets dans l’app', async () => {
    renderRoute('/prestataires/saveurs-de-dakar');

    await screen.findByRole('heading', { level: 1, name: /Saveurs de Dakar/ });
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).not.toBeInTheDocument();
    // La fiche a son propre en-tête sur téléphone (Retour, Partager, Favoris) : pas de barre en haut non plus.
    expect(screen.getByTestId('provider-mobile-header')).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'Wenzee, accueil' })[0]!.closest('header'),
    ).toHaveClass('max-md:hidden');
  });

  it('sans onglets ni en-tête propre (fiche introuvable) : la barre du haut reste masquée sur téléphone', async () => {
    renderRoute('/prestataires/nimporte-quoi');

    await screen.findByRole('heading', { name: 'Page introuvable' });
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).not.toBeInTheDocument();
    // Côté client et visiteur, plus de barre du haut sur téléphone ; l'en-tête de secours prend le relais
    // (PhoneFallbackHeader.test.tsx).
    expect(
      screen.getAllByRole('link', { name: 'Wenzee, accueil' })[0]!.closest('header'),
    ).toHaveClass('max-md:hidden');
  });

  it('verre lisible : voile, voile de repli et flou partagés, halo autour des icônes et des noms', async () => {
    renderRoute('/');
    const tabs = await screen.findByRole('navigation', { name: 'Onglets' });
    const glass = within(tabs).getByTestId('tab-bar-glass');
    expect(glass).toHaveAttribute('data-tab-bar-glass');
    expect(glass.style.getPropertyValue('--tab-veil')).toBe(TAB_BAR_GLASS.light.veil);
    expect(glass.style.getPropertyValue('--tab-veil-solid')).toBe(TAB_BAR_GLASS.light.solidVeil);
    expect(glass.style.getPropertyValue('--tab-blur')).toBe(`${TAB_BAR_BLUR_PX}px`);
    const link = within(tabs).getByRole('link', { name: 'Favoris' });
    const halo = `drop-shadow(0 0 2px ${TAB_BAR_GLASS.light.halo})`;
    expect(link.querySelector('svg')).toHaveStyle({ filter: halo });
    expect(within(link).getByText('Favoris')).toHaveStyle({ filter: halo });
  });
});

describe('MobileTabBar : les onglets du mode pro sur le site (espace prestataire, téléphone)', () => {
  const PRO = { as: 'user-saveurs-de-dakar' } as const;

  it('ordre, adresses et mots du mode pro de l’app (PRO_TABS, fr.tabs)', () => {
    expect(MOBILE_PRO_TABS.map((tab) => tab.to)).toEqual(PRO_TABS.map((tab) => tab.webPath));
    expect(MOBILE_PRO_TABS.map((tab) => mobileTabLabel(tab, true))).toEqual([
      fr.tabs.dashboard,
      fr.tabs.requests,
      fr.tabs.messages,
      fr.tabs.agenda,
      fr.tabs.profile,
    ]);
  });

  it('5 onglets pro, verre brun, Tableau actif sur le tableau de bord', async () => {
    renderRoute('/pro', PRO);
    await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' });
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(
      within(tabs)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/pro', '/pro/demandes', '/pro/messages', '/pro/agenda', '/pro/compte']);
    expect(within(tabs).getByRole('link', { name: 'Tableau' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(tabs).getByTestId('tab-bar-glass').style.getPropertyValue('--tab-veil')).toBe(
      TAB_BAR_GLASS.pro.veil,
    );
  });

  it('pastille des demandes à traiter sur « Demandes »', async () => {
    renderRoute('/pro/agenda', PRO);
    const tabs = await screen.findByRole('navigation', { name: 'Onglets' });
    const requests = within(tabs).getByRole('link', { name: /^Demandes/ });
    expect(await within(requests).findByTestId('tab-pending')).toHaveTextContent(/\d+ à traiter/);
    expect(within(tabs).getByRole('link', { name: 'Agenda' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it.each(['/pro/avis', '/pro/reservations'])(
    '« Profil » reste actif sur %s, ouvert depuis « Mon compte »',
    async (path) => {
      renderRoute(path, PRO);
      const tabs = await screen.findByRole('navigation', { name: 'Onglets' });
      expect(within(tabs).getByRole('link', { name: 'Profil' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    },
  );

  it('pas de barre sur une conversation, le détail d’une demande, son devis et la création du profil', () => {
    expect(hasTabBar('/pro/demandes', 'provider')).toBe(true);
    expect(hasTabBar('/pro/demandes/req-1', 'provider')).toBe(false);
    expect(hasTabBar('/pro/messages', 'provider')).toBe(true);
    expect(hasTabBar('/pro/messages/conv-1', 'provider')).toBe(false);
    expect(hasTabBar('/pro/demandes/req-1/devis', 'provider')).toBe(false);
    expect(hasTabBar('/pro/onboarding', 'provider')).toBe(false);
  });
});
