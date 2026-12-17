import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/renderRoute';

function scrollTo(y: number) {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  fireEvent.scroll(window);
}

/** La navbar (le premier lien « Wenzee, accueil » est le sien ; le pied de page en a un aussi). */
function navbar() {
  return screen.getAllByRole('link', { name: 'Wenzee, accueil' })[0]!.closest('header')!;
}

describe('Navbar V2 : logo, Profil, Hamburger', () => {
  afterEach(() => scrollTo(0));

  it('le logo à gauche, Profil et Hamburger à droite, aucun lien au centre', async () => {
    renderRoute('/');

    await screen.findByRole('search', { name: 'Rechercher un prestataire' });
    const header = screen.getByRole('banner');
    // Le logo existant (accueil V2 : feed sur fond clair, plus de photo plein écran sous la barre).
    const logo = within(header).getByRole('img', { name: 'Wenzee' });
    expect(logo).toHaveAttribute('src', '/wenzee-logo.svg');
    // Plus de liens de navigation dans la barre.
    expect(within(header).queryByRole('navigation')).not.toBeInTheDocument();
    expect(within(header).getAllByRole('link')).toHaveLength(1); // le logo
    expect(within(header).queryByRole('link', { name: 'Favoris' })).not.toBeInTheDocument();
    expect(within(header).queryByRole('link', { name: 'S’inscrire' })).not.toBeInTheDocument();
    // Profil (déconnecté) : un bouton qui ouvre la modal « Se connecter ou s'inscrire ».
    expect(within(header).getByRole('button', { name: 'Se connecter' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(within(header).getByRole('button', { name: 'Ouvrir le menu' })).toBeInTheDocument();
  });

  it('fiche prestataire : toute la largeur, transparente sur la photo, fond blanc et compacte au défilement', async () => {
    renderRoute('/prestataires/saveurs-de-dakar');

    await screen.findByRole('heading', { level: 1, name: /Saveurs de Dakar/ });
    const header = navbar(); // la fiche a aussi un en-tête (sa couverture)
    const bar = within(header).getByTestId('navbar-bar');
    expect(header).toHaveClass('fixed', 'inset-x-0', 'bg-transparent');
    expect(header).toHaveAttribute('data-scrolled', 'false');
    expect(bar).toHaveClass('h-[72px]');
    expect(bar).not.toHaveClass('rounded-2xl');

    await act(async () => {
      scrollTo(300);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(header).toHaveAttribute('data-scrolled', 'true');
    expect(header).toHaveClass('bg-white');
    expect(header).not.toHaveClass('bg-transparent');
    expect(bar).toHaveClass('h-16');
    // Sur fond blanc : le logo d'origine, texte terre.
    expect(within(header).getByRole('img', { name: 'Wenzee' })).toHaveAttribute(
      'src',
      '/wenzee-logo.svg',
    );
  });

  it('se cache en descendant, revient en remontant, avec le fil de lecture', async () => {
    renderRoute('/');

    await screen.findByRole('search', { name: 'Rechercher un prestataire' });
    const header = screen.getByRole('banner');
    const progress = within(header).getByTestId('scroll-progress');
    expect(header).toHaveAttribute('data-hidden', 'false');
    expect(progress).toHaveClass('opacity-0'); // pas de trait tout en haut de la page

    await act(async () => {
      scrollTo(500);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    await act(async () => {
      scrollTo(900);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(header).toHaveAttribute('data-hidden', 'true');
    expect(header).toHaveClass('-translate-y-full', 'focus-within:translate-y-0');
    expect(progress).toHaveClass('opacity-100');

    await act(async () => {
      scrollTo(850);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(header).toHaveAttribute('data-hidden', 'false');
    expect(header).not.toHaveClass('-translate-y-full');
  });

  it('connecté : le hamburger ouvre le menu des pages, qui mène à une page et se referme', async () => {
    const { router } = renderRoute('/', { as: 'user-aissatou' });

    await userEvent.click(await screen.findByRole('button', { name: 'Ouvrir le menu' }));
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });
    expect(within(dialog).queryByRole('link', { name: 'Notre mission' })).not.toBeInTheDocument();
    // « Recherche » (l'accueil) est la page en cours ; plus de liste des catégories (08/12/2026).
    expect(within(dialog).getByRole('link', { name: 'Recherche' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(dialog).queryByRole('link', { name: 'Beauté & soins' })).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Se déconnecter' })).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('link', { name: 'Favoris' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Favoris' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/favoris');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('connecté : Profil mène directement au profil (« Mon compte »), sans menu', async () => {
    const { router } = renderRoute('/', { as: 'user-aissatou' });

    await screen.findByRole('search', { name: 'Rechercher un prestataire' });
    const header = screen.getByRole('banner');
    expect(within(header).queryByRole('button', { name: 'Se connecter' })).not.toBeInTheDocument();
    expect(within(header).queryByText('Aïssatou')).not.toBeInTheDocument(); // l'icône seule
    const profile = within(header).getByRole('link', { name: 'Profil de Aïssatou' });
    expect(profile).toHaveAttribute('href', '/espace/compte');
    await userEvent.click(profile);

    await waitFor(() => expect(router.state.location.pathname).toBe('/espace/compte'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('les autres pages ont la même barre, collée en haut, transparente avant le défilement', async () => {
    const { router } = renderRoute('/faq');

    await screen.findByRole('heading', { level: 1, name: 'Questions fréquentes' });
    const header = navbar();
    expect(header).not.toHaveAttribute('data-scrolled');
    expect(header).toHaveClass('sticky', 'bg-transparent');
    // Fond clair : le logo d'origine dès le départ.
    expect(within(header).getByRole('img', { name: 'Wenzee' })).toHaveAttribute(
      'src',
      '/wenzee-logo.svg',
    );
    // Profil ouvre la modal de connexion, sans quitter la page.
    await userEvent.click(within(header).getByRole('button', { name: 'Se connecter' }));
    expect(
      await screen.findByRole('dialog', { name: 'Se connecter ou s’inscrire' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/faq');
  });

  it('dans l’espace pro : badge, Profil et Hamburger, sans bascule de mode (V2-1a)', async () => {
    renderRoute('/pro', { as: 'user-saveurs-de-dakar' });

    await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' });
    const header = screen.getByRole('banner');
    expect(within(header).getByText('Espace pro')).toBeInTheDocument();
    expect(within(header).queryByRole('link', { name: /mode client/i })).not.toBeInTheDocument();
    expect(within(header).getByRole('link', { name: 'Profil de Mamadou' })).toHaveAttribute(
      'href',
      '/pro/compte',
    );
    // Le logo mène au tableau de bord, pas à l'accueil du côté client.
    expect(within(header).getByRole('link', { name: 'Wenzee, accueil' })).toHaveAttribute(
      'href',
      '/pro',
    );
    expect(within(header).getByRole('button', { name: 'Ouvrir le menu' })).toBeInTheDocument();
    // Les onglets du bas (téléphone) sont ceux du mode pro de l'app, et la navbar est cachée sur téléphone.
    const tabs = screen.getByRole('navigation', { name: 'Onglets' });
    expect(tabs).toHaveAttribute('data-side', 'provider');
    expect(header).toHaveClass('max-md:hidden');
  });

  it('un prestataire hors de son espace (page publique) garde la navbar, sans onglets', async () => {
    renderRoute('/faq', { as: 'user-saveurs-de-dakar' });
    await screen.findByRole('heading', { level: 1 });
    expect(
      screen.getAllByRole('link', { name: 'Wenzee, accueil' })[0]!.closest('header'),
    ).not.toHaveClass('max-md:hidden');
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).not.toBeInTheDocument();
  });

  it('le back-office garde sa barre brune, sans hamburger', async () => {
    renderRoute('/admin', { as: 'user-admin' });

    await screen.findAllByRole('link', { name: 'Wenzee, accueil' });
    const header = navbar();
    expect(header).toHaveClass('bg-foreground/95');
    expect(within(header).queryByTestId('navbar-bar')).not.toBeInTheDocument();
    expect(
      within(header).queryByRole('button', { name: 'Ouvrir le menu' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).not.toBeInTheDocument();
  });
});
