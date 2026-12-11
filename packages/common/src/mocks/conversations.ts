import { maskContactDetails, shouldMaskContactDetails } from '../rules/contactMasking';
import { computeQuoteRequestExpiresAt, shouldExpireQuoteRequest } from '../rules/quoteRequest';
import type {
  Conversation,
  ConversationAction,
  ConversationState,
  Message,
  MessageKind,
  QuoteRequest,
} from '../types';
import type { MockDb } from './db';

/*
 * Les opérations de la base mockée autour des demandes et des conversations.
 * Elles sont partagées par les handlers « demandes » et « messagerie » :
 * c'est ici que vivent les effets de bord (compteurs de non-lus, masquage…).
 */

/** De quel côté de la conversation est cet utilisateur ? (undefined : il n'en fait pas partie) */
export function conversationSide(
  conversation: Conversation,
  userId: string,
): 'client' | 'provider' | undefined {
  if (conversation.clientId === userId) return 'client';
  if (conversation.providerUserId === userId) return 'provider';
  return undefined;
}

/**
 * Ajoute un message dans une conversation.
 * - Règle n° 7 : les téléphones et emails sont masqués tant qu'il n'y a pas
 *   de réservation confirmée.
 * - Le compteur de non-lus de l'AUTRE personne augmente (pas pour les messages système,
 *   qui ne sont écrits par personne).
 */
export function postMessage(
  db: MockDb,
  conversation: Conversation,
  senderId: string,
  body: string,
  kind: MessageKind = 'text',
): Message {
  const now = afterLastDeletion(db, conversation.id).toISOString();
  const booking = db.data.bookings.find((b) => b.quoteRequestId === conversation.quoteRequestId);
  const masked =
    kind === 'text' && shouldMaskContactDetails(booking?.status)
      ? maskContactDetails(body)
      : { text: body, hasMaskedContent: false };

  const message: Message = {
    id: db.newId('msg'),
    conversationId: conversation.id,
    senderId,
    kind,
    body: masked.text,
    hasMaskedContent: masked.hasMaskedContent,
    createdAt: now,
    updatedAt: now,
  };
  db.data.messages.push(message);
  // Comme le trigger de la base : ma conversation archivée revient quand l'AUTRE écrit.
  for (const state of db.data.conversationStates) {
    if (state.conversationId === conversation.id && state.userId !== senderId && state.archivedAt) {
      delete state.archivedAt;
      state.updatedAt = now;
    }
  }

  conversation.lastMessageAt = now;
  conversation.updatedAt = now;
  if (kind !== 'system') {
    if (senderId === conversation.clientId) conversation.unreadCountProvider += 1;
    else conversation.unreadCountClient += 1;
  } else {
    // Un message système concerne les deux : chacun le verra comme nouveau.
    conversation.unreadCountClient += 1;
    conversation.unreadCountProvider += 1;
  }
  return message;
}

/**
 * Expiration automatique des demandes sans réponse (7 jours).
 * Le vrai back-end le fera avec une tâche planifiée ; ici, on vérifie
 * à chaque lecture des demandes, ce qui revient au même pour l'utilisateur.
 */
export function expireStaleQuoteRequests(db: MockDb): void {
  const now = db.now();
  let changed = false;
  for (const request of db.data.quoteRequests) {
    if (!shouldExpireQuoteRequest(request, now)) continue;
    request.status = 'expired';
    request.updatedAt = now.toISOString();
    const conversation = db.data.conversations.find((c) => c.quoteRequestId === request.id);
    if (conversation) {
      postMessage(
        db,
        conversation,
        conversation.providerUserId,
        'Demande expirée : le prestataire n’a pas répondu sous 7 jours.',
        'system',
      );
    }
    changed = true;
  }
  if (changed) db.save();
}

/**
 * Quand le prestataire répond à une demande encore « pending » (une question,
 * par exemple), le délai de 7 jours repart de zéro : il est actif, la demande
 * ne doit pas expirer pendant qu'il échange avec le client.
 */
