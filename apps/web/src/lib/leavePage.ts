/**
 * Quitte le site pour une autre adresse (ex. la page de connexion Google, S12).
 * Dans un module à part pour que les tests puissent le remplacer (jsdom ne sait pas changer de page).
 */
export function leavePage(url: string): void {
  window.location.assign(url);
}
