import type { Href } from 'expo-router';

/** Un besoin publié et ses propositions (même adresse que le site). */
export const needHref = (eventId: string, needId: string): Href => ({
  pathname: '/evenements/[eventId]/besoins/[needId]',
  params: { eventId, needId },
});

/** « Publier un besoin ». `prestation` : le slug d'une famille ou d'une sous-catégorie déjà choisie. */
export const publishNeedHref = (eventId: string, prestation?: string): Href => ({
  pathname: '/evenements/[eventId]/besoins/nouveau',
  params: { eventId, ...(prestation && { prestation }) },
});
