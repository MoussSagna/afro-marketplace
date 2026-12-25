import { describe, expect, it } from 'vitest';
import { NOTIFICATION_CHANNELS, samePrefs, visibleNotificationChannels } from './accountForm';
import { accountHomeGroups, accountTypeLabel, cityAndMemberSince } from './accountHome';
import {
  accountSectionFrom,
  accountSectionHref,
  accountSectionsFor,
  memberSince,
} from './accountSections';

const channels = (email: boolean) => ({ email, push: false, sms: false });
const prefs = {
  quotes: channels(true),
  messages: channels(true),
  bookings: channels(true),
  marketing: channels(false),
};

describe('rubriques de « Mon compte »', () => {
  it('lit la rubrique de l’adresse, et revient à la première si elle est inconnue ou absente', () => {
    expect(accountSectionFrom('securite').id).toBe('securite');
    expect(accountSectionFrom(null).id).toBe('informations');
    expect(accountSectionFrom('SECURITE').id).toBe('informations');
  });

  it('construit l’adresse d’une rubrique (la première sans paramètre)', () => {
    expect(accountSectionHref('informations')).toBe('/espace/compte');
    expect(accountSectionHref('notifications')).toBe('/espace/compte?rubrique=notifications');
    // V2-1a : « Mon compte » d'un prestataire est dans l'espace pro.
    expect(accountSectionHref('securite', '/pro/compte')).toBe('/pro/compte?rubrique=securite');
  });

  it('V2-1a : un prestataire n’a pas la rubrique « Préférences » (favoris)', () => {
    const ids = (type: 'client' | 'provider') => accountSectionsFor(type).map((s) => s.id);
    expect(ids('client')).toContain('preferences');
    expect(ids('provider')).toEqual(['informations', 'notifications', 'securite']);
    expect(accountSectionFrom('preferences', accountSectionsFor('provider')).id).toBe(
      'informations',
    );
  });

  it('écrit « Membre depuis » en UTC', () => {
    expect(memberSince('2025-03-01T00:30:00.000Z')).toBe('Membre depuis mars 2025');
    expect(memberSince('2025-02-28T23:30:00.000Z')).toBe('Membre depuis février 2025');
  });
});

describe('samePrefs', () => {
  it('compare les préférences canal par canal', () => {
    expect(samePrefs(prefs, structuredClone(prefs))).toBe(true);
    expect(samePrefs(prefs, { ...prefs, marketing: { ...prefs.marketing, sms: true } })).toBe(
      false,
    );
  });

  it('rappel du lundi absent (compte d’avant) : pareil qu’allumé', () => {
    expect(samePrefs(prefs, { ...prefs, checklist: channels(true) })).toBe(true);
    expect(samePrefs(prefs, { ...prefs, checklist: channels(false) })).toBe(false);
  });
});

describe('accueil de « Mon compte » (téléphone)', () => {
  const rows = (type: 'client' | 'provider', base: string) =>
    accountHomeGroups(type, base).map((group) => [group.title, group.rows.map((r) => r.label)]);

  it('client : Demandes et réservations, Mon compte (4 rubriques), Aide ; plus de « Mon activité »', () => {
    expect(rows('client', '/espace/compte')).toEqual([
      ['Demandes et réservations', ['Mes demandes', 'Mes réservations', 'Mes avis']],
      ['Mon compte', ['Informations personnelles', 'Notifications', 'Sécurité', 'Préférences']],
      [
        'Aide',
        [
          'Revoir le tutoriel',
          'Comment ça marche',
          'Questions fréquentes',
          'Conditions et confidentialité',
        ],
      ],
    ]);
  });

  it('prestataire : « Mon espace pro » (opportunités, réservations, fiche, avis), sans « Préférences » ni « Mon activité »', () => {
    expect(rows('provider', '/pro/compte')).toEqual([
      ['Mon espace pro', ['Opportunités', 'Réservations', 'Ma fiche prestataire', 'Avis reçus']],
      ['Mon compte', ['Informations personnelles', 'Notifications', 'Sécurité']],
      [
        'Aide',
        [
          'Revoir le tutoriel',
          'Comment ça marche',
          'Questions fréquentes',
          'Conditions et confidentialité',
        ],
      ],
    ]);
  });

  it('prestataire dont la fiche est en ligne : « Ma page publique » en tête de « Mon espace pro » (sprint T7)', () => {
    const [pro] = accountHomeGroups('provider', '/pro/compte', { publishedPage: true });
    expect(pro!.rows.map((r) => [r.label, r.href])[0]).toEqual([
      'Ma page publique',
      '/pro/ma-page',
    ]);
    expect(pro!.rows).toHaveLength(5);
  });

  it('client : « Mes demandes », « Mes réservations » et « Mes avis » mènent aux pages de l’espace client (question n° 80)', () => {
    const [follow] = accountHomeGroups('client', '/espace/compte');
    expect(follow!.rows.map((r) => r.href)).toEqual([
      '/espace/demandes',
      '/espace/reservations',
      '/espace/avis',
    ]);
  });

  it('les rubriques ont toujours `?rubrique=`, même « Informations personnelles »', () => {
    const [pro, account] = accountHomeGroups('provider', '/pro/compte');
    expect(pro!.rows.map((r) => r.href)).toEqual([
      '/pro/opportunites',
      '/pro/reservations',
      '/pro/profil',
      '/pro/avis',
    ]);
    expect(account!.rows.map((r) => r.href)).toEqual([
      '/pro/compte?rubrique=informations',
      '/pro/compte?rubrique=notifications',
      '/pro/compte?rubrique=securite',
    ]);
  });

  it('badge et ligne « ville · membre depuis »', () => {
    expect(accountTypeLabel('client')).toBe('Particulier');
    expect(accountTypeLabel('provider')).toBe('Prestataire');
    expect(cityAndMemberSince('Paris', 'Membre depuis mars 2025')).toBe(
      'Paris · membre depuis mars 2025',
    );
    expect(cityAndMemberSince(null, 'Membre depuis mars 2025')).toBe('Membre depuis mars 2025');
    expect(cityAndMemberSince('  ', 'Membre depuis mars 2025')).toBe('Membre depuis mars 2025');
  });
});

describe('canaux de notification affichés', () => {
  it('téléphone : E-mail et SMS, sans « Application » ; ordinateur : les trois', () => {
    expect(visibleNotificationChannels(true).map((c) => c.key)).toEqual(['email', 'sms']);
    expect(visibleNotificationChannels(false)).toBe(NOTIFICATION_CHANNELS);
  });

  it('« Application » compte toujours pour savoir si le formulaire est modifié', () => {
    const changed = { ...prefs, messages: { ...prefs.messages, push: true } };
    expect(samePrefs(prefs, changed)).toBe(false);
  });
});
