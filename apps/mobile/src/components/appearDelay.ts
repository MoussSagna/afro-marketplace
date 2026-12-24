/** Les premières cartes d'une liste arrivent l'une après l'autre ; 8 suffisent à remplir un écran. */
const ANIMATED_ITEMS = 8;
const STEP_MS = 40;

/** L'attente avant l'apparition d'une carte ; `null` : elle est là tout de suite. */
export function appearDelay(index: number): number | null {
  return index < ANIMATED_ITEMS ? index * STEP_MS : null;
}
