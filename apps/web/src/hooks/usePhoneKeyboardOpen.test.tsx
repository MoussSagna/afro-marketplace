import { act, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeVisualViewport } from '@/test/fakeVisualViewport';
import { opensKeyboard, usePhoneKeyboardOpen } from './usePhoneKeyboardOpen';

const { resizeViewport } = fakeVisualViewport();

function Fields() {
  return (
    <>
      <input aria-label="Nom" />
      <input aria-label="Code postal" inputMode="numeric" />
      <input aria-label="Case" type="checkbox" />
      <textarea aria-label="Notes" />
    </>
  );
}
const focus = (name: string) => act(() => screen.getByLabelText(name).focus());

describe('opensKeyboard', () => {
  it('champs texte oui ; cases, curseur, date, boutons non', () => {
    const make = (type: string) => Object.assign(document.createElement('input'), { type });
    expect(opensKeyboard(make('text'))).toBe(true);
    expect(opensKeyboard(make('number'))).toBe(true);
    expect(opensKeyboard(document.createElement('textarea'))).toBe(true);
    for (const type of ['checkbox', 'radio', 'range', 'date', 'submit']) {
      expect(opensKeyboard(make(type))).toBe(false);
    }
    expect(opensKeyboard(Object.assign(make('text'), { readOnly: true }))).toBe(false);
    expect(opensKeyboard(document.createElement('button'))).toBe(false);
    expect(opensKeyboard(null)).toBe(false);
  });
});

describe('usePhoneKeyboardOpen', () => {
  it('vrai seulement si un champ texte a le focus ET que la vue a rétréci (clavier)', () => {
    render(<Fields />);
    const { result } = renderHook(() => usePhoneKeyboardOpen());
    expect(result.current).toBe(false);

    focus('Nom');
    expect(result.current).toBe(false); // focus sans clavier (clavier physique) : rien ne change
    resizeViewport(500);
    expect(result.current).toBe(true);

    // D'un champ à l'autre, clavier toujours ouvert : reste vrai.
    focus('Notes');
    expect(result.current).toBe(true);

    // Une case à cocher n'ouvre pas de clavier.
    focus('Case');
    expect(result.current).toBe(false);
  });

  it('Android, touche « retour » : le clavier se ferme sans retirer le focus', () => {
    render(<Fields />);
    const { result } = renderHook(() => usePhoneKeyboardOpen());
    focus('Code postal');
    resizeViewport(480);
    expect(result.current).toBe(true);
    resizeViewport(844);
    expect(result.current).toBe(false);
    // Nouveau toucher sur le même champ : le clavier remonte.
    resizeViewport(480);
    expect(result.current).toBe(true);
  });

  it('le focus quitte le champ : faux', () => {
    render(<Fields />);
    const { result } = renderHook(() => usePhoneKeyboardOpen());
    focus('Nom');
    resizeViewport(500);
    act(() => (document.activeElement as HTMLElement).blur());
    expect(result.current).toBe(false);
  });

  it('rotation de l’écran : la nouvelle hauteur devient la référence', () => {
    render(<Fields />);
    const { result } = renderHook(() => usePhoneKeyboardOpen());
    focus('Nom');
    resizeViewport(390, 844); // paysage, sans clavier
    expect(result.current).toBe(false);
  });

  it('désactivé (ordinateur) : toujours faux', () => {
    render(<Fields />);
    const { result } = renderHook(() => usePhoneKeyboardOpen(false));
    focus('Nom');
    resizeViewport(400);
    expect(result.current).toBe(false);
  });
});
