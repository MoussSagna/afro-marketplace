import { toast } from '@/stores/toasts';

/**
 * Partager la fiche : la feuille de partage du téléphone (Web Share API) si le navigateur l'a ;
 * sinon, le lien est copié et un toast le dit.
 */
export async function shareProvider(providerName: string, url = window.location.href) {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: `${providerName} sur Wenzee`, url });
    } catch {
      // Partage annulé par la personne : rien à dire.
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast({ title: 'Lien copié', description: 'Collez-le pour partager cette fiche.' });
  } catch {
    toast({ title: 'Impossible de copier le lien', description: url, tone: 'info' });
  }
}
