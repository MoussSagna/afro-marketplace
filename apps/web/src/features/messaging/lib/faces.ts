/* Les initiales colorées des personnes sans photo (messagerie de l'espace pro, sprint 7, 16/12/2026). */

/** Des couleurs chaudes pour les initiales (toujours la même pour une personne). */
const FACE_COLORS = [
  'bg-[#8a4b2a]',
  'bg-[#c2611f]',
  'bg-[#2b1a12]',
  'bg-[#a8660b]',
  'bg-[#5e6b3a]',
  'bg-primary',
];
export const faceColor = (id: string) =>
  FACE_COLORS[[...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % FACE_COLORS.length]!;

/** « KJ » pour « Kévin J. ». */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter((word) => /^\p{L}/u.test(word))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
