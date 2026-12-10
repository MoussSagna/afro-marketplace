import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { usePhoneNavbarStore } from '@/stores/phoneNavbar';
import { simulatePhoneViewport } from '@/test/phoneViewport';
import { renderRoute } from '@/test/renderRoute';

/** « Mon événement » sur téléphone : l'en-tête de page (`MobilePageHeader`) remplace la navbar. */
simulatePhoneViewport();

const WEDDING = '/evenements/evt-mariage-aissatou';

/** Un faux `IntersectionObserver` : le test dit quand le h1 sort de l'écran (jsdom ne calcule rien). */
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
function setVisible(target: Element, isIntersecting: boolean) {
  act(() => {
    for (const { callback, targets } of observers) {
      if (targets.includes(target))
        callback(
          [{ target, isIntersecting } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
    }
  });
}

const original = globalThis.IntersectionObserver;
beforeEach(() => {
  observers.length = 0;
  globalThis.IntersectionObserver = ControlledObserver as unknown as typeof IntersectionObserver;
});
afterEach(() => {
  globalThis.IntersectionObserver = original;
});

async function openWedding(path = WEDDING) {
  const result = renderRoute(path, { as: 'user-aissatou' });
  const title = await screen.findByRole('heading', { level: 1, name: 'Mariage de Aïssatou' });
  return { ...result, title, header: screen.getByTestId('mobile-page-header') };
}

describe('« Mon événement » sur téléphone', () => {
  it('en-tête : Retour et « ⋮ » ; plus de navbar ; une seule commande pour chaque action', async () => {
    const { header, unmount } = await openWedding();
    expect(within(header).getByRole('button', { name: 'Retour à mes événements' })).toBeVisible();
    expect(within(header).getByRole('button', { name: 'Options' })).toBeVisible();
    // Pas de « Partager » (lien d'invitation : V2).
    expect(within(header).getAllByRole('button')).toHaveLength(2);
    expect(usePhoneNavbarStore.getState().requests).toBe(1);
    // Aucun doublon dans la page : ni lien « Mes événements », ni second « ⋮ ».
    expect(screen.queryByRole('link', { name: 'Mes événements' })).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Options' })).toHaveLength(1);
    unmount();
    expect(usePhoneNavbarStore.getState().requests).toBe(0);
  });

  it('le menu « ⋮ » de l’en-tête : Modifier, et Supprimer avec confirmation', async () => {
    const { header } = await openWedding();
    await userEvent.click(within(header).getByRole('button', { name: 'Options' }));
    expect(screen.getByRole('menuitem', { name: 'Modifier l’événement' })).toHaveAttribute(
      'href',
      `${WEDDING}/modifier`,
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Supprimer l’événement' }));
    expect(await screen.findByRole('dialog', { name: 'Supprimer l’événement ?' })).toBeVisible();
  });

  it('le nom apparaît au centre quand le h1 du bandeau passe sous l’en-tête', async () => {
    const { title } = await openWedding();
    const sticky = screen.getByTestId('sticky-title');
    expect(sticky).toHaveTextContent('Mariage de Aïssatou');
    expect(sticky).toHaveAttribute('data-visible', 'false');
    expect(observers.find((o) => o.targets.includes(title))?.rootMargin).toBe('-64px 0px 0px 0px');
    setVisible(title, false);
    expect(sticky).toHaveAttribute('data-visible', 'true');
    setVisible(title, true);
    expect(sticky).toHaveAttribute('data-visible', 'false');
  });

  it('Retour : arrivé directement, ramène à « Mes événements »', async () => {
    const { router, header } = await openWedding();
    await userEvent.click(within(header).getByRole('button', { name: 'Retour à mes événements' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
  });

  it('Retour : venu de « Mes événements », revient en arrière dans l’historique', async () => {
    const { router } = renderRoute('/evenements', { as: 'user-aissatou' });
    const list = await screen.findByRole('list', { name: 'Mes événements' });
    await userEvent.click(within(list).getAllByRole('link')[0]!);
    const header = await screen.findByTestId('mobile-page-header');
    await userEvent.click(within(header).getByRole('button', { name: 'Retour à mes événements' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/evenements'));
    expect(router.state.historyAction).toBe('POP');
  });

  it('onglets collés sous l’en-tête au défilement', async () => {
    await openWedding();
    const tabs = screen.getByTestId('event-tabs');
    expect(tabs).toHaveClass('max-md:sticky', 'max-md:top-[calc(64px+env(safe-area-inset-top))]');
  });

  it('chargement : l’en-tête de secours (Retour), puis celui de la page', async () => {
    renderRoute(WEDDING, { as: 'user-aissatou' });
    expect(screen.getByRole('status', { name: 'Chargement' })).toBeInTheDocument();
    expect(screen.getByTestId('phone-fallback-header')).toBeInTheDocument();
    expect(screen.queryByTestId('mobile-page-header')).toBeNull();
    await screen.findByTestId('mobile-page-header');
    expect(screen.queryByTestId('phone-fallback-header')).toBeNull();
  });

  it('événement introuvable : pas de navbar, l’en-tête de secours permet de repartir', async () => {
    renderRoute(WEDDING, { as: 'user-ibrahim' });
    expect(await screen.findByRole('heading', { name: /introuvable|n’existe pas/i })).toBeVisible();
    expect(screen.queryByTestId('mobile-page-header')).toBeNull();
    expect(usePhoneNavbarStore.getState().requests).toBe(0);
    expect(
      within(screen.getByTestId('phone-fallback-header')).getByRole('button', { name: 'Retour' }),
    ).toBeInTheDocument();
  });
});
