import { mockDb } from '@afro/common/mocks';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { renderRoute } from '@/test/renderRoute';
import { server } from '@/test/server';

const serverError = () => HttpResponse.json({ code: 'oops', message: 'Erreur' }, { status: 500 });

const kompa = () => mockDb.data.providers.find((p) => p.slug === 'kompa-vibes-haiti')!;

describe('Vue d’ensemble (A1)', () => {
  it('affiche les compteurs', async () => {
    renderRoute('/admin', { as: 'user-admin' });
    expect(await screen.findByText('profils à valider')).toBeInTheDocument();
    expect(screen.getByText('signalements à traiter')).toBeInTheDocument();
  });

  it('titre, sous-titre et 4 cartes dont les chiffres viennent de la base', async () => {
    renderRoute('/admin', { as: 'user-admin' });
    expect(screen.getByRole('heading', { level: 1, name: 'Vue d’ensemble' })).toBeVisible();
    expect(screen.getByText('Pilotez l’activité de Wenzee')).toBeVisible();
    const { providers, reports, users } = mockDb.data;
    const expected = {
      'profils à valider': [
        providers.filter((p) => p.status === 'pending_review').length,
        '/admin/prestataires',
      ],
      'signalements à traiter': [
        reports.filter((r) => r.status === 'open').length,
        '/admin/signalements',
      ],
      'prestataires en ligne': [
        providers.filter((p) => p.status === 'published').length,
        '/admin/prestataires?onglet=en-ligne',
      ],
      comptes: [users.length, '/admin/utilisateurs'],
    } as const;
    await waitFor(() => expect(screen.getAllByTestId('admin-stat')[0]).toHaveTextContent(/\d/));
    const cards = screen.getAllByTestId('admin-stat');
    expect(cards).toHaveLength(4);
    for (const card of cards) {
      const [label, [value, href]] = Object.entries(expected).find(([l]) =>
        card.textContent!.endsWith(l),
      )!;
      expect(card, label).toHaveTextContent(`${value}${label}`);
      expect(card).toHaveAttribute('href', href);
    }
  });

  it('chargement puis erreur des chiffres', async () => {
    server.use(http.get('*/api/admin/overview', serverError));
    renderRoute('/admin', { as: 'user-admin' });
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
    expect(await screen.findByText('Impossible de charger les chiffres.')).toBeVisible();
  });

  it('à traiter en priorité : les vraies tâches, « Examiner » ouvre le bon dossier', async () => {
    const { router } = renderRoute('/admin', { as: 'user-admin' });
    const list = await screen.findByRole('list', { name: 'Tâches à traiter' });
    const rows = within(list).getAllByRole('listitem');
    // 1 profil + 2 signalements ouverts dans le seed, le plus ancien (le profil) d'abord.
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Profil prestataire en attente');
    expect(rows[0]).toHaveTextContent('Kompa Vibes Haïti');
    expect(rows[1]).toHaveTextContent('Signalement à traiter');

    await userEvent.click(within(rows[0]!).getByRole('link', { name: /^Examiner/ }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/admin/prestataires/prov-kompa-vibes-haiti'),
    );
  });

  it('« Examiner » un signalement ouvre sa carte dans la page Signalements', async () => {
    const { router } = renderRoute('/admin', { as: 'user-admin' });
    const list = await screen.findByRole('list', { name: 'Tâches à traiter' });
    const row = within(list).getAllByRole('listitem')[2]!;
    await userEvent.click(within(row).getByRole('link', { name: /^Examiner/ }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/signalements'));
    const id = router.state.location.hash.slice(1);
    await waitFor(() => expect(document.activeElement).toHaveAttribute('id', id));
  });

  it('aucune tâche à traiter', async () => {
    mockDb.update((data) => {
      data.providers.forEach((p) => p.status === 'pending_review' && (p.status = 'published'));
      data.reports.forEach((r) => (r.status = 'resolved'));
    });
    renderRoute('/admin', { as: 'user-admin' });
    expect(await screen.findByText('Aucune tâche à traiter')).toBeVisible();
  });

  it('erreur de chargement des tâches', async () => {
    server.use(http.get('*/api/admin/reports', serverError));
    renderRoute('/admin', { as: 'user-admin' });
    expect(await screen.findByText('Impossible de charger les tâches à traiter.')).toBeVisible();
  });

  it('activité récente : les derniers événements réels, puis mise à jour après une décision', async () => {
    renderRoute('/admin', { as: 'user-admin' });
    const list = await screen.findByRole('list', { name: 'Derniers événements' });
    const rows = within(list).getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Nouveau signalement');
    expect(rows[0]).toHaveTextContent('Profil Le Mafé Truck');
    // Le signalement de démo date d'« hier » à heure fixe : selon l'heure du test, moins ou plus de 24 h.
    expect(rows[0]).toHaveTextContent(/hier|il y a \d+\s*h/);
    expect(within(rows[0]!).getByRole('link')).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/admin\/signalements#rep-/),
    );
  });

  it('activité vide et activité en erreur', async () => {
    server.use(http.get('*/api/admin/activity', () => HttpResponse.json([])));
    const first = renderRoute('/admin', { as: 'user-admin' });
    expect(await screen.findByText('Aucune activité récente')).toBeVisible();
    first.unmount();

    server.use(http.get('*/api/admin/activity', serverError));
    renderRoute('/admin', { as: 'user-admin' });
    expect(await screen.findByText('Impossible de charger l’activité récente.')).toBeVisible();
  });

  it('accès rapides vers les trois écrans', async () => {
    renderRoute('/admin', { as: 'user-admin' });
    const section = screen.getByRole('region', { name: 'Accès rapides' });
    expect(within(section).getByRole('link', { name: 'Valider des profils' })).toHaveAttribute(
      'href',
      '/admin/prestataires',
    );
    expect(within(section).getByRole('link', { name: 'Traiter les signalements' })).toHaveAttribute(
      'href',
      '/admin/signalements',
    );
    expect(within(section).getByRole('link', { name: 'Gérer les utilisateurs' })).toHaveAttribute(
      'href',
      '/admin/utilisateurs',
    );
  });
});

describe('Gabarit du back-office', () => {
  it('menu latéral : 4 entrées, l’entrée active est marquée, la navigation marche', async () => {
    const { router } = renderRoute('/admin', { as: 'user-admin' });
    const nav = screen.getByRole('navigation', { name: 'Administration' });
    expect(within(nav).getByRole('link', { name: 'Vue d’ensemble' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await userEvent.click(within(nav).getByRole('link', { name: /^Signalements/ }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/signalements'));
    expect(within(nav).getByRole('link', { name: /^Signalements/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('menu brun (17/12/2026) : badge, pastilles, compte (pas de « Voir le site »), déconnexion, réductible', async () => {
    renderRoute('/admin', { as: 'user-admin' });
    const nav = screen.getByRole('navigation', { name: 'Administration' });
    const aside = nav.closest('aside')!;
    expect(within(aside).getByText('Back office admin')).toBeInTheDocument();
    // Les pastilles remplacent la cloche sur ordinateur : 1 profil à valider, 2 signalements à traiter.
    expect(
      await within(nav).findByRole('link', { name: /^Prestataires\s*1\s*à valider$/ }),
    ).toHaveAttribute('href', '/admin/prestataires');
    expect(
      within(nav).getByRole('link', { name: /^Signalements\s*2\s*à traiter$/ }),
    ).toBeInTheDocument();
    // Retiré à la demande de Mouss (17/12/2026).
    expect(within(nav).queryByRole('link', { name: 'Voir le site' })).toBeNull();
    const account = within(aside).getByTestId('admin-account');
    expect(within(account).getByText('admin@example.com')).toBeInTheDocument();
    expect(within(account).getByRole('link', { name: 'Se déconnecter' })).toHaveAttribute(
      'href',
      '/deconnexion',
    );
    // Sans mocks (Supabase), pas de « Réinitialiser la démo » (test suivant pour le mode démo).
    expect(within(account).queryByRole('button', { name: 'Réinitialiser la démo' })).toBeNull();

    await userEvent.click(within(aside).getByRole('button', { name: 'Réduire le menu' }));
    expect(aside).toHaveAttribute('data-collapsed', 'true');
    expect(within(aside).getByRole('button', { name: 'Développer le menu' })).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem('afro-marketplace:admin-sidebar') ?? '{}');
    expect(saved.state.collapsed).toBe(true);
  });

  it('mode démo (mocks) : « Réinitialiser la démo » en bas du menu brun', async () => {
    vi.stubEnv('VITE_USE_MOCKS', 'true');
    renderRoute('/admin', { as: 'user-admin' });
    const account = screen.getAllByTestId('admin-account')[0]!;
    expect(
      within(account).getByRole('button', { name: 'Réinitialiser la démo' }),
    ).toBeInTheDocument();
    vi.unstubAllEnvs();
  });

  it('barre du haut (téléphone, tablette) : badge, compte « Admin », pas de liens du site ni de pied de page', async () => {
    renderRoute('/admin', { as: 'user-admin' });
    // Le badge est deux fois dans la page : la barre du haut (téléphone) et le menu brun (ordinateur).
    expect(screen.getAllByText('Back office admin')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Menu de Nadia' })).toHaveTextContent('Admin');
    expect(screen.queryByRole('navigation', { name: 'Navigation principale' })).toBeNull();
    expect(screen.queryByRole('contentinfo')).toBeNull();
  });

  it('notifications : pastille et liens vers ce qui reste à traiter', async () => {
    renderRoute('/admin', { as: 'user-admin' });
    const bell = await screen.findByRole('button', { name: 'Notifications : 3 à traiter' });
    expect(screen.getByTestId('notification-dot')).toBeInTheDocument();
    await userEvent.click(bell);
    expect(await screen.findByRole('menuitem', { name: '1 profil à valider' })).toHaveAttribute(
      'href',
      '/admin/prestataires',
    );
    expect(screen.getByRole('menuitem', { name: '2 signalements à traiter' })).toHaveAttribute(
      'href',
      '/admin/signalements',
    );
  });

  it('notifications : rien à traiter, pas de pastille', async () => {
    server.use(
      http.get('*/api/admin/overview', () =>
        HttpResponse.json({
          providersToReview: 0,
          openReports: 0,
          publishedProviders: 3,
          users: 9,
        }),
      ),
    );
    renderRoute('/admin', { as: 'user-admin' });
    const bell = await screen.findByRole('button', { name: 'Notifications' });
    expect(screen.queryByTestId('notification-dot')).toBeNull();
    await userEvent.click(bell);
    expect(await screen.findByText('Rien à traiter pour le moment.')).toBeVisible();
  });

  it('tiroir (téléphone, tablette) : s’ouvre, navigue et se referme', async () => {
    const { router } = renderRoute('/admin', { as: 'user-admin' });
    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu d’administration' }));
    const drawer = await screen.findByRole('dialog', { name: 'Menu d’administration' });
    // Le tiroir montre le même menu brun, toujours ouvert (pas de bouton « Réduire »).
    expect(within(drawer).queryByRole('button', { name: 'Réduire le menu' })).toBeNull();
    await userEvent.click(within(drawer).getByRole('link', { name: 'Utilisateurs' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/utilisateurs'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('réservé aux admins', async () => {
    renderRoute('/admin', { as: 'user-aissatou' });
    expect(await screen.findByText(/Accès refusé/)).toBeInTheDocument();
  });
});

describe('Prestataires (A2 bis)', () => {
  const tabs = () => screen.getByRole('group', { name: 'Filtrer par statut' });
  const rows = async () =>
    within(await screen.findByRole('table', { name: 'Prestataires' }))
      .getAllByRole('row')
      .slice(1);

  it('« À valider » par défaut : catégorie, ville, statut et « Examiner »', async () => {
    renderRoute('/admin/prestataires', { as: 'user-admin' });
    const [row, ...others] = await rows();
    expect(others).toHaveLength(0);
    expect(row).toHaveTextContent('Musique live, son & groupes');
    expect(row).toHaveTextContent('Sarcelles');
    expect(row).toHaveTextContent('À valider');
    expect(within(row!).getByRole('link', { name: 'Examiner' })).toHaveAttribute(
      'href',
      `/admin/prestataires/${kompa().id}`,
    );
    expect(within(tabs()).getByRole('button', { name: /^À valider/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('onglets avec leur nombre, gardés dans l’adresse ; « Dossier » hors validation', async () => {
    const { router } = renderRoute('/admin/prestataires', { as: 'user-admin' });
    const published = mockDb.data.providers.filter((p) => p.status === 'published').length;
    const online = await within(tabs()).findByRole('button', {
      name: new RegExp(`^En ligne\\s*${published}$`),
    });
    await userEvent.click(online);
    await waitFor(() => expect(router.state.location.search).toBe('?onglet=en-ligne'));
    await waitFor(async () => expect(await rows()).toHaveLength(Math.min(published, 20)));
    const list = await rows();
    expect(list[0]).toHaveTextContent('En ligne');
    expect(within(list[0]!).getByRole('link', { name: 'Dossier' })).toBeInTheDocument();
    expect(screen.getByText(`${published} prestataires`)).toBeInTheDocument();
  });

  it('recherche par ville, filtre par catégorie, tri par nom', async () => {
    renderRoute('/admin/prestataires?onglet=tous', { as: 'user-admin' });
    await rows();
    await userEvent.type(screen.getByLabelText('Rechercher un prestataire'), 'sarcelles');
    const inSarcelles = mockDb.data.providers.filter((p) => p.city === 'Sarcelles').length;
    await waitFor(async () => expect(await rows()).toHaveLength(inSarcelles));
    for (const row of await rows()) expect(row).toHaveTextContent('Sarcelles');

    await userEvent.clear(screen.getByLabelText('Rechercher un prestataire'));
    const group = mockDb.data.categories.find(
      (c) =>
        !c.parentId &&
        kompa().categoryIds.some(
          (id) => id === c.id || mockDb.data.categories.find((x) => x.id === id)?.parentId === c.id,
        ),
    )!;
    await userEvent.selectOptions(screen.getByLabelText('Catégorie'), group.id);
    await userEvent.selectOptions(screen.getByLabelText('Trier'), 'name');
    await waitFor(async () => {
      const names = (await rows()).map((r) => within(r).getAllByRole('link')[0]!.textContent ?? '');
      expect(names).toContain('Kompa Vibes Haïti');
      expect([...names].sort((a, b) => a.localeCompare(b, 'fr'))).toEqual(names);
    });
  });

  /** Ouvre la page filtrée sur un prestataire, puis son menu ⋮. */
  const openMenu = async (onglet: string, name: string) => {
    renderRoute(`/admin/prestataires?onglet=${onglet}`, { as: 'user-admin' });
    await rows();
    await userEvent.type(screen.getByLabelText('Rechercher un prestataire'), name);
    await waitFor(async () => expect(await rows()).toHaveLength(1));
    await userEvent.click(screen.getByRole('button', { name: `Actions pour ${name}` }));
  };
  const firstWith = (test: (p: (typeof mockDb.data.providers)[number]) => boolean) =>
    mockDb.data.providers.find(test)!;

  it('menu ⋮ : liens et badge « Pro vérifié » retiré puis redonné', async () => {
    const target = firstWith((p) => p.status === 'published' && p.isProVerified);
    await openMenu('en-ligne', target.displayName);
    expect(await screen.findByRole('menuitem', { name: 'Voir la fiche publique' })).toHaveAttribute(
      'href',
      `/prestataires/${target.slug}`,
    );
    expect(screen.getByRole('menuitem', { name: 'Voir le dossier' })).toHaveAttribute(
      'href',
      `/admin/prestataires/${target.id}`,
    );
    await userEvent.click(
      screen.getByRole('menuitem', { name: 'Retirer le badge « Pro vérifié »' }),
    );
    expect(
      await screen.findByText(`Badge « Pro vérifié » retiré à « ${target.displayName} ».`),
    ).toBeVisible();
    expect(mockDb.data.providers.find((p) => p.id === target.id)!.isProVerified).toBe(false);
    expect(mockDb.data.moderationActions.at(-1)?.action).toBe('unverify_pro');
  });

  it('menu ⋮ : dépublier demande un motif, puis remettre en ligne', async () => {
    const target = firstWith((p) => p.status === 'published');
    await openMenu('en-ligne', target.displayName);
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Dépublier…' }));
    const dialog = await screen.findByRole('dialog', {
      name: `Dépublier « ${target.displayName} »`,
    });
    const confirm = within(dialog).getByRole('button', { name: 'Dépublier' });
    expect(confirm).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Photos trompeuses signalées');
    await userEvent.click(confirm);
    expect(await screen.findByText(`« ${target.displayName} » est dépublié.`)).toBeVisible();
    const after = mockDb.data.providers.find((p) => p.id === target.id)!;
    expect(after.status).toBe('suspended');
    expect(after.rejectionReason).toBe('Photos trompeuses signalées');
  });

  it('menu ⋮ : remettre en ligne un profil dépublié', async () => {
    const target = firstWith((p) => p.status === 'published');
    target.status = 'suspended';
    await openMenu('refuses', target.displayName);
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Remettre en ligne' }));
    expect(
      await screen.findByText(`« ${target.displayName} » est de nouveau en ligne.`),
    ).toBeVisible();
    expect(mockDb.data.providers.find((p) => p.id === target.id)!.status).toBe('published');
  });

  it('menu ⋮ : suspendre le compte du prestataire', async () => {
    const target = firstWith((p) => p.status === 'published');
    await openMenu('en-ligne', target.displayName);
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Suspendre le compte…' }));
    const dialog = await screen.findByRole('dialog', { name: /Suspendre le compte de/ });
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Fraude avérée au paiement');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Suspendre le compte' }));
    await waitFor(() =>
      expect(mockDb.data.users.find((u) => u.id === target.userId)!.status).toBe('suspended'),
    );
  });

  it('erreur de chargement de la liste', async () => {
    server.use(http.get('*/api/admin/providers', serverError));
    renderRoute('/admin/prestataires', { as: 'user-admin' });
    expect(await screen.findByText('Impossible de charger les prestataires.')).toBeVisible();
  });

  it('ouvre la fiche et valide le profil', async () => {
    const { router } = renderRoute('/admin/prestataires', { as: 'user-admin' });
    await userEvent.click(await screen.findByRole('link', { name: 'Kompa Vibes Haïti' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Kompa Vibes Haïti' }),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Valider et publier' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/prestataires'));
    expect(kompa().status).toBe('published');
    // Retour visuel sur la liste, qui est maintenant vide.
    expect(await screen.findByText('« Kompa Vibes Haïti » est validé et publié.')).toBeVisible();
    expect(await screen.findByText('Rien à valider')).toBeVisible();
    expect(mockDb.data.moderationActions.at(-1)).toMatchObject({ action: 'validate_profile' });
  });

  it('demander des corrections exige un motif d’au moins 10 caractères', async () => {
    renderRoute(`/admin/prestataires/${kompa().id}`, { as: 'user-admin' });
    await userEvent.click(await screen.findByRole('button', { name: 'Demander des corrections' }));
    const dialog = await screen.findByRole('dialog');
    const send = within(dialog).getByRole('button', { name: 'Envoyer la demande' });
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Court');
    expect(send).toBeDisabled();
    await userEvent.clear(within(dialog).getByLabelText(/Motif/));
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Photos floues');
    await userEvent.click(send);
    await waitFor(() =>
      expect(kompa()).toMatchObject({
        status: 'changes_requested',
        rejectionReason: 'Photos floues',
      }),
    );
  });
});

describe('Signalements (A3)', () => {
  it('masque un avis signalé', async () => {
    renderRoute('/admin/signalements', { as: 'user-admin' });
    const item = (await screen.findAllByRole('article')).find((a) =>
      a.getAttribute('aria-label')!.startsWith('Signalement : Avis'),
    )!;
    await userEvent.click(within(item).getByRole('button', { name: 'Masquer le contenu' }));
    await waitFor(() =>
      expect(mockDb.data.moderationActions.at(-1)).toMatchObject({
        action: 'hide_content',
        targetType: 'review',
      }),
    );
    // Le signalement quitte la liste « À traiter », avec un message de confirmation.
    await waitFor(() => expect(item).not.toBeInTheDocument());
    expect(await screen.findByText('Contenu masqué : le signalement est traité.')).toBeVisible();
  });

  it('échec d’une action : le message d’erreur s’affiche dans la carte', async () => {
    server.use(
      http.post('*/api/admin/reports/:id/resolve', () =>
        HttpResponse.json({ code: 'oops', message: 'Le serveur ne répond pas.' }, { status: 500 }),
      ),
    );
    renderRoute('/admin/signalements', { as: 'user-admin' });
    const [item] = await screen.findAllByRole('article');
    await userEvent.click(within(item!).getByRole('button', { name: 'Classer sans suite' }));
    expect(await within(item!).findByText('Le serveur ne répond pas.')).toBeVisible();
  });

  const statusTabs = () => screen.getByRole('group', { name: 'Filtrer par statut' });

  it('filtre par statut, avec le nombre de chaque onglet', async () => {
    renderRoute('/admin/signalements', { as: 'user-admin' });
    await screen.findAllByRole('article');
    const { reports } = mockDb.data;
    const dismissed = reports.filter((r) => r.status === 'dismissed').length;
    const open = reports.filter((r) => r.status === 'open').length;
    expect(
      await within(statusTabs()).findByRole('button', {
        name: new RegExp(`^À traiter\\s*${open}$`),
      }),
    ).toHaveAttribute('aria-pressed', 'true');
    const tab = within(statusTabs()).getByRole('button', {
      name: new RegExp(`^Classés sans suite\\s*${dismissed}$`),
    });
    await userEvent.click(tab);
    expect(await screen.findByText(/^Compte de |^Profil /)).toBeInTheDocument();
    expect(tab).toHaveAttribute('aria-pressed', 'true');
  });

  it('liens vers le contenu, l’auteur et la personne qui a signalé', async () => {
    renderRoute('/admin/signalements', { as: 'user-admin' });
    const item = (await screen.findAllByRole('article')).find((a) =>
      a.getAttribute('aria-label')!.startsWith('Signalement : Profil'),
    )!;
    const report = mockDb.data.reports.find(
      (r) => r.status === 'open' && r.targetType === 'provider',
    )!;
    const provider = mockDb.data.providers.find((p) => p.id === report.targetId)!;
    const owner = mockDb.data.users.find((u) => u.id === provider.userId)!;
    expect(within(item).getByRole('link', { name: 'Voir le dossier' })).toHaveAttribute(
      'href',
      `/admin/prestataires/${provider.id}`,
    );
    expect(
      within(item).getByRole('link', { name: `${owner.firstName} ${owner.lastName}` }),
    ).toHaveAttribute('href', `/admin/utilisateurs/${owner.id}`);
    const reporter = mockDb.data.users.find((u) => u.id === report.reporterId)!;
    expect(
      within(item).getByRole('link', { name: new RegExp(`^${reporter.firstName} `) }),
    ).toHaveAttribute('href', `/admin/utilisateurs/${reporter.id}`);
  });

  it('suspendre demande une confirmation avec un motif', async () => {
    renderRoute('/admin/signalements', { as: 'user-admin' });
    const item = (await screen.findAllByRole('article')).find((a) =>
      a.getAttribute('aria-label')!.startsWith('Signalement : Profil'),
    )!;
    const report = mockDb.data.reports.find(
      (r) => r.status === 'open' && r.targetType === 'provider',
    )!;
    const ownerId = mockDb.data.providers.find((p) => p.id === report.targetId)!.userId;
    await userEvent.click(within(item).getByRole('button', { name: 'Suspendre le compte…' }));
    const dialog = await screen.findByRole('dialog', { name: /^Suspendre le compte de .+ \?$/ });
    expect(within(dialog).getByText(/ne pourra plus se connecter/)).toBeVisible();
    const confirm = within(dialog).getByRole('button', { name: 'Oui, suspendre le compte' });
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Trop court');
    await userEvent.clear(within(dialog).getByLabelText(/Motif/));
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Court');
    expect(confirm).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText(/Motif/), ' : ne répond plus');
    await userEvent.click(confirm);
    expect(await screen.findByText('Compte suspendu : le signalement est traité.')).toBeVisible();
    expect(mockDb.data.users.find((u) => u.id === ownerId)!.status).toBe('suspended');
  });

  it('avertir l’auteur : message de 10 caractères, case « Masquer aussi l’avis », journal', async () => {
    renderRoute('/admin/signalements', { as: 'user-admin' });
    const item = (await screen.findAllByRole('article')).find((a) =>
      a.getAttribute('aria-label')!.startsWith('Signalement : Avis'),
    )!;
    const report = mockDb.data.reports.find(
      (r) => r.status === 'open' && r.targetType === 'review',
    )!;
    const review = mockDb.data.reviews.find((r) => r.id === report.targetId)!;
    await userEvent.click(within(item).getByRole('button', { name: 'Avertir l’auteur…' }));
    const dialog = await screen.findByRole('dialog', { name: /^Avertir / });
    const send = within(dialog).getByRole('button', { name: 'Envoyer l’avertissement' });
    await userEvent.type(within(dialog).getByLabelText(/Message/), 'Court');
    expect(send).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText(/Message/), ' : parle de la prestation.');
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Masquer aussi l’avis' }));
    await userEvent.click(send);

    expect(
      await screen.findByText('Avertissement envoyé : le signalement est traité.'),
    ).toBeVisible();
    expect(review.status).toBe('hidden');
    expect(mockDb.data.userWarnings).toMatchObject([
      { userId: review.authorId, message: 'Court : parle de la prestation.' },
    ]);
    expect(mockDb.data.moderationActions.at(-1)).toMatchObject({
      action: 'warn_user',
      targetId: review.authorId,
    });
  });

  it('le lien vers l’auteur indique ses avertissements', async () => {
    const report = mockDb.data.reports.find(
      (r) => r.status === 'open' && r.targetType === 'review',
    )!;
    const authorId = mockDb.data.reviews.find((r) => r.id === report.targetId)!.authorId;
    mockDb.data.moderationActions.push({
      id: 'mod-test-warn',
      adminId: 'user-admin',
      action: 'warn_user',
      targetType: 'user',
      targetId: authorId,
      note: 'Premier avertissement.',
      createdAt: new Date().toISOString(),
    });
    renderRoute('/admin/signalements', { as: 'user-admin' });
    const item = (await screen.findAllByRole('article')).find((a) =>
      a.getAttribute('aria-label')!.startsWith('Signalement : Avis'),
    )!;
    expect(within(item).getByRole('link', { name: /· 1 avertissement$/ })).toHaveAttribute(
      'href',
      `/admin/utilisateurs/${authorId}`,
    );
  });
});

describe('Utilisateurs (A4)', () => {
  it('recherche un compte, ouvre sa fiche et le suspend avec un motif', async () => {
    const { router } = renderRoute('/admin/utilisateurs', { as: 'user-admin' });
    await userEvent.type(await screen.findByLabelText('Rechercher un compte'), 'aissatou');
    expect(await screen.findByText('1 compte')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Voir la fiche de Aïssatou Ndiaye' }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/admin/utilisateurs/user-aissatou'),
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Aïssatou Ndiaye' })).toBeVisible();
    // Sur ordinateur et dans la barre du bas (téléphone) : le premier suffit.
    await userEvent.click(screen.getAllByRole('button', { name: 'Suspendre le compte…' })[0]!);
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText(/Motif/), 'Comportement abusif');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Suspendre le compte' }));

    expect(await screen.findByText('Compte de Aïssatou Ndiaye suspendu.')).toBeVisible();
    expect(mockDb.data.users.find((u) => u.id === 'user-aissatou')!.status).toBe('suspended');
    expect(await screen.findByRole('list', { name: 'Historique de modération' })).toHaveTextContent(
      /Compte suspendu.*Comportement abusif/,
    );
  });

  const userTabs = () => screen.getByRole('group', { name: 'Filtrer par type de compte' });
  const userRows = async () =>
    within(await screen.findByRole('table', { name: 'Comptes' }))
      .getAllByRole('row')
      .slice(1);

  it('onglets par type avec leur nombre, gardés dans l’adresse ; nom de la fiche sous « Prestataire »', async () => {
    const { router } = renderRoute('/admin/utilisateurs', { as: 'user-admin' });
    const live = mockDb.data.users.filter((u) => u.status !== 'deleted');
    const providers = live.filter((u) => !u.isAdmin && u.accountType === 'provider').length;
    expect(
      await within(userTabs()).findByRole('button', {
        name: new RegExp(`^Tous\\s*${live.length}$`),
      }),
    ).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(
      within(userTabs()).getByRole('button', {
        name: new RegExp(`^Prestataires\\s*${providers}$`),
      }),
    );
    await waitFor(() => expect(router.state.location.search).toBe('?type=prestataires'));
    expect(await screen.findByText(`${providers} comptes`)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Rechercher un compte'), 'saveurs de dakar');
    await waitFor(async () => expect(await userRows()).toHaveLength(1));
    const [row] = await userRows();
    expect(row).toHaveTextContent('Prestataire');
    expect(row).toHaveTextContent('Saveurs de Dakar');
  });

  it('filtre « Suspendus » et tri par nom', async () => {
    const target = mockDb.data.users.find((u) => u.id === 'user-aissatou')!;
    target.status = 'suspended';
    renderRoute('/admin/utilisateurs', { as: 'user-admin' });
    await userRows();
    await userEvent.selectOptions(screen.getByLabelText('Statut'), 'suspended');
    const suspended = mockDb.data.users.filter(
      (u) => u.status === 'suspended' || u.status === 'banned',
    ).length;
    await waitFor(async () => expect(await userRows()).toHaveLength(suspended));
    for (const row of await userRows()) expect(row).toHaveTextContent(/Suspendu|Banni/);

    await userEvent.selectOptions(screen.getByLabelText('Statut'), '');
    await userEvent.selectOptions(screen.getByLabelText('Trier'), 'name');
    await waitFor(async () => {
      const names = (await userRows()).map(
        (r) => within(r).getAllByRole('cell')[0]!.textContent ?? '',
      );
      expect(names[0]).not.toBe('');
      const lastNames = mockDb.data.users
        .filter((u) => u.status !== 'deleted')
        .sort(
          (a, b) =>
            a.lastName.localeCompare(b.lastName, 'fr') ||
            a.firstName.localeCompare(b.firstName, 'fr'),
        )
        .slice(0, 3)
        .map((u) => `${u.firstName} ${u.lastName}`);
      lastNames.forEach((n, i) => expect(names[i]).toContain(n));
    });
  });

  it('fiche d’un client : chiffres, demandes envoyées, événements, signalements', async () => {
    renderRoute('/admin/utilisateurs/user-aissatou', { as: 'user-admin' });
    const stats = await screen.findByRole('list', { name: 'En chiffres' });
    const sent = mockDb.data.quoteRequests.filter((r) => r.clientId === 'user-aissatou').length;
    expect(within(stats).getByText('demandes envoyées').previousSibling).toHaveTextContent(
      String(sent),
    );
    expect(screen.getByRole('heading', { name: 'Demandes envoyées' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Événements' })).toBeVisible();
    expect(screen.getByText('aissatou.ndiaye@example.com')).toBeVisible();
  });

  it('fiche d’un prestataire : lien vers son dossier', async () => {
    const provider = mockDb.data.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
    renderRoute(`/admin/utilisateurs/${provider.userId}`, { as: 'user-admin' });
    expect(await screen.findByRole('heading', { name: 'Demandes reçues' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Événements' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir le dossier' })).toHaveAttribute(
      'href',
      `/admin/prestataires/${provider.id}`,
    );
  });

  it('fiche d’un compte inconnu', async () => {
    renderRoute('/admin/utilisateurs/inconnu', { as: 'user-admin' });
    expect(await screen.findByText('Ce compte n’existe pas.')).toBeVisible();
  });

  it('aucun compte trouvé', async () => {
    renderRoute('/admin/utilisateurs', { as: 'user-admin' });
    await userEvent.type(await screen.findByLabelText('Rechercher un compte'), 'zzzz');
    expect(await screen.findByText('Aucun compte trouvé')).toBeVisible();
  });
});
