import { mockDb } from '@afro/common/mocks';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { useFavoritesStore } from '@/stores/favorites';
import { usePhoneNavbarStore } from '@/stores/phoneNavbar';
import { controlIntersectionObserver } from '@/test/intersectionObserver';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/**
 * L'en-tête des pages racines d'onglet sur téléphone (`useTabRootHeader` : Favoris, Mes événements, Messages, Profil) : invisible en haut, il apparaît avec
 * le titre quand le grand titre de la page sort de l'écran, et disparaît quand il revient.
 */
simulatePhoneViewport();
const { setVisible, observers } = controlIntersectionObserver();

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
  });
}
afterEach(() => scrollTo(0));

const tabRootHeader = () => screen.getByTestId('tab-root-header');

/** Vérifie le cycle complet : caché en haut, révélé quand `title` sort, caché quand il revient. */
function expectRevealCycle(titleElement: Element, title: string) {
  const header = tabRootHeader();
  expect(header).toHaveAttribute('data-revealed', 'false');
  expect(header).toHaveAttribute('aria-hidden', 'true');
  // La hauteur de la barre est retirée de la zone observée.
  expect(observers.find((o) => o.targets.includes(titleElement))?.rootMargin).toBe(
    '-64px 0px 0px 0px',
  );
  // Le titre passe sous la barre pendant le défilement : elle apparaît.
  scrollTo(300);
  setVisible(titleElement, false);
  expect(header).toHaveAttribute('data-revealed', 'true');
  expect(header).not.toHaveAttribute('aria-hidden');
  expect(within(header).getByTestId('sticky-title')).toHaveTextContent(title);
  // Pas de Retour : la barre d'onglets du bas sert à naviguer.
  expect(within(header).queryByRole('button', { name: /Retour/ })).toBeNull();
  // En remontant : le titre revient, la barre disparaît.
  setVisible(titleElement, true);
  expect(header).toHaveAttribute('data-revealed', 'false');
  scrollTo(0);
}

/** La barre d'onglets reste, la navbar ne revient pas, pas d'en-tête de secours. */
function expectTabBarOnly() {
  expect(screen.getByRole('navigation', { name: 'Onglets' })).toBeInTheDocument();
  expect(screen.queryByTestId('phone-fallback-header')).toBeNull();
  expect(usePhoneNavbarStore.getState().requests).toBe(0);
}

describe('useTabRootHeader (pages racines des onglets, téléphone)', () => {
  it('Favoris : titre « Favoris », sans action', async () => {
    useFavoritesStore.getState().toggle(mockDb.data.providers[0]!.id);
    renderRoute('/favoris');
    const title = await screen.findByRole('heading', { level: 1, name: 'Favoris' });
    expectRevealCycle(title, 'Favoris');
    expect(within(tabRootHeader()).queryByRole('link')).toBeNull();
    expectTabBarOnly();
  });

  it('Mes événements : titre et « + » (le bouton Créer de la page est là)', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    const title = await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    await screen.findByRole('list', { name: 'Mes événements' });
    expectRevealCycle(title, 'Mes événements');
    scrollTo(300);
    setVisible(title, false);
    expect(
      within(tabRootHeader()).getByRole('link', { name: 'Créer un événement' }),
    ).toHaveAttribute('href', '/evenements/nouveau');
    expectTabBarOnly();
  });

  it('Mes événements sans événement : le « + » aussi (l’en-tête de la page l’a toujours)', async () => {
    renderRoute('/evenements', { as: 'user-ibrahim' });
    const title = await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    await screen.findByRole('heading', { name: 'Aucun événement pour le moment' });
    scrollTo(300);
    setVisible(title, false);
    expect(
      within(tabRootHeader()).getByRole('link', { name: 'Créer un événement' }),
    ).toHaveAttribute('href', '/evenements/nouveau');
  });

  it('en haut de la page, rien : même si le titre est déjà sous la place de la barre', async () => {
    renderRoute('/evenements', { as: 'user-aissatou' });
    const title = await screen.findByRole('heading', { level: 1, name: 'Mes événements' });
    // « Mes événements » commence à moins de 64 px du haut : l'observateur le voit sous la barre.
    setVisible(title, false);
    expect(tabRootHeader()).toHaveAttribute('data-revealed', 'false');
    scrollTo(1);
    expect(tabRootHeader()).toHaveAttribute('data-revealed', 'true');
  });

  it('Profil : titre « Profil », révélé quand l’en-tête du profil (photo, nom) sort', async () => {
    renderRoute('/espace/compte', { as: 'user-aissatou' });
    const home = await screen.findByTestId('account-home');
    const profileHeader = within(home).getByRole('link', {
      name: /informations personnelles/,
    }).parentElement!;
    expectRevealCycle(profileHeader, 'Profil');
    expectTabBarOnly();
  });

  it('Profil, sous-rubrique (?rubrique=) : son propre en-tête, pas de barre de page racine', async () => {
    renderRoute('/espace/compte?rubrique=securite', { as: 'user-aissatou' });
    await screen.findByTestId('account-section-screen');
    expect(screen.queryByTestId('tab-root-header')).toBeNull();
  });

  it('Messages : titre « Messages », la loupe et « ⋮ » restent dans la page', async () => {
    renderRoute('/espace/messages', { as: 'user-aissatou' });
    const title = await screen.findByRole('heading', { level: 1, name: 'Messages' });
    expectRevealCycle(title, 'Messages');
    expect(within(tabRootHeader()).queryByRole('button')).toBeNull();
    expectTabBarOnly();
  });

  it('Messages en mode sélection : pas de barre (le mode a son propre en-tête)', async () => {
    renderRoute('/espace/messages', { as: 'user-aissatou' });
    await screen.findByRole('heading', { level: 1, name: 'Messages' });
    expect(tabRootHeader()).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Options' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Choisir des discussions' }));
    await screen.findByRole('heading', { level: 1, name: 'Choisir des discussions' });
    expect(screen.queryByTestId('tab-root-header')).toBeNull();
  });

  it('Messages d’un prestataire (/pro/messages) : pas de barre, la liste n’a pas de grand titre (sprint T6)', async () => {
    renderRoute('/pro/messages', { as: 'user-saveurs-de-dakar' });
    await screen.findByTestId('pro-phone-messages');
    expect(screen.queryByTestId('tab-root-header')).toBeNull();
  });

  it('« Mon compte » d’un prestataire : la barre aussi (racine de son onglet « Profil »)', async () => {
    renderRoute('/pro/compte', { as: 'user-saveurs-de-dakar' });
    await screen.findByTestId('account-home');
    expect(screen.getByTestId('tab-root-header')).toBeInTheDocument();
  });
});
