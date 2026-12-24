/**
 * Quitte le site pour une autre adresse (ex. la page de connexion Google, S12), ou recharge la page.
 * Des méthodes d'objet, pour qu'un test puisse les remplacer avec `vi.spyOn(pageExit, 'leave')`
 * (jsdom ne sait pas changer de page). Pas de `vi.mock` : les fichiers de test partagent leurs
 * modules (`isolate: false`).
 */
export const pageExit = {
  leave(url: string): void {
    window.location.assign(url);
  },
  reload(): void {
    window.location.reload();
  },
};
