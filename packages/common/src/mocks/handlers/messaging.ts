import { delay, http, HttpResponse } from 'msw';
import {
  createReportInputSchema,
  sendMessageInputSchema,
  updateConversationsInputSchema,
} from '../../schemas';
import type { ConversationSummary, Report } from '../../types';
import {
  applyConversationAction,
  conversationSide,
  conversationStateOf,
  extendQuoteRequestOnProviderReply,
  isConversationClosed,
  isConversationHiddenFor,
  markConversationReadFor,
  postMessage,
  visibleMessages,
} from '../conversations';
import type { MockDb } from '../db';
import { toPublicUser } from '../mappers';
import { apiError, currentUser, invalidInput } from './http';

/** Messagerie (C4 / S5) et signalements. Lot 4. */
export function messagingHandlers(db: MockDb) {
  /** La conversation et le côté de l'utilisateur connecté (404 s'il n'en fait pas partie). */
  function findForUser(conversationId: string, userId: string) {
    const conversation = db.data.conversations.find((c) => c.id === conversationId);
    const side = conversation && conversationSide(conversation, userId);
    return conversation && side ? { conversation, side } : undefined;
  }

  return [
    http.get('*/api/conversations', async ({ request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

      const side = new URL(request.url).searchParams.get('side') ?? 'client';
      const summaries: ConversationSummary[] = db.data.conversations
        .filter((c) => (side === 'provider' ? c.providerUserId : c.clientId) === user.id)
        .filter((c) => !isConversationHiddenFor(c, conversationStateOf(db, c.id, user.id)))
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
        .map((conversation) => {
          const otherId = side === 'provider' ? conversation.clientId : conversation.providerUserId;
          const other = db.data.users.find((u) => u.id === otherId)!;
          const quoteRequest = db.data.quoteRequests.find(
            (r) => r.id === conversation.quoteRequestId,
          )!;
          const provider = db.data.providers.find((p) => p.id === quoteRequest.providerId)!;
          const state = conversationStateOf(db, conversation.id, user.id);
          const messages = visibleMessages(
            db.data.messages.filter((m) => m.conversationId === conversation.id),
            state,
          );
          const unreadCount =
            side === 'provider' ? conversation.unreadCountProvider : conversation.unreadCountClient;
          return {
            conversation,
            otherParticipant: toPublicUser(other),
            providerName: provider.displayName,
            lastMessage: messages.at(-1),
            // « Marquée non lue » compte pour au moins 1, sans toucher au vrai compteur.
            unreadCount: Math.max(unreadCount, state?.markedUnread ? 1 : 0),
            archived: state?.archivedAt !== undefined,
          };
        });
      return HttpResponse.json(summaries);
    }),

    http.get('*/api/conversations/:conversationId/messages', async ({ params, request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

      const found = findForUser(String(params.conversationId), user.id);
      if (!found) return apiError(404, 'conversation_not_found', 'Conversation introuvable.');
      const messages = visibleMessages(
        db.data.messages.filter((m) => m.conversationId === found.conversation.id),
        conversationStateOf(db, found.conversation.id, user.id),
      ).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      return HttpResponse.json(messages);
    }),

    http.post('*/api/conversations/:conversationId/messages', async ({ params, request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

      const found = findForUser(String(params.conversationId), user.id);
      if (!found) return apiError(404, 'conversation_not_found', 'Conversation introuvable.');
      const parsed = sendMessageInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return invalidInput(parsed.error);

      const quoteRequest = db.data.quoteRequests.find(
        (r) => r.id === found.conversation.quoteRequestId,
      )!;
      if (isConversationClosed(quoteRequest)) {
        return apiError(
          409,
          'conversation_closed',
          'Cette demande est close : la conversation est fermée.',
        );
      }

      const message = db.update(() => {
        if (found.side === 'provider') extendQuoteRequestOnProviderReply(quoteRequest, db.now());
        return postMessage(db, found.conversation, user.id, parsed.data.body);
      });
      return HttpResponse.json(message, { status: 201 });
    }),

    http.post('*/api/conversations/:conversationId/read', async ({ params, request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

      const found = findForUser(String(params.conversationId), user.id);
      if (!found) return apiError(404, 'conversation_not_found', 'Conversation introuvable.');

      db.update(() => markConversationReadFor(db, found.conversation, user.id));
      return new HttpResponse(null, { status: 204 });
    }),

    // Mode sélection : une action sur plusieurs conversations, pour moi seulement.
    // Tout ou rien : si l'une n'est pas à moi, rien ne change (404).
    http.post('*/api/conversations/actions', async ({ request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

      const parsed = updateConversationsInputSchema.safeParse(
        await request.json().catch(() => null),
      );
      if (!parsed.success) return invalidInput(parsed.error);

      const conversations = [...new Set(parsed.data.ids)].map(
        (conversationId) => findForUser(conversationId, user.id)?.conversation,
      );
      if (conversations.some((c) => c === undefined)) {
        return apiError(404, 'conversation_not_found', 'Conversation introuvable.');
      }
      db.update(() => {
        for (const conversation of conversations) {
          applyConversationAction(db, conversation!, user.id, parsed.data.action);
        }
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.post('*/api/reports', async ({ request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

      const parsed = createReportInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return invalidInput(parsed.error);

      const report = db.update(() => {
        const now = db.now().toISOString();
        const created: Report = {
          id: db.newId('report'),
          reporterId: user.id,
          ...parsed.data,
          status: 'open',
          createdAt: now,
          updatedAt: now,
        };
        db.data.reports.push(created);
        return created;
      });
      return HttpResponse.json(report, { status: 201 });
    }),

    // A3 bis : les avertissements de l'équipe pas encore lus.
    http.get('*/api/me/warnings', async ({ request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');
      return HttpResponse.json(
        db.data.userWarnings
          .filter((w) => w.userId === user.id && !w.acknowledgedAt)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      );
    }),

    http.post('*/api/me/warnings/:warningId/acknowledge', async ({ params, request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');
      const warning = db.data.userWarnings.find(
        (w) => w.id === params.warningId && w.userId === user.id,
      );
      if (!warning) return apiError(404, 'warning_not_found', 'Avertissement introuvable.');
      if (!warning.acknowledgedAt) {
        db.update(() => {
          warning.acknowledgedAt = db.now().toISOString();
        });
      }
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
