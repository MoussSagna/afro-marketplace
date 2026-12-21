import { z } from 'zod';

/**
 * Une commune telle que la renvoie l'API Géo de l'État (geo.api.gouv.fr/communes).
 * On ne garde que les champs demandés dans `fields=` ; Zod ignore le reste.
 */
export const communeSchema = z.object({
  nom: z.string(),
  /** Code INSEE (« 75056 » pour Paris), unique : sert de clé. */
  code: z.string(),
  /** Une commune peut avoir plusieurs codes postaux (Paris en a 20). */
  codesPostaux: z.array(z.string()).default([]),
  codeDepartement: z.string().optional(),
  departement: z.object({ code: z.string(), nom: z.string() }).optional(),
  /** Le centre de la commune (GeoJSON : [longitude, latitude]), seulement si demandé dans `fields=`. */
  centre: z
    .object({ type: z.literal('Point'), coordinates: z.tuple([z.number(), z.number()]) })
    .optional(),
});

export const communeListSchema = z.array(communeSchema);
