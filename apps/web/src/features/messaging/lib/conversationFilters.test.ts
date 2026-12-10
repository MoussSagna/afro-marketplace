import type { ConversationSummary, QuoteRequestStatus } from '@afro/common';
import { describe, expect, it } from 'vitest';
import {
  conversationFilterFrom,
  conversationTag,
  filterConversations,
  messageDayLabel,
  unreadConversationCount,
  withRequestStatus,
  type ConversationRow,
} from './conversationFilters';

/** Une conversation de test : seuls les champs utiles au filtre comptent. */
function summary(
  id: string,
  providerName: string,
  unreadCount: number,
  archived = false,
): ConversationSummary {
  return {
    conversation: { id, quoteRequestId: `req-${id}` },
    otherParticipant: { firstName: 'Aïssatou', lastNameInitial: 'N.' },
    providerName,
    unreadCount,
    archived,
  } as unknown as ConversationSummary;
}

const statuses = new Map<string, QuoteRequestStatus>([
  ['req-1', 'quoted'],
  ['req-2', 'accepted'],
  ['req-3', 'pending'],
  ['req-4', 'declined'],
]);
const rows: ConversationRow[] = withRequestStatus(
  [
    summary('1', 'Saveurs de Dakar', 2),
    summary('2', 'DJ Makossa Vibes', 0),
    summary('3', 'Douceurs Créoles', 1),
    summary('4', 'Compagnie Akwaba', 0),
    summary('5', 'Kinshasa Groove', 0), // statut inconnu
  ],
  statuses,
);
const names = (list: ConversationRow[]) => list.map((r) => r.summary.providerName);

describe('filtres de la messagerie (téléphone)', () => {
  it('Toutes, Non lus, Devis, Réservations', () => {
    expect(names(filterConversations(rows, 'toutes', '', 'client'))).toHaveLength(5);
    expect(names(filterConversations(rows, 'non-lus', '', 'client'))).toEqual([
      'Saveurs de Dakar',
      'Douceurs Créoles',
    ]);
    expect(names(filterConversations(rows, 'devis', '', 'client'))).toEqual(['Saveurs de Dakar']);
    expect(names(filterConversations(rows, 'reservations', '', 'client'))).toEqual([
      'DJ Makossa Vibes',
    ]);
  });

  it('Archivées : les conversations archivées, absentes des autres filtres', () => {
    const withArchived = withRequestStatus(
      [summary('1', 'Saveurs de Dakar', 2, true), summary('2', 'DJ Makossa Vibes', 0)],
      statuses,
    );
    expect(names(filterConversations(withArchived, 'archivees', '', 'client'))).toEqual([
      'Saveurs de Dakar',
    ]);
    expect(names(filterConversations(withArchived, 'toutes', '', 'client'))).toEqual([
      'DJ Makossa Vibes',
    ]);
    expect(filterConversations(withArchived, 'non-lus', '', 'client')).toEqual([]);
    expect(filterConversations(withArchived, 'devis', '', 'client')).toEqual([]);
    expect(unreadConversationCount(withArchived)).toBe(0);
    expect(conversationFilterFrom('archivees')).toBe('archivees');
  });

  it('compte les conversations non lues (pas les messages)', () => {
    expect(unreadConversationCount(rows)).toBe(2);
  });

  it('recherche par nom, sans tenir compte des majuscules ni des accents, et avec le filtre', () => {
    expect(names(filterConversations(rows, 'toutes', '  creole ', 'client'))).toEqual([
      'Douceurs Créoles',
    ]);
    expect(names(filterConversations(rows, 'toutes', 'DAKAR', 'client'))).toEqual([
      'Saveurs de Dakar',
    ]);
    expect(filterConversations(rows, 'reservations', 'dakar', 'client')).toEqual([]);
    // Côté prestataire, on cherche le nom du client.
    expect(filterConversations(rows, 'toutes', 'aïssatou', 'provider')).toHaveLength(5);
  });

  it('lit le filtre de l’adresse ; une valeur inconnue revient à « Toutes »', () => {
    expect(conversationFilterFrom('non-lus')).toBe('non-lus');
    expect(conversationFilterFrom('devis')).toBe('devis');
    expect(conversationFilterFrom('archives')).toBe('toutes');
    expect(conversationFilterFrom(null)).toBe('toutes');
  });

  it('étiquette d’état selon le côté ; rien pour une demande close ou inconnue', () => {
    expect(conversationTag('quoted', 'client')?.label).toBe('Devis reçu');
    expect(conversationTag('quoted', 'provider')?.label).toBe('Devis envoyé');
    expect(conversationTag('accepted', 'client')?.label).toBe('Réservé');
    expect(conversationTag('pending', 'client')?.label).toBe('Demande envoyée');
    expect(conversationTag('pending', 'provider')?.label).toBe('À traiter');
    expect(conversationTag('declined', 'client')).toBeNull();
    expect(conversationTag(undefined, 'client')).toBeNull();
  });
});

describe('séparateurs de jour du fil', () => {
  const now = new Date('2026-12-10T10:00:00Z');
  it('Aujourd’hui, Hier, puis la date (avec l’année si elle change), heure de Paris', () => {
    expect(messageDayLabel('2026-12-10T08:00:00Z', now)).toBe('Aujourd’hui');
    expect(messageDayLabel('2026-12-09T23:30:00Z', now)).toBe('Aujourd’hui'); // 00:30 à Paris
    expect(messageDayLabel('2026-12-09T12:00:00Z', now)).toBe('Hier');
    expect(messageDayLabel('2026-12-07T12:00:00Z', now)).toBe('lun. 7 déc.');
    expect(messageDayLabel('2025-12-07T12:00:00Z', now)).toBe('dim. 7 déc. 2025');
  });
});
