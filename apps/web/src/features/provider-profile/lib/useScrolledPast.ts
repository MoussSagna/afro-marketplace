import { useEffect, useState } from 'react';

/**
 * Vrai dès que la page a défilé de plus de `threshold` pixels (fond de l'en-tête de la fiche sur téléphone).
 * Un seul changement d'état à chaque passage du seuil : React ignore les valeurs identiques.
 */
export function useScrolledPast(threshold: number) {
  const [past, setPast] = useState(() => window.scrollY > threshold);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > threshold);
    onScroll(); // la page peut s'ouvrir déjà défilée (retour arrière)
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return past;
}
