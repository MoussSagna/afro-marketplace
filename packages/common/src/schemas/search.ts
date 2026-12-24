import { z } from 'zod';
import { amountInCentsSchema, idSchema, isoDateSchema, locationSchema, slugSchema } from './common';
import { eventTypeSchema } from './quoteRequest';

export const providerSortSchema = z.enum(['relevance', 'rating', 'price_asc', 'price_desc']);

/**
 * Les filtres de la recherche (P2). Ils vivront dans l'URL au lot 3
 * (« ?categorie=traiteurs&origines=senegal&date=2026-12-31 »).
 */
export const providerSearchFiltersSchema = z.object({
  /** Texte libre : nom, ville… */
  q: z.string().trim().max(100).optional(),
  /** Seulement ces prestataires (ex. l'écran Favoris de l'app, qui ne garde que des identifiants). */
  ids: z.array(idSchema).max(50).optional(),
  /** Slug d'une catégorie principale ou d'une sous-catégorie. */
  category: slugSchema.optional(),
  /**
   * Plusieurs sous-catégories à la fois (« Traiteurs » OU « Pâtisserie ») : on garde le prestataire
   * s'il en a au moins une. S'ajoute à `category` (en général le groupe dont elles font partie).
   */
  subcategories: z.array(slugSchema).max(30).optional(),
  /**
   * Types d'événements (« Mariage » OU « Baptême ») : on garde le prestataire s'il en accepte au moins un,
   * ou s'il n'a rien précisé (profil sans types d'événements).
   */
  eventTypes: z.array(eventTypeSchema).max(6).optional(),
  /** Codes de langues parlées (« wolof », « en ») : on garde le prestataire s'il en parle au moins une. */
  languages: z.array(z.string().trim().min(2).max(30)).max(20).optional(),
  /** Slugs d'origines culturelles (on garde le prestataire s'il en a au moins une). */
  origins: z.array(slugSchema).optional(),
  city: z.string().trim().max(80).optional(),
  /**
   * Zone de déplacement : le lieu de l'événement (en général le centre de la ville cherchée). On garde
   * AUSSI les prestataires d'ailleurs dont le rayon de déplacement couvre ce point (« un traiteur de
   * Bobigny qui se déplace à 30 km apparaît pour Paris »). Avec `city` : la ville OU le déplacement.
   */
  travelTo: locationSchema.optional(),
  /** Ne garder que les prestataires disponibles ce jour-là (règle n° 3). */
  date: isoDateSchema.optional(),
  /**
   * Budget minimum et maximum : on compare au prix « à partir de ».
   * Les prestataires « sur devis » (sans prix) restent toujours dans les résultats.
   */
  budgetMin: amountInCentsSchema.optional(),
  budgetMax: amountInCentsSchema.optional(),
  guests: z.number().int().positive().optional(),
  minRating: z.number().min(0).max(5).optional(),
  verifiedOnly: z.boolean().optional(),
  sort: providerSortSchema.optional(),
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().min(1).max(50).optional(),
});

/**
 * L'histogramme des prix « à partir de » au-dessus du curseur de budget : combien de prestataires
 * dans chaque tranche de 250 € (20 barres, la dernière compte aussi tout ce qui dépasse 5 000 €).
 * Calculé avec les autres filtres, mais SANS le budget, pour voir où se situe la fourchette.
 */
export const priceHistogramSchema = z.array(z.number().int().nonnegative()).length(20);
