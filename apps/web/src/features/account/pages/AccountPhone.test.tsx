import { mockDb } from '@afro/common/mocks';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

const CLIENT = 'user-aissatou';
const savedUser = () => mockDb.data.users.find((u) => u.id === CLIENT)!;
const PROVIDER = () =>
  mockDb.data.users.find((u) => u.accountType === 'provider' && !u.isAdmin)!.id;

simulatePhoneViewport();

const home = () => screen.getByTestId('account-home');

describe('« Mon compte » sur téléphone : l’accueil', () => {
  it('cliente : photo, nom, badge, puis les cartes Demandes et réservations, Mon compte et Aide', async () => {
    renderRoute('/espace/compte', { as: CLIENT });
    expect(await screen.findByTestId('account-home')).toBeInTheDocument();
    const user = savedUser();
    // Pas de bannière ni de menu des rubriques ; un titre masqué.
    expect(screen.queryByTestId('account-banner')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Rubriques du compte' })).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Mon compte' })).toHaveClass('sr-only');

    expect(within(home()).getByText(user.email)).toBeInTheDocument();
    expect(within(home()).getByTestId('account-type-badge')).toHaveTextContent('Particulier');
    expect(
      within(home()).getByRole('button', { name: 'Changer la photo de profil' }),
    ).toBeVisible();
    expect(
      within(home()).getByRole('link', {
        name: `${user.firstName} ${user.lastName} : informations personnelles`,
      }),
    ).toHaveAttribute('href', '/espace/compte?rubrique=informations');

    const titles = within(home())
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent);
    expect(titles).toEqual(['Demandes et réservations', 'Mon compte', 'Aide']);
    expect(within(home()).getByRole('link', { name: /^Mes demandes/ })).toHaveAttribute(
      'href',
      '/espace/demandes',
    );
    expect(within(home()).getByRole('link', { name: /^Mes réservations/ })).toHaveAttribute(
      'href',
      '/espace/reservations',
    );
    expect(within(home()).getByRole('link', { name: /^Sécurité/ })).toHaveAttribute(
      'href',
      '/espace/compte?rubrique=securite',
    );
    expect(within(home()).getByRole('link', { name: /^Mes avis/ })).toHaveAttribute(
      'href',
      '/espace/avis',
    );
    expect(screen.queryByRole('link', { name: /Devenir prestataire/ })).toBeNull();
  });

  it('« Mes demandes » s’ouvre depuis l’accueil, onglet « Profil » toujours actif', async () => {
    const { router } = renderRoute('/espace/compte', { as: CLIENT });
    await userEvent.click(
      await within(await screen.findByTestId('account-home')).findByRole('link', {
        name: /^Mes demandes/,
      }),
    );
    expect(router.state.location.pathname).toBe('/espace/demandes');
    expect(await screen.findByRole('heading', { level: 1, name: 'Mes demandes' })).toBeVisible();
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(within(tabs).getByRole('link', { name: 'Profil' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it.each([
    ['/espace/demandes', 'Mes demandes'],
    ['/espace/reservations', 'Mes réservations'],
    ['/espace/avis', 'Mes avis'],
  ])('%s : en-tête « ← titre » vers le Profil, un seul h1 (19/12/2026)', async (path, title) => {
    const { router } = renderRoute(path, { as: CLIENT });
    const header = await screen.findByTestId('phone-section-header');
    expect(within(header).getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await userEvent.click(within(header).getByRole('link', { name: 'Retour à Mon compte' }));
    expect(router.state.location.pathname).toBe('/espace/compte');
  });

  it('ouvre une rubrique en plein écran, puis revient à l’accueil', async () => {
    const { router } = renderRoute('/espace/compte', { as: CLIENT });
    await userEvent.click(await screen.findByRole('link', { name: /^Notifications/ }));
    expect(router.state.location.search).toBe('?rubrique=notifications');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Notifications' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Retour à Mon compte' }));
    expect(router.state.location.search).toBe('');
    expect(await screen.findByTestId('account-home')).toBeInTheDocument();
  });

  it('« Se déconnecter » demande confirmation, en panneau du bas', async () => {
    const { router } = renderRoute('/espace/compte', { as: CLIENT });
    await userEvent.click(
      await within(await screen.findByTestId('account-home')).findByRole('button', {
        name: 'Se déconnecter',
      }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Se déconnecter ?' });
    expect(dialog).toHaveAttribute('data-sheet-on-phone', 'true');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Se déconnecter' }));
    expect(router.state.location.pathname).not.toBe('/espace/compte');
  });

  it('prestataire : badge « Prestataire », ni « Mon activité » ni « Préférences »', async () => {
    renderRoute('/pro/compte', { as: PROVIDER() });
    expect(await screen.findByTestId('account-home')).toBeInTheDocument();
    expect(within(home()).getByTestId('account-type-badge')).toHaveTextContent('Prestataire');
    expect(within(home()).queryByRole('heading', { name: 'Mon activité' })).toBeNull();
    expect(within(home()).queryByRole('heading', { name: 'Demandes et réservations' })).toBeNull();
    expect(within(home()).queryByRole('link', { name: /^Préférences/ })).toBeNull();
    expect(within(home()).getByRole('link', { name: /^Notifications/ })).toHaveAttribute(
      'href',
      '/pro/compte?rubrique=notifications',
    );
  });
});

describe('« Mon compte » sur téléphone : notifications', () => {
  it('montre E-mail et SMS seulement, et garde la valeur « Application » à l’enregistrement', async () => {
    // Une valeur « Application » propre à l'app mobile, différente de l'e-mail : elle ne doit pas bouger.
    const user = savedUser();
    user.notificationPrefs = {
      ...user.notificationPrefs,
      messages: { ...user.notificationPrefs.messages, push: true },
      marketing: { ...user.notificationPrefs.marketing, push: false },
    };
    const pushBefore = Object.fromEntries(
      Object.entries(user.notificationPrefs).map(([topic, c]) => [topic, c.push]),
    );

    renderRoute('/espace/compte?rubrique=notifications', { as: CLIENT });
    const sms = await screen.findByRole('switch', { name: 'Nouveautés et offres par sms' });
    expect(
      screen.getByRole('switch', { name: 'Nouveaux messages par e-mail' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('switch', { name: /par application/ })).toBeNull();

    const smsBefore = savedUser().notificationPrefs.marketing.sms;
    await userEvent.click(sms);
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer les préférences' }));
    expect(await screen.findByText('Préférences enregistrées')).toBeInTheDocument();

    const after = savedUser().notificationPrefs;
    expect(after.marketing.sms).toBe(!smsBefore);
    expect(Object.fromEntries(Object.entries(after).map(([t, c]) => [t, c.push]))).toEqual(
      pushBefore,
    );
  });
});
