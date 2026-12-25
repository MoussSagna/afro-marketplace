/** Les pages où l'on arrive : l'accueil, « Mes événements », « Mes demandes » et l'espace pro. */
const ARRIVAL_PAGES = /^\/(evenements|espace\/demandes|pro|pro\/onboarding)?\/?$/;

const QUOTE_REQUEST_PAGE = /^\/prestataires\/[^/]+\/demande\/?$/;

/** Le tutoriel ne s'ouvre tout seul que sur une page d'arrivée : ailleurs, la personne est déjà occupée. */
export const opensTutorial = (pathname: string) => ARRIVAL_PAGES.test(pathname);

/**
 * Inscrit pour demander un devis : la personne a déjà trouvé son prestataire. On ne la coupe pas, et le
 * tutoriel ne s'ouvrira pas non plus après.
 */
export const skipsTutorial = (pathname: string) => QUOTE_REQUEST_PAGE.test(pathname);
