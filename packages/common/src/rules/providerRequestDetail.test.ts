import { describe, expect, it } from 'vitest';
import { dayAvailability, daysToReply, requestSteps, requestTitle } from './providerRequestDetail';

describe('détail d’une demande (prestataire)', () => {
  it('écrit le titre avec élision', () => {
    expect(requestTitle({ eventType: 'wedding' }, { firstName: 'Aïssatou' })).toBe(
      'Mariage d’Aïssatou',
    );
    expect(requestTitle({ eventType: 'birthday' }, { firstName: 'Kévin' })).toBe(
      'Anniversaire de Kévin',
    );
    expect(requestTitle({ eventType: 'wedding' }, { firstName: 'Hawa' })).toBe('Mariage d’Hawa');
  });

  it('dit si le prestataire est libre ce jour-là', () => {
    const day = '2027-02-27';
    const booking = (id: string) => ({ date: day, reason: 'booking' as const, bookingId: id });
    expect(dayAvailability([], day, 2).kind).toBe('free');
    expect(dayAvailability([{ date: '2027-02-28', reason: 'manual' }], day, 2).kind).toBe('free');
    expect(dayAvailability([{ date: day, reason: 'manual' }], day, 2)).toEqual({
      kind: 'blocked',
      label: 'Jour bloqué dans ton agenda',
    });
    expect(dayAvailability([booking('b1')], day, 2)).toEqual({
      kind: 'partly',
      label: 'Déjà 1 réservation',
      count: 1,
    });
    expect(dayAvailability([booking('b1'), booking('b2')], day, 2).kind).toBe('full');
    // La réservation de cette demande ne compte pas.
    expect(dayAvailability([booking('b1')], day, 1, 'b1').kind).toBe('free');
  });

  it('compte les jours pour répondre', () => {
    const now = new Date('2026-12-10T10:00:00Z');
    const left = (expiresAt: string, status: 'pending' | 'quoted' = 'pending') =>
      daysToReply({ status, expiresAt }, now);
    expect(left('2026-12-15T09:00:00Z')).toBe(5);
    expect(left('2026-12-10T12:00:00Z')).toBe(1);
    expect(left('2026-12-10T09:00:00Z')).toBeNull();
    expect(left('2026-12-15T09:00:00Z', 'quoted')).toBeNull();
  });

  const request = {
    createdAt: '2026-12-10T10:00:00Z',
    updatedAt: '2026-12-12T10:00:00Z',
  };
  const labels = (steps: ReturnType<typeof requestSteps>) =>
    steps.map((s) => `${s.label}:${s.state}`);

  it('suit une demande à traiter', () => {
    expect(labels(requestSteps({ ...request, status: 'pending' }, []))).toEqual([
      'Demande reçue:done',
      'Devis à envoyer:current',
      'Réponse du client:todo',
      'Réservation confirmée:todo',
    ]);
  });

  it('suit un devis envoyé, puis accepté', () => {
    const quotes = [{ createdAt: '2026-12-11T10:00:00Z' }, { createdAt: '2026-12-12T10:00:00Z' }];
    expect(labels(requestSteps({ ...request, status: 'quoted' }, quotes))).toEqual([
      'Demande reçue:done',
      'Devis envoyé (version 2):done',
      'Réponse du client:current',
      'Réservation confirmée:todo',
    ]);
    const booking = {
      status: 'confirmed' as const,
      createdAt: '2026-12-13T10:00:00Z',
      updatedAt: '2026-12-13T10:00:00Z',
    };
    const steps = requestSteps({ ...request, status: 'accepted' }, quotes, booking);
    expect(labels(steps)).toEqual([
      'Demande reçue:done',
      'Devis envoyé (version 2):done',
      'Devis accepté:done',
      'Réservation confirmée:done',
    ]);
    // L'app traduit d'après `id` et `version`.
    expect(steps[1]).toMatchObject({ id: 'quoteSent', version: 2 });
    expect(steps[1]!.at).toBe('2026-12-12T10:00:00Z');
  });

  it('s’arrête sur un refus, une expiration ou une annulation', () => {
    expect(labels(requestSteps({ ...request, status: 'declined' }, []))).toEqual([
      'Demande reçue:done',
      'Demande refusée:stopped',
    ]);
    expect(labels(requestSteps({ ...request, status: 'expired' }, []))).toEqual([
      'Demande reçue:done',
      'Demande expirée:stopped',
    ]);
    expect(
      labels(
        requestSteps({ ...request, status: 'cancelled' }, [{ createdAt: '2026-12-11T10:00:00Z' }]),
      ),
    ).toEqual(['Demande reçue:done', 'Devis envoyé:done', 'Demande annulée par le client:stopped']);
    const cancelled = {
      status: 'cancelled' as const,
      createdAt: '2026-12-13T10:00:00Z',
      updatedAt: '2026-12-14T10:00:00Z',
    };
    expect(
      labels(
        requestSteps(
          { ...request, status: 'accepted' },
          [{ createdAt: '2026-12-11T10:00:00Z' }],
          cancelled,
        ),
      ).at(-1),
    ).toBe('Réservation annulée:stopped');
  });
});
