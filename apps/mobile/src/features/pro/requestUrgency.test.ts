import type { QuoteRequest } from '@afro/common';
import { requestUrgency } from './requestUrgency';

const now = new Date('2026-11-25T10:00:00Z');
const urgency = (
  expiresAt: string,
  createdAt = '2026-11-20T10:00:00Z',
  status: QuoteRequest['status'] = 'pending',
) => requestUrgency({ status, expiresAt, createdAt }, now);

describe('requestUrgency', () => {
  it('rouge quand la demande expire dans moins de 48 h, en jours puis en heures', () => {
    expect(urgency('2026-11-27T09:00:00Z')).toEqual({
      label: 'Expire dans 1 j',
      tone: 'destructive',
    });
    expect(urgency('2026-11-25T18:00:00Z')).toEqual({
      label: 'Expire dans 8 h',
      tone: 'destructive',
    });
  });

  it('« Nouvelle » pendant 48 h, puis « À traiter »', () => {
    expect(urgency('2026-12-01T10:00:00Z', '2026-11-24T10:00:00Z')).toEqual({
      label: 'Nouvelle',
      tone: 'sun',
    });
    expect(urgency('2026-11-29T10:00:00Z', '2026-11-22T10:00:00Z')).toEqual({
      label: 'À traiter',
      tone: 'warning',
    });
  });

  it('le badge habituel côté prestataire sinon', () => {
    expect(urgency('2026-12-01T10:00:00Z', undefined, 'quoted').label).toBe('Devis envoyé');
  });
});
