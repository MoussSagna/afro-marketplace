import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { fr } from '../i18n/fr';
import {
  badgeLabel,
  CLIENT_TABS,
  scrollDecision,
  tabLabelKey,
  TAB_BAR_ANIMATION,
  TAB_BAR_BLUR_PX,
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
      inactive: '#615249',
      veil: 'rgba(255, 255, 255, 0.8)',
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

/** Le contraste WCAG entre deux couleurs opaques (« #RRGGBB » ou « rgb(…) »). */
function luminance([r, g, b]: number[]): number {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
}
function contrast(a: number[], b: number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}
const hex = (value: string) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
/** « rgba(r, g, b, a) » posé sur un fond opaque : la couleur obtenue. */
function blend(rgba: string, background: number[]): number[] {
  const [r, g, b, a] = rgba.match(/[\d.]+/g)!.map(Number);
  return [r!, g!, b!].map((c, i) => Math.round(c * a! + background[i]! * (1 - a!)));
}

describe('verre lisible sur n’importe quel fond (pire cas)', () => {
  const BLACK = [0, 0, 0];
  const WHITE = [255, 255, 255];
  // Le pire fond derrière chaque verre : du texte noir sous le verre clair, du blanc sous les verres sombres.
  const worst = { light: BLACK, dark: WHITE, pro: WHITE } as const;

  it.each(Object.keys(worst) as (keyof typeof worst)[])(
    'verre %s : libellés et icônes, actifs et inactifs, au moins 4,5:1',
    (name) => {
      const glass = TAB_BAR_GLASS[name];
      const behind = blend(glass.veil, worst[name]);
      for (const color of [glass.active, glass.inactive]) {
        // 4,5:1 pour le texte ; les icônes ont la même couleur, donc bien au-delà des 3:1 demandés.
        expect(contrast(hex(color), behind)).toBeGreaterThanOrEqual(4.5);
      }
    },
  );

  it('l’ancien voile (0,45) ne tenait pas : la preuve que le calcul détecte le problème', () => {
    expect(contrast(hex('#7D6A5E'), blend('rgba(255, 255, 255, 0.45)', BLACK))).toBeLessThan(1.5);
  });

  it('voiles plus opaques, flou 28 px, halo et repli presque opaque', () => {
    const alpha = (rgba: string) => Number(rgba.match(/[\d.]+/g)!.at(-1));
    expect(alpha(TAB_BAR_GLASS.light.veil)).toBe(0.8);
    expect(alpha(TAB_BAR_GLASS.dark.veil)).toBe(0.85);
    expect(alpha(TAB_BAR_GLASS.pro.veil)).toBe(0.85);
    for (const glass of Object.values(TAB_BAR_GLASS)) {
      expect(alpha(glass.solidVeil)).toBe(0.95);
      expect(alpha(glass.halo)).toBe(0.9);
    }
    expect(TAB_BAR_BLUR_PX).toBeGreaterThanOrEqual(24);
    expect(TAB_BAR_BLUR_PX).toBeLessThanOrEqual(30);
  });
});
