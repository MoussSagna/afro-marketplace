import i18n from 'i18next';
import { Platform, Share } from 'react-native';
import { providerPageUrl } from '@/lib/site';

/**
 * Partager une fiche : le panneau de partage du téléphone, avec le lien de la page sur le site
 * (la personne qui le reçoit n'a pas besoin de l'app). iPhone : le lien est à part (`url`), pour un
 * bel aperçu. Android ne connaît que le texte : le lien est dedans.
 */
export async function shareProvider({ slug, displayName }: { slug: string; displayName: string }) {
  const url = providerPageUrl(slug);
  const message = i18n.t('profile.shareMessage', { name: displayName });
  try {
    await Share.share(
      Platform.OS === 'ios' ? { message, url } : { message: `${message} ${url}`, title: message },
    );
  } catch {
    // Panneau impossible à ouvrir : la fiche reste affichée, rien à annuler.
  }
}
