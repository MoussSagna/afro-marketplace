/** Petits mots ignorés dans les initiales : « Saveurs de Dakar » → « SD », pas « SD » par hasard. */
const PARTICLES = new Set(['de', 'du', 'des', 'la', 'le', 'les', "d'", 'et', '&']);

/**
 * Les initiales d'un nom, pour l'avatar d'une personne ou d'un prestataire sans photo :
 * « Kompa Vibes Haïti » → « KV », « Saveurs de Dakar » → « SD », « Aïssatou D. » → « AD ».
 * Seuls les mots qui commencent par une lettre comptent (pas « & », « 2 »…) ; « ? » si rien ne reste.
 */
export function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter((word) => /^\p{L}/u.test(word) && !PARTICLES.has(word.toLowerCase()))
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('') || '?'
  );
}

/** Les initiales d'une personne à partir de son prénom et de son nom (« aïssatou », « ndiaye » → « AN »). */
export function personInitials(firstName = '', lastName = ''): string {
  return initialsOf(`${firstName} ${lastName}`);
}
