import { describe, expect, it } from 'vitest';
import { ApiError } from '../api';
import { cleanBreadcrumb, cleanEvent, isExpectedError } from './errorReports';

describe('isExpectedError', () => {
  it.each([
    ['refus de l’API', new ApiError(401, 'Email ou mot de passe incorrect.')],
    ['réseau coupé (Chrome)', new TypeError('Failed to fetch')],
    ['réseau coupé (Safari)', new TypeError('Load failed')],
    [
      'réseau coupé (app)',
      new Error('fetch failed: The Internet connection appears to be offline.'),
    ],
    ['réseau coupé (React Native)', new TypeError('Network request failed')],
    ['réseau coupé, vu par Supabase', new ApiError(500, 'TypeError: Failed to fetch')],
    ['réseau coupé, vu par Supabase (app)', new ApiError(500, 'FetchError: fetch failed: timeout')],
    ['requête annulée', new DOMException('Annulée', 'AbortError')],
  ])('ignore : %s', (_name, error) => {
    expect(isExpectedError(error)).toBe(true);
  });

  it.each([
    ['panne du serveur', new ApiError(500, 'relation "x" does not exist')],
    ['bug du code', new TypeError('x is undefined')],
    [
      'page introuvable après une mise en ligne',
      new TypeError('Failed to fetch dynamically imported module: https://exemple.fr/a.js'),
    ],
    ['valeur inconnue', 'texte'],
  ])('signale : %s', (_name, error) => {
    expect(isExpectedError(error)).toBe(false);
  });
});

describe('nettoyage d’un rapport', () => {
  it('retire les paramètres des adresses visitées', () => {
    expect(
      cleanBreadcrumb({ category: 'navigation', data: { from: '/a?x=1', to: '/b#y' } }).data,
    ).toEqual({ from: '/a', to: '/b' });
  });

  it('retire les e-mails et les paramètres d’adresse', () => {
    expect(
      cleanEvent({
        message: 'awa@exemple.fr',
        exception: { values: [{ value: 'Compte awa@exemple.fr illisible' }] },
        request: { url: 'https://exemple.fr/recherche?ville=Creteil' },
      }),
    ).toEqual({
      message: '[e-mail]',
      exception: { values: [{ value: 'Compte [e-mail] illisible' }] },
      request: { url: 'https://exemple.fr/recherche' },
    });
  });
});
