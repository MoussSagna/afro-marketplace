// Import d'un fichier texte avec « ?raw » (Vite / Vitest) : son contenu en chaîne.
declare module '*?raw' {
  const content: string;
  export default content;
}
