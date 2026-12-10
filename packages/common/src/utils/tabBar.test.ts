import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { fr } from '../i18n/fr';
import {
  badgeLabel,
  CLIENT_TABS,
  scrollDecision,
  tabLabelKey,
  TAB_BAR_ANIMATION,
  TAB_BAR_GLASS,
  TAB_BAR_SCROLL,
  TAB_BAR_SIZE,
  TAB_BAR_SPACE,
} from './tabBar';

describe('barre d’onglets : valeurs partagées (app mobile = référence)', () => {
  it('5 onglets client, dans l’ordre de l’app, avec leur page sur le site', () => {
    expect(CLIENT_TABS.map((tab) => tab.route)).toEqual([
      'index',
      'favoris',
      'evenements',
      'messages',
      'compte',
    ]);
    expect(CLIENT_TABS.map((tab) => tab.webPath)).toEqual([
      '/',
      '/favoris',
      '/evenements',
      '/espace/messages',
      '/espace/compte',
    ]);
  });

  it('chaque libellé existe en français et en anglais', () => {
    expect(CLIENT_TABS.map((tab) => fr.tabs[tab.labelKey])).toEqual([
      'Recherche',
      'Favoris',
      'Événements',
      'Messages',
      'Profil',
    ]);
    for (const tab of CLIENT_TABS) expect(en.tabs[tab.labelKey]).toBeTruthy();
  });

  it('dimensions, seuils et animation de la maquette', () => {
    expect(TAB_BAR_SIZE).toMatchObject({
      barHeight: 66,
      ballSize: 60,
      sideMargin: 16,
      bottomGap: 10,
    });
    expect(TAB_BAR_SPACE).toBe(106);
    expect(TAB_BAR_SCROLL).toEqual({ minDelta: 8, topZone: 40 });
    expect(TAB_BAR_ANIMATION).toEqual({
      durationMs: 450,
      easing: [0.65, 0, 0.35, 1],
      labelsFade: [0, 0.25],
      tabsFade: [0, 0.4],
      ballFade: [0.6, 1],
    });
  });

  it('verre clair, fumé et pro', () => {
    expect(TAB_BAR_GLASS.light).toMatchObject({
      active: '#7A1F0E',
      inactive: '#7D6A5E',
      veil: 'rgba(255, 255, 255, 0.45)',
    });
    expect(TAB_BAR_GLASS.dark).toMatchObject({ active: '#F3B618', tint: 'dark' });
    expect(TAB_BAR_GLASS.pro.tint).toBe('dark');
  });
});

describe('scrollDecision : quand rétracter la barre', () => {
  it('reste dépliée dans les 40 px du haut', () => {
    expect(scrollDecision(100, 40)).toBe('expand');
    expect(scrollDecision(0, 20)).toBe('expand');
  });

  it('se rétracte quand on descend de plus de 8 px', () => {
    expect(scrollDecision(100, 109)).toBe('collapse');
  });

  it('revient quand on remonte de plus de 8 px', () => {
    expect(scrollDecision(400, 391)).toBe('expand');
  });

  it('ignore les mouvements de 8 px ou moins', () => {
    expect(scrollDecision(100, 108)).toBeNull();
    expect(scrollDecision(100, 92)).toBeNull();
  });
});

describe('badgeLabel', () => {
  it('le nombre, ou « 99+ » au-delà de 99', () => {
    expect(badgeLabel(3)).toBe('3');
    expect(badgeLabel(99)).toBe('99');
    expect(badgeLabel(100)).toBe('99+');
  });
});

describe('tabLabelKey : le libellé du dernier onglet selon la connexion', () => {
  const profile = CLIENT_TABS.find((tab) => tab.route === 'compte')!;

  it('déconnecté : « Connexion » (tabs.signIn) ; connecté : « Profil » (tabs.profile)', () => {
    expect(tabLabelKey(profile, false)).toBe('signIn');
    expect(tabLabelKey(profile, true)).toBe('profile');
  });

  it('les autres onglets gardent leur nom, connecté ou non', () => {
    for (const tab of CLIENT_TABS.filter((t) => t.route !== 'compte')) {
      expect(tabLabelKey(tab, false)).toBe(tab.labelKey);
      expect(tabLabelKey(tab, true)).toBe(tab.labelKey);
    }
  });

  it('la clé existe en français et en anglais', () => {
    expect(fr.tabs.signIn).toBe('Connexion');
    expect(en.tabs.signIn).toBe('Log in');
  });
});
