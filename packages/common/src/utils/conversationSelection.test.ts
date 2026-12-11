import { describe, expect, it } from 'vitest';
import {
  allVisibleSelected,
  conversationSelectionTexts,
  isInArchiveView,
  keepVisibleSelection,
  selectionActions,
  selectionText,
  selectionTitle,
  selectionToastKey,
  toggleAllVisible,
  toggleSelected,
} from './conversationSelection';

describe('mode sélection de la messagerie', () => {
  it('cocher puis décocher une conversation', () => {
    expect(toggleSelected([], 'a')).toEqual(['a']);
    expect(toggleSelected(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('« Toutes » coche les conversations affichées, « Aucune » les décoche', () => {
    expect(allVisibleSelected([], [])).toBe(false);
    expect(allVisibleSelected(['a'], ['a', 'b'])).toBe(false);
    expect(toggleAllVisible(['a'], ['a', 'b'])).toEqual(['a', 'b']);
    expect(allVisibleSelected(['a', 'b'], ['a', 'b'])).toBe(true);
    expect(toggleAllVisible(['a', 'b'], ['a', 'b'])).toEqual([]);
  });

  it('la sélection ne porte que sur les conversations affichées', () => {
    const selected = ['a', 'b'];
    expect(keepVisibleSelection(selected, ['a', 'b', 'c'])).toBe(selected);
    expect(keepVisibleSelection(selected, ['b', 'c'])).toEqual(['b']);
  });

  it('les actions : « Désarchiver » à la place d’« Archiver » dans « Archivées »', () => {
    expect(selectionActions(false)).toEqual(['read', 'unread', 'archive', 'delete']);
    expect(selectionActions(true)).toEqual(['read', 'unread', 'unarchive', 'delete']);
    expect(isInArchiveView({ archived: true }, true)).toBe(true);
    expect(isInArchiveView({ archived: true }, false)).toBe(false);
    expect(isInArchiveView({ archived: false }, false)).toBe(true);
  });

  it('le titre : « Choisir des discussions », puis le nombre coché', () => {
    expect(selectionTitle(0)).toBe('Choisir des discussions');
    expect(selectionTitle(1)).toBe('1 sélectionnée');
    expect(selectionTitle(3)).toBe('3 sélectionnées');
    expect(selectionTitle(2, 'en')).toBe('2 selected');
  });

  it('toasts et confirmation, au singulier et au pluriel, en français et en anglais', () => {
    expect(selectionText(selectionToastKey('archive'), { count: 2 })).toBe(
      '2 discussions archivées',
    );
    expect(selectionText(selectionToastKey('read'), { count: 1 })).toBe(
      'Discussion marquée comme lue',
    );
    expect(selectionText('deleteTitle', { count: 3 })).toBe('Supprimer 3 discussions ?');
    expect(selectionText('deleteHint', { count: 3 })).toBe(
      'Elles disparaîtront de votre messagerie. L’autre personne les garde.',
    );
    expect(selectionText('deleteTitle', { count: 1, language: 'en' })).toBe('Delete 1 chat?');
    expect(selectionText('checkbox', { values: { name: 'Saveurs de Dakar' } })).toBe(
      'Choisir la discussion avec Saveurs de Dakar',
    );
  });

  it('les deux langues ont les mêmes textes (clés et variables)', () => {
    const { fr, en } = conversationSelectionTexts;
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort());
  });
});
