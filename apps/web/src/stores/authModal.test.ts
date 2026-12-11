import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthModalStore } from './authModal';

describe('useAuthModalStore', () => {
  beforeEach(() =>
    useAuthModalStore.setState({ open: false, tab: 'sign-in', returnFocusTo: null }),
  );

  it('s’ouvre sur « Se connecter » par défaut', () => {
    useAuthModalStore.getState().openAuthModal();
    expect(useAuthModalStore.getState()).toMatchObject({ open: true, tab: 'sign-in' });
  });

  it('peut s’ouvrir sur « S’inscrire », puis changer d’onglet', () => {
    useAuthModalStore.getState().openAuthModal({ tab: 'sign-up' });
    expect(useAuthModalStore.getState().tab).toBe('sign-up');
    useAuthModalStore.getState().setTab('sign-in');
    expect(useAuthModalStore.getState().tab).toBe('sign-in');
  });

  it('retient le bouton qui l’a ouverte (sinon l’élément qui a le focus)', () => {
    const button = document.createElement('button');
    document.body.append(button);
    button.focus();
    useAuthModalStore.getState().openAuthModal();
    expect(useAuthModalStore.getState().returnFocusTo).toBe(button);

    const other = document.createElement('button');
    useAuthModalStore.getState().openAuthModal({ returnFocusTo: other });
    expect(useAuthModalStore.getState().returnFocusTo).toBe(other);
    button.remove();
  });

  it('se ferme', () => {
    useAuthModalStore.getState().openAuthModal();
    useAuthModalStore.getState().closeAuthModal();
    expect(useAuthModalStore.getState().open).toBe(false);
  });
});
