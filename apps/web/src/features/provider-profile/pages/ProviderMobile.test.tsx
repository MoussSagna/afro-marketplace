import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePhoneNavbarStore } from '@/stores/phoneNavbar';
import { renderRoute } from '@/test/renderRoute';

const URL = '/prestataires/saveurs-de-dakar';

/**
 * Un faux `IntersectionObserver` piloté par le test : `setVisible(élément, vrai/faux)` simule le h1 qui sort de
 * l'écran ou y revient (jsdom ne calcule aucune mise en page). Il note aussi la marge demandée.
 */
const observers: {
  callback: IntersectionObserverCallback;
  targets: Element[];
  rootMargin?: string;
}[] = [];
class ControlledObserver {
  private readonly entry: (typeof observers)[number];
  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.entry = { callback, targets: [], rootMargin: options?.rootMargin };
    observers.push(this.entry);
  }
  observe(target: Element) {
    this.entry.targets.push(target);
  }
  unobserve() {}
  disconnect() {
    this.entry.targets = [];
  }
  takeRecords() {
    return [];
  }
}
function setVisible(target: Element, isIntersecting: boolean, top = 0) {
  act(() => {
    for (const { callback, targets } of observers) {
      if (targets.includes(target))
        callback(
          [
            {
              target,
              isIntersecting,
              boundingClientRect: { top } as DOMRectReadOnly,
            } as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        );
    }
  });
}

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
  });
}

const original = globalThis.IntersectionObserver;
beforeEach(() => {
  observers.length = 0;
  globalThis.IntersectionObserver = ControlledObserver as unknown as typeof IntersectionObserver;
});
afterEach(() => {
  globalThis.IntersectionObserver = original;
  scrollTo(0);
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, 'share');
});

/** Ouvre la fiche et renvoie l'en-tête du téléphone, une fois le h1 affiché. */
async function openProfile() {
  const result = renderRoute(URL);
  const title = await screen.findByRole('heading', { level: 1, name: /Saveurs de Dakar/ });
  return { ...result, title, header: screen.getByTestId('provider-mobile-header') };
}

describe('Fiche prestataire sur téléphone : en-tête et pied fixes (comme l’app)', () => {
  it('en-tête : Retour à gauche, Partager et Favoris à droite ; il remplace la navbar', async () => {
    const { header, unmount } = await openProfile();

    expect(within(header).getByRole('button', { name: 'Retour' })).toBeInTheDocument();
    expect(
      within(header).getByRole('button', { name: 'Partager la fiche de Saveurs de Dakar' }),
    ).toBeInTheDocument();
    expect(
      within(header).getByRole('button', { name: 'Favori : Saveurs de Dakar' }),
    ).toBeInTheDocument();
    expect(header).toHaveClass('fixed', 'md:hidden');
    expect(usePhoneNavbarStore.getState().requests).toBe(1);
    unmount();
    expect(usePhoneNavbarStore.getState().requests).toBe(0);
  });

  it('transparent en haut de la page ; le fond apparaît après 40 px de défilement', async () => {
    const { header } = await openProfile();
    expect(header).toHaveAttribute('data-solid', 'false');

    scrollTo(30);
    expect(header).toHaveAttribute('data-solid', 'false');
    scrollTo(120);
    expect(header).toHaveAttribute('data-solid', 'true');
    scrollTo(0);
    expect(header).toHaveAttribute('data-solid', 'false');
  });

  it('le nom apparaît au centre quand le h1 sort de l’écran, et disparaît quand il revient', async () => {
    const { title } = await openProfile();
    const sticky = screen.getByTestId('provider-sticky-title');
    expect(sticky).toHaveTextContent('Saveurs de Dakar');
    expect(sticky).toHaveAttribute('aria-hidden', 'true'); // le h1 reste le titre de la page
    expect(sticky).toHaveAttribute('data-visible', 'false');
    // Le vrai h1 est observé, avec la hauteur de l'en-tête retirée du haut de l'écran.
    expect(observers.find((o) => o.targets.includes(title))?.rootMargin).toBe('-64px 0px 0px 0px');

    setVisible(title, false);
    expect(sticky).toHaveAttribute('data-visible', 'true');
    expect(sticky).toHaveClass('opacity-100');
    setVisible(title, true);
    expect(sticky).toHaveAttribute('data-visible', 'false');
    expect(sticky).toHaveClass('opacity-0');
  });

  it('la barre d’onglets collée en haut s’étire sur toute la largeur', async () => {
    await openProfile();
    const bar = screen.getByTestId('profile-tabs-bar');
    const marker = bar.previousElementSibling!; // le repère juste au-dessus de la barre
    expect(bar).toHaveClass('max-md:sticky');
    expect(bar).toHaveAttribute('data-stuck', 'false');

    // Le repère sort par le bas de l'écran (page courte, barre plus bas) : pas collée.
    setVisible(marker, false, 900);
    expect(bar).toHaveAttribute('data-stuck', 'false');
    // Le repère passe sous l'en-tête : collée, sans marges, bords droits.
    setVisible(marker, false, -20);
    expect(bar).toHaveAttribute('data-stuck', 'true');
    expect(bar).toHaveClass('max-sm:-mx-4');
    expect(screen.getByRole('tablist', { name: 'Sections du profil' })).toHaveClass(
      'max-md:rounded-none',
    );
    setVisible(marker, true, 200);
    expect(bar).toHaveAttribute('data-stuck', 'false');
  });

  it('Partager : la feuille de partage du téléphone quand elle existe', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    const { header } = await openProfile();

    await userEvent.click(within(header).getByRole('button', { name: /^Partager/ }));
    expect(share).toHaveBeenCalledWith({
      title: 'Saveurs de Dakar sur Wenzee',
      url: window.location.href,
    });
  });

  it('Partager sans feuille de partage : le lien est copié', async () => {
    const user = userEvent.setup(); // presse-papiers simulé par user-event
    const { header } = await openProfile();

    await user.click(within(header).getByRole('button', { name: /^Partager/ }));
    expect(await screen.findByText('Lien copié')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(window.location.href);
  });

  it('Retour : arrivé directement sur la fiche, on revient à l’accueil', async () => {
    const { header, router } = await openProfile();

    await userEvent.click(within(header).getByRole('button', { name: 'Retour' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });

  it('Retour : la page précédente quand il y en a une', async () => {
    const { router } = await openProfile();
    await act(() => router.navigate('/recherche'));
    await act(() => router.navigate(URL));
    await screen.findByRole('heading', { level: 1, name: /Saveurs de Dakar/ });

    await userEvent.click(
      within(screen.getByTestId('provider-mobile-header')).getByRole('button', { name: 'Retour' }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe('/recherche'));
  });

  it('pied fixe : « À partir de » et le prix à gauche, « Demander un devis » vers le formulaire existant', async () => {
    await openProfile();
    const footer = screen.getByTestId('provider-mobile-footer');

    expect(footer).toHaveClass('fixed', 'bottom-0', 'md:hidden');
    expect(footer).toHaveAttribute('data-provider-footer');
    expect(within(footer).getByText('À partir de')).toBeInTheDocument();
    expect(within(footer).getByText(/^450\s€$/)).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'Demander un devis' })).toHaveAttribute(
      'href',
      '/prestataires/saveurs-de-dakar/demande',
    );
  });
});
