import type { ConversationAction } from '../types';

/*
 * Le mode sélection de la messagerie (bouton « ⋮ » → « Choisir des discussions »), partagé par le site
 * et l'app : les mêmes textes (français et anglais) et la même logique de sélection, sans écran.
 *
 * Les textes sont recopiés tels quels dans `i18n/fr.ts` et `i18n/en.ts` (`messages.selection`), pour
 * l'app (i18next). Le site, pas encore traduit, les lit ici avec `selectionText` : il n'embarque pas
 * toutes les traductions de l'app.
 *
 * Les clés en `_one` / `_other` sont les pluriels d'i18next (`{{count}}`).
 */
export const conversationSelectionTexts = {
  fr: {
    options: 'Options',
    menu: 'Options des messages',
    choose: 'Choisir des discussions',
    cancel: 'Annuler',
    selected_one: '{{count}} sélectionnée',
    selected_other: '{{count}} sélectionnées',
    all: 'Toutes',
    none: 'Aucune',
    checkbox: 'Choisir la discussion avec {{name}}',
    actions: 'Actions sur les discussions choisies',
    read: 'Lu',
    unread: 'Non lu',
    archive: 'Archiver',
    unarchive: 'Désarchiver',
    delete: 'Supprimer',
    filterArchived: 'Archivées',
    emptyArchived: 'Aucune discussion archivée.',
    toastRead_one: 'Discussion marquée comme lue',
    toastRead_other: '{{count}} discussions marquées comme lues',
    toastUnread_one: 'Discussion marquée comme non lue',
    toastUnread_other: '{{count}} discussions marquées comme non lues',
    toastArchive_one: 'Discussion archivée',
    toastArchive_other: '{{count}} discussions archivées',
    toastUnarchive_one: 'Discussion désarchivée',
    toastUnarchive_other: '{{count}} discussions désarchivées',
    toastDelete_one: 'Discussion supprimée',
    toastDelete_other: '{{count}} discussions supprimées',
    error: 'Impossible de modifier ces discussions. Réessaie.',
    deleteTitle_one: 'Supprimer {{count}} discussion ?',
    deleteTitle_other: 'Supprimer {{count}} discussions ?',
    deleteHint_one: 'Elle disparaîtra de votre messagerie. L’autre personne la garde.',
    deleteHint_other: 'Elles disparaîtront de votre messagerie. L’autre personne les garde.',
    deleteConfirm: 'Supprimer',
  },
  en: {
    options: 'Options',
    menu: 'Message options',
    choose: 'Select chats',
    cancel: 'Cancel',
    selected_one: '{{count}} selected',
    selected_other: '{{count}} selected',
    all: 'All',
    none: 'None',
    checkbox: 'Select the chat with {{name}}',
    actions: 'Actions on the selected chats',
    read: 'Read',
    unread: 'Unread',
    archive: 'Archive',
    unarchive: 'Unarchive',
    delete: 'Delete',
    filterArchived: 'Archived',
    emptyArchived: 'No archived chats.',
    toastRead_one: 'Chat marked as read',
    toastRead_other: '{{count}} chats marked as read',
    toastUnread_one: 'Chat marked as unread',
    toastUnread_other: '{{count}} chats marked as unread',
    toastArchive_one: 'Chat archived',
    toastArchive_other: '{{count}} chats archived',
    toastUnarchive_one: 'Chat unarchived',
    toastUnarchive_other: '{{count}} chats unarchived',
    toastDelete_one: 'Chat deleted',
    toastDelete_other: '{{count}} chats deleted',
    error: 'Couldn’t update these chats. Try again.',
    deleteTitle_one: 'Delete {{count}} chat?',
    deleteTitle_other: 'Delete {{count}} chats?',
    deleteHint_one: 'It will disappear from your messages. The other person keeps it.',
    deleteHint_other: 'They will disappear from your messages. The other person keeps them.',
    deleteConfirm: 'Delete',
  },
};

export type SelectionLanguage = keyof typeof conversationSelectionTexts;
type SelectionKey = keyof (typeof conversationSelectionTexts)['fr'];
/** Une clé sans son suffixe de pluriel : « selected » pour selected_one / selected_other. */
type PluralBase<K> = K extends `${infer Base}_one` ? Base : never;
export type SelectionTextKey =
  Exclude<SelectionKey, `${string}_one` | `${string}_other`> | PluralBase<SelectionKey>;

/** Le nom de la clé du toast d'une action (« toastArchive »). */
export function selectionToastKey(action: ConversationAction): SelectionTextKey {
  return `toast${action.charAt(0).toUpperCase()}${action.slice(1)}` as SelectionTextKey;
}

/**
 * Un texte de la sélection, au pluriel si besoin. Mêmes règles qu'i18next : en français, 0 et 1 sont au
 * singulier ; en anglais, seul 1 l'est. `values` remplit les autres `{{variables}}`.
 */
export function selectionText(
  key: SelectionTextKey,
  options: { count?: number; language?: SelectionLanguage; values?: Record<string, string> } = {},
): string {
  const { count, language = 'fr', values = {} } = options;
  const texts = conversationSelectionTexts[language] as Record<string, string>;
  let text = texts[key];
  if (text === undefined) {
    const one = count !== undefined && (language === 'fr' ? count <= 1 : count === 1);
    text = texts[`${key}_${one ? 'one' : 'other'}`] ?? key;
  }
  const all: Record<string, string> = { ...values, count: String(count ?? '') };
  return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) => all[name] ?? match);
}

/** Le titre du mode sélection : « Choisir des discussions » tant que rien n'est coché, sinon « 2 sélectionnées ». */
export function selectionTitle(count: number, language: SelectionLanguage = 'fr'): string {
  return count === 0
    ? selectionText('choose', { language })
    : selectionText('selected', { count, language });
}

/**
 * Les actions de la barre du bas, dans l'ordre : Lu, Non lu, Archiver, Supprimer. Dans le filtre
 * « Archivées », « Archiver » devient « Désarchiver ».
 */
export function selectionActions(archivedView: boolean): ConversationAction[] {
  return ['read', 'unread', archivedView ? 'unarchive' : 'archive', 'delete'];
}

/** Une conversation se montre dans « Archivées » si elle est archivée, dans les autres filtres sinon. */
export function isInArchiveView(summary: { archived: boolean }, archivedView: boolean): boolean {
  return summary.archived === archivedView;
}

/** Coche ou décoche une conversation. */
export function toggleSelected(selected: readonly string[], id: string): string[] {
  return selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
}

/**
 * La sélection ne porte que sur les conversations affichées : quand le filtre ou la recherche change,
 * celles qui ne sont plus à l'écran sont décochées. Renvoie la même liste si rien ne change.
 */
export function keepVisibleSelection(
  selected: readonly string[],
  visibleIds: readonly string[],
): readonly string[] {
  const visible = new Set(visibleIds);
  return selected.every((id) => visible.has(id))
    ? selected
    : selected.filter((id) => visible.has(id));
}

/** Toutes les conversations affichées sont-elles cochées ? (faux s'il n'y en a aucune) */
export function allVisibleSelected(
  selected: readonly string[],
  visibleIds: readonly string[],
): boolean {
  return visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
}

/** Le bouton « Toutes » / « Aucune » : tout cocher, ou tout décocher si tout l'est déjà. */
export function toggleAllVisible(
  selected: readonly string[],
  visibleIds: readonly string[],
): string[] {
  return allVisibleSelected(selected, visibleIds) ? [] : [...visibleIds];
}
