import { describe, expect, it } from 'vitest';
import {
  contactEmail,
  isLegalInfoIncomplete,
  missingLegalFields,
  type LegalInfo,
} from './legalInfo';

const complete: LegalInfo = {
  publisherName: 'Awa Diop',
  legalForm: 'Entrepreneur individuel (micro-entreprise)',
  address: '1 rue de la Paix, 75002 Paris',
  registration: 'SIREN 123 456 789',
  vatNumber: null,
  publicationDirector: 'Awa Diop',
  email: 'contact@wenzee.fr',
  phone: '01 23 45 67 89',
};

describe('legalInfo', () => {
  it('est complet sans numéro de TVA (facultatif)', () => {
    expect(missingLegalFields(complete)).toEqual([]);
    expect(isLegalInfoIncomplete(complete)).toBe(false);
  });

  it('liste les champs obligatoires vides ou blancs', () => {
    const info = { ...complete, address: null, phone: '  ' };
    expect(missingLegalFields(info)).toEqual(['address', 'phone']);
    expect(isLegalInfoIncomplete(info)).toBe(true);
  });

  it('retombe sur l’adresse de contact provisoire', () => {
    expect(contactEmail(complete)).toBe('contact@wenzee.fr');
    expect(contactEmail({ ...complete, email: null })).toBe('contact@wenzee.example');
  });
});
