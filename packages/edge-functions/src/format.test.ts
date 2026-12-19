import { fr } from '@afro/common/i18n';
import { describe, expect, it } from 'vitest';
import {
  EVENT_TYPE_LABELS,
  escapeHtml,
  eventTypeLabel,
  formatDayInParis,
  formatEventDate,
  formatPrice,
} from '../../../supabase/functions/_shared/emails/format.ts';

describe('mise en forme des e-mails', () => {
  it('écrit les montants comme le site (centimes, espaces insécables)', () => {
    expect(formatPrice(90000)).toBe('900\u00a0€');
    expect(formatPrice(350050)).toBe('3\u202f500,50\u00a0€');
  });

  it('écrit la date d’un événement en toutes lettres, sans décalage de fuseau', () => {
    expect(formatEventDate('2027-06-12')).toBe('samedi 12 juin 2027');
  });

  it('donne le jour à Paris d’un horodatage UTC', () => {
    // 23 h 30 UTC le 21/12 = 0 h 30 le 22/12 à Paris.
    expect(formatDayInParis('2026-12-21T23:30:00Z')).toBe('mardi 22 décembre');
  });

  it('a les mêmes noms de types d’événement que le site', () => {
    expect(EVENT_TYPE_LABELS).toEqual(fr.eventTypes);
    expect(eventTypeLabel('inconnu')).toBe('Événement');
  });

  it('échappe le HTML', () => {
    expect(escapeHtml('<b>"Chez Awa" & fils</b>')).toBe(
      '&lt;b&gt;&quot;Chez Awa&quot; &amp; fils&lt;/b&gt;',
    );
  });
});
