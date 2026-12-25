import { describe, expect, it } from 'vitest';
import { opensTutorial, skipsTutorial } from './tutorialPages';

describe('où le tutoriel s’ouvre', () => {
  it.each(['/', '/evenements', '/espace/demandes', '/pro', '/pro/', '/pro/onboarding'])(
    'page d’arrivée %s : oui',
    (path) => expect(opensTutorial(path)).toBe(true),
  );

  it.each([
    '/evenements/nouveau',
    '/espace/demandes/r1',
    '/pro/demandes',
    '/prestataires/saveurs-de-dakar',
    '/prestataires/saveurs-de-dakar/demande',
    '/faq',
    '/connexion',
  ])('page %s : non, la personne est occupée', (path) => expect(opensTutorial(path)).toBe(false));

  it('une demande de devis en cours : jamais de tutoriel', () => {
    expect(skipsTutorial('/prestataires/saveurs-de-dakar/demande')).toBe(true);
    expect(skipsTutorial('/prestataires/saveurs-de-dakar')).toBe(false);
  });
});
