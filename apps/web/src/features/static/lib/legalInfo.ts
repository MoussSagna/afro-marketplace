/*
 * Les informations sur l'éditeur de Wenzee, utilisées par les pages légales (mentions légales, CGU,
 * politique de confidentialité) et la FAQ.
 *
 * C'est le SEUL fichier à remplir pour finaliser les textes : un champ laissé à `null` s'affiche sur
 * le site comme « [à compléter : …] », et un bandeau prévient que le texte n'est pas finalisé tant
 * qu'un champ obligatoire manque (voir agents/questions-ouvertes.md, n° 6).
 */

export interface LegalInfo {
  /** Nom et prénom (entrepreneur individuel) ou dénomination sociale (société). */
  publisherName: string | null;
  /** Ex. « Entrepreneur individuel (micro-entreprise) » ou « SAS au capital de 1 000 € ». */
  legalForm: string | null;
  /** Adresse du domicile (entrepreneur individuel) ou du siège social. */
  address: string | null;
  /** Numéro SIREN, ou « RCS Paris 123 456 789 » pour une société. */
  registration: string | null;
  /** Numéro de TVA intracommunautaire ; `null` si non assujetti (franchise en base). */
  vatNumber: string | null;
  /** Personne responsable de ce qui est publié (souvent le dirigeant). */
  publicationDirector: string | null;
  /** Adresse de contact affichée partout (support, données personnelles, signalements). */
  email: string | null;
  /** Téléphone de l'éditeur (obligatoire dans les mentions légales). */
  phone: string | null;
}

export const LEGAL_INFO: LegalInfo = {
  publisherName: null,
  legalForm: null,
  address: null,
  registration: null,
  vatNumber: null,
  publicationDirector: null,
  email: null,
  phone: null,
};

/** Les champs obligatoires : la TVA ne l'est pas (micro-entreprise en franchise). */
const REQUIRED_FIELDS = [
  'publisherName',
  'legalForm',
  'address',
  'registration',
  'publicationDirector',
  'email',
  'phone',
] as const satisfies readonly (keyof LegalInfo)[];

/** Les champs obligatoires encore vides (ou blancs). */
export function missingLegalFields(info: LegalInfo = LEGAL_INFO): (keyof LegalInfo)[] {
  return REQUIRED_FIELDS.filter((field) => !info[field]?.trim());
}

/** Vrai tant qu'il manque une information obligatoire : les pages légales affichent alors un bandeau. */
export function isLegalInfoIncomplete(info: LegalInfo = LEGAL_INFO): boolean {
  return missingLegalFields(info).length > 0;
}

/** L'adresse de contact, ou l'adresse provisoire tant qu'elle n'est pas choisie. */
export function contactEmail(info: LegalInfo = LEGAL_INFO): string {
  return info.email?.trim() || 'contact@wenzee.example';
}

/** Date de dernière mise à jour des trois textes légaux (à changer à chaque modification). */
export const LEGAL_UPDATED_AT = '19 décembre 2026';
