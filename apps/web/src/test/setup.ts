import { mockDb } from '@afro/common/mocks';
import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { useResultsView } from '@/features/search/lib/resultsView';
import { useAdminSidebarStore } from '@/stores/adminSidebar';
import { useProSidebarStore } from '@/stores/proSidebar';
import { useSearchDraft } from '@/features/search/lib/searchDraft';
import { useAuthModalStore } from '@/stores/authModal';
import { useFavoritesStore } from '@/stores/favorites';
import { useSessionStore } from '@/stores/session';
import { useTutorialStore } from '@/stores/tutorial';
import { useToastStore } from '@/stores/toasts';
import { routes } from '@/app/routes';
import { preloadLazyRoutes } from './preloadRoutes';
import { server } from './server';

// Les machines de CI (GitHub Actions) sont plus lentes que nos postes : le premier
// affichage d'une page chargée à la demande (lazy) peut dépasser la seconde par défaut
// des « findBy… ». On laisse 5 secondes avant de déclarer l'élément introuvable.
configure({ asyncUtilTimeout: 5000 });

// jsdom n'a pas de défilement : `window.scrollTo` (appelé par `RootRoute` à chaque changement de page)
// affiche « Not implemented ». Un faux silencieux suffit ; un test peut l'espionner avec `vi.spyOn`.
window.scrollTo = (() => {}) as typeof window.scrollTo;

// jsdom n'a pas la « capture du pointeur », utilisée par vaul (le Drawer, panneau du bas) quand on
// touche le panneau. Des faux silencieux suffisent : les tests ne font pas glisser le panneau.
Element.prototype.setPointerCapture ??= () => {};
Element.prototype.releasePointerCapture ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;

// jsdom n'a pas d'IntersectionObserver, utilisé par `whileInView` de Motion (apparitions au défilement).
// Ce faux annonce tout de suite chaque élément comme visible : l'animation se joue et le contenu s'affiche.
class IntersectionObserverStub {
  readonly root = null;
  readonly rootMargin = '0px';
  readonly thresholds = [0];
  constructor(private readonly callback: IntersectionObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ target, isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver ??=
  IntersectionObserverStub as unknown as typeof IntersectionObserver;

// jsdom n'a ni ResizeObserver ni scrollIntoView, utilisés par cmdk (la liste du CityCombobox mesure sa
// hauteur et fait défiler l'option active). Des faux silencieux suffisent.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
Element.prototype.scrollIntoView ??= () => {};

// Les fichiers de test partagent le même processus (`isolate: false`) : une variable `VITE_…` changée
// par un test (`vi.stubEnv`, qui écrit dans `process.env`) ne doit pas déborder sur le fichier suivant.
// On note les valeurs du tout premier chargement (une fois par processus, rangées sur `process`) et on
// les remet après chaque test.
const testProcess = process as typeof process & { initialViteEnv?: Record<string, string> };
const initialViteEnv = (testProcess.initialViteEnv ??= Object.fromEntries(
  Object.entries(process.env).filter((entry): entry is [string, string] =>
    entry[0].startsWith('VITE_'),
  ),
));
function restoreViteEnv() {
  for (const key of Object.keys(process.env)) {
    if (key.startsWith('VITE_') && !(key in initialViteEnv)) delete process.env[key];
  }
  Object.assign(process.env, initialViteEnv);
}

// Les animations de Motion se jouent d'un coup (état final tout de suite) : un test ne dépend pas de la
// vitesse de la machine, ni d'une animation restée en route depuis un autre fichier (`isolate: false`).
MotionGlobalConfig.skipAnimations = true;

// MSW côté Node : mêmes handlers que dans le navigateur.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
// Les pages chargées à la demande (lazy) sont chargées une fois ici, avant les tests du fichier :
// une navigation ne dépend plus de la vitesse de la machine (voir preloadRoutes.ts).
beforeAll(() => preloadLazyRoutes(routes));
afterEach(() => {
  cleanup();
  server.resetHandlers(); // annule les surcharges faites dans un test (server.use)
  mockDb.reset(); // chaque test repart des données de démo
  useSessionStore.getState().signOut(); // et sans personne de connecté
  localStorage.clear();
  useTutorialStore.getState().stopReplay();
  useSearchDraft.getState().reset(); // la recherche guidée repart vide
  useFavoritesStore.getState().clear(); // aucun favori
  useAuthModalStore.setState({ open: false, tab: 'sign-in', returnFocusTo: null }); // modal de connexion fermée
  useResultsView.getState().setView('grid'); // résultats en grille (vue par défaut)
  useProSidebarStore.setState({ collapsed: false }); // menu de l'espace pro ouvert
  useAdminSidebarStore.setState({ collapsed: false }); // menu du back-office ouvert
  restoreViteEnv(); // variables d'environnement d'origine
  useToastStore.setState({ toasts: [] }); // aucun toast restant d'un test précédent
});
afterAll(() => server.close());
