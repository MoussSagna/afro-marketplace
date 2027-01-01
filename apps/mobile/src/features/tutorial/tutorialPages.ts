/** Les écrans où l'on arrive : les cinq onglets du client, « Mes demandes » et l'espace pro. */
const ARRIVAL_PAGES = /^\/(evenements|favoris|messages|compte|demandes|pro|pro\/inscription)?\/?$/;

const QUOTE_REQUEST_PAGE = /^\/prestataires\/[^/]+\/demande\/?$/;

/** Le tutoriel ne s'ouvre tout seul que sur un écran d'arrivée : ailleurs, la personne est déjà occupée. */
export const opensTutorial = (pathname: string) => ARRIVAL_PAGES.test(pathname);

/**
 * Inscrit pour demander un devis : la personne a déjà trouvé son prestataire. On ne la coupe pas, et le
 * tutoriel ne s'ouvrira pas non plus après.
 */
export const skipsTutorial = (pathname: string) => QUOTE_REQUEST_PAGE.test(pathname);
