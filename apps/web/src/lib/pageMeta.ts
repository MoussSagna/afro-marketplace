/**
 * Titres et descriptions des pages publiques fixes, écrits UNE seule fois : lus par les pages (`usePageMeta`)
 * et par le build, qui pré-génère leur en-tête pour Google et les aperçus de partage (`lib/seo.ts`).
 */
export const STATIC_PAGE_META = {
  '/': {
    title: 'Prestataires afro pour vos événements',
    description:
      'Traiteurs, décorateurs, DJ, coiffeuses, photographes… Découvrez les réalisations des prestataires afro en Île-de-France et demandez un devis gratuit.',
  },
  '/recherche': {
    title: 'Rechercher un prestataire',
    description: 'Traiteurs, danseurs, DJ, speakers… Trouvez un prestataire afro en Île-de-France.',
  },
  '/comment-ca-marche': {
    title: 'Comment ça marche',
    description:
      'Trouvez un prestataire afro, demandez un devis gratuit et réservez en quelques minutes. Prestataires : inscription gratuite.',
  },
  '/devenir-prestataire': {
    title: 'Devenir prestataire',
    description:
      'Traiteur, DJ, danseur, coiffeuse… Rejoins Wenzee gratuitement et reçois des demandes de devis.',
  },
  '/faq': {
    title: 'Questions fréquentes',
    description:
      'Gratuité, paiement, devis, annulation, avis, suppression du compte : les réponses aux questions les plus fréquentes.',
  },
  '/cgu': {
    title: 'Conditions générales d’utilisation',
    description: 'Les règles d’utilisation de Wenzee pour les clients et les prestataires.',
  },
  '/mentions-legales': {
    title: 'Mentions légales',
    description: 'Éditeur, directeur de la publication, hébergeurs et contact du site Wenzee.',
  },
  '/confidentialite': {
    title: 'Politique de confidentialité',
    description:
      'Quelles données Wenzee collecte, pourquoi, combien de temps, et comment exercer vos droits.',
  },
} as const satisfies Record<string, { title: string; description: string }>;

export type StaticPagePath = keyof typeof STATIC_PAGE_META;

/** Titre et description d'une page catégorie (« Traiteurs afro en Île-de-France »). */
export function categoryPageMeta(name: string) {
  return {
    title: `${name} afro en Île-de-France`,
    // Au plus 160 caractères : Google coupe au-delà (vérifié par e2e/seo-audit.spec.ts).
    description: `Prestataires « ${name} » afro en Île-de-France : comparez leurs avis et demandez un devis gratuit sur Wenzee.`,
  };
}