export function extendQuoteRequestOnProviderReply(request: QuoteRequest, now: Date): void {
  if (request.status === 'pending') {
    request.expiresAt = computeQuoteRequestExpiresAt(now);
  }
}

/** Les demandes terminées ferment la conversation : on ne peut plus écrire. */
export function isConversationClosed(request: QuoteRequest): boolean {
  return ['declined', 'expired', 'cancelled'].includes(request.status);
}

/*
 * L'état d'une conversation POUR UN participant (archivée, supprimée, marquée non lue).
 * Mêmes règles que la table conversation_states et la vue my_conversations de Supabase.
 */

/** Mon état pour cette conversation (undefined : je n'ai jamais rien fait dessus). */
export function conversationStateOf(
  db: MockDb,
  conversationId: string,
  userId: string,
): ConversationState | undefined {
  return db.data.conversationStates.find(
    (s) => s.conversationId === conversationId && s.userId === userId,
  );
}

/**
 * L'heure d'un nouveau message : maintenant, mais toujours APRÈS une suppression de la
 * conversation. Dans la démo, l'horloge compte en millisecondes : un message envoyé dans la
 * même milliseconde que la suppression serait sinon caché avec les anciens.
 */
function afterLastDeletion(db: MockDb, conversationId: string): Date {
  let at = db.now().getTime();
  for (const state of db.data.conversationStates) {
    if (state.conversationId === conversationId && state.deletedAt) {
      at = Math.max(at, Date.parse(state.deletedAt) + 1);
    }
  }
  return new Date(at);
}

/** Supprimée pour moi, et aucun message n'est arrivé depuis : je ne la vois plus. */
export function isConversationHiddenFor(
  conversation: Conversation,
  state: ConversationState | undefined,
): boolean {
  return state?.deletedAt !== undefined && conversation.lastMessageAt <= state.deletedAt;
}

/** Les messages que je vois : après ma suppression de la conversation, s'il y en a une. */
export function visibleMessages(
  messages: readonly Message[],
  state: ConversationState | undefined,
): Message[] {
  const deletedAt = state?.deletedAt;
  return deletedAt ? messages.filter((m) => m.createdAt > deletedAt) : [...messages];
}

/** Ouvrir une conversation (ou la marquer lue) : mes messages reçus sont lus, mes non-lus à 0. */
export function markConversationReadFor(
  db: MockDb,
  conversation: Conversation,
  userId: string,
): void {
  const now = db.now().toISOString();
  for (const message of db.data.messages) {
    if (
      message.conversationId === conversation.id &&
      message.senderId !== userId &&
      !message.readAt
    ) {
      message.readAt = now;
    }
  }
  if (conversation.clientId === userId) conversation.unreadCountClient = 0;
  else conversation.unreadCountProvider = 0;
  const state = conversationStateOf(db, conversation.id, userId);
  if (state?.markedUnread) {
    state.markedUnread = false;
    state.updatedAt = now;
  }
}

/** Applique une action du mode sélection à UNE conversation, pour moi seulement. */
export function applyConversationAction(
  db: MockDb,
  conversation: Conversation,
  userId: string,
  action: ConversationAction,
): void {
  const now = db.now().toISOString();
  let state = conversationStateOf(db, conversation.id, userId);
  if (!state) {
    state = { conversationId: conversation.id, userId, markedUnread: false, updatedAt: now };
    db.data.conversationStates.push(state);
  }
  state.updatedAt = now;
  switch (action) {
    case 'read':
      markConversationReadFor(db, conversation, userId);
      break;
    case 'unread':
      state.markedUnread = true;
      break;
    case 'archive':
      state.archivedAt = now;
      break;
    case 'unarchive':
      delete state.archivedAt;
      break;
    case 'delete':
      state.deletedAt = now;
      delete state.archivedAt;
      state.markedUnread = false;
      // Mes non-lus repartent de zéro, sans marquer les messages « lus » pour l'autre.
      if (conversation.clientId === userId) conversation.unreadCountClient = 0;
      else conversation.unreadCountProvider = 0;
      break;
  }
}
