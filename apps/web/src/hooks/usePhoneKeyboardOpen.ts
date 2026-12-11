import { useEffect, useState } from 'react';

/** Types de champ qui n'ouvrent PAS le clavier (cases, curseur, sélecteurs de date du système…). */
const NO_KEYBOARD_TYPES = new Set([
  'checkbox',
  'radio',
  'range',
  'date',
  'time',
  'datetime-local',
  'month',
  'week',
  'color',
  'file',
  'button',
  'submit',
  'reset',
  'image',
  'hidden',
]);

/** Vrai si l'élément ouvre le clavier du téléphone quand il a le focus. */
export function opensKeyboard(element: Element | null): boolean {
  if (!element) return false;
  if (element instanceof HTMLTextAreaElement) return !element.readOnly && !element.disabled;
  if (element instanceof HTMLInputElement) {
    return !NO_KEYBOARD_TYPES.has(element.type) && !element.readOnly && !element.disabled;
  }
  return element instanceof HTMLElement && element.isContentEditable === true;
}

/** Écart de hauteur (px) au-delà duquel on considère que le clavier occupe l'écran. */
export const KEYBOARD_MIN_HEIGHT = 120;

/**
 * Vrai quand le clavier virtuel du téléphone est ouvert sur un champ texte.
 *
 * Le navigateur ne dit pas directement « clavier ouvert ». On combine deux signaux :
 * 1. le focus est sur un champ qui ouvre le clavier (`document.activeElement`, `focusin` / `focusout`) ;
 * 2. `window.visualViewport` (la partie VISIBLE de la page) a rétréci d'au moins 120 px par rapport à sa plus
 *    grande hauteur observée : c'est le clavier qui la recouvre (iOS comme Android).
 *
 * Les deux sont nécessaires : un clavier physique (tablette) ne rétrécit rien, donc rien ne se cache ; et sur
 * Android, la touche « retour » ferme le clavier sans retirer le focus, la vue retrouve sa taille, on répond faux.
 * Sans `visualViewport` (vieux navigateurs, jsdom des tests), on répond toujours faux.
 */
export function usePhoneKeyboardOpen(enabled = true): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!enabled || !viewport) return;
    // Hauteur « sans clavier » : la plus grande hauteur visible observée (remise à zéro si l'écran tourne).
    let fullHeight = viewport.height;
    let width = viewport.width;

    const update = () => {
      if (viewport.width !== width) {
        width = viewport.width;
        fullHeight = viewport.height;
      }
      if (viewport.height > fullHeight) fullHeight = viewport.height;
      const covered = fullHeight - viewport.height > KEYBOARD_MIN_HEIGHT;
      setOpen(covered && opensKeyboard(document.activeElement));
    };
    // Le focus quitte le champ : s'il ne va pas vers un autre champ texte (sinon `focusin` suivra et la barre
    // ne doit pas clignoter), le clavier se ferme.
    const onFocusOut = (event: FocusEvent) => {
      if (!opensKeyboard(event.relatedTarget as Element | null)) setOpen(false);
    };

    document.addEventListener('focusin', update);
    document.addEventListener('focusout', onFocusOut);
    viewport.addEventListener('resize', update);
    return () => {
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', onFocusOut);
      viewport.removeEventListener('resize', update);
    };
  }, [enabled]);

  return enabled && open;
}
