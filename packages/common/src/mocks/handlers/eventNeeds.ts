import { delay, http, HttpResponse } from 'msw';
import type { z } from 'zod';
import { canAccessClientArea, canAccessProArea } from '../../rules/accountType';
import { maskContactDetails } from '../../rules/contactMasking';
import {
  canPublishNeed,
  canSeeNeed,
  canSendProposal,
  filledNeedId,
  guestRangeOf,
  isNeedOpen,
  isValidNeedDeadline,
} from '../../rules/eventNeed';
import { isProviderAvailable } from '../../rules/isProviderAvailable';
import { eventNeedInputSchema, eventNeedMessages, eventProposalInputSchema } from '../../schemas';
import type {
  EventNeed,
  EventNeedSummary,
  EventProposal,
  Opportunity,
  PlannedEvent,
  ProviderProfile,
  ReceivedProposal,
} from '../../types';
import { distanceKm } from '../../utils/distance';
import type { MockDb } from '../db';
import type { MockData } from '../data';
import { toProviderCard, toPublicUser } from '../mappers';
import { accountTypeError, apiError, currentUser, invalidInput } from './http';

/** Mêmes codes et messages que la base (migration des besoins). */
const eventNotFound = () => apiError(404, 'event_not_found', 'Événement introuvable.');
const needNotFound = () => apiError(404, 'need_not_found', 'Besoin introuvable.');
const needClosed = () =>
  apiError(409, 'need_closed', 'Ce besoin est fermé : tu ne peux plus le modifier.');
const proposalNotFound = () => apiError(404, 'proposal_not_found', 'Proposition introuvable.');
const notPublished = () =>
  apiError(403, 'provider_not_published', 'Ton profil doit être en ligne pour te proposer.');
const authError = () => apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

/** Le code HTTP de chaque refus de `canPublishNeed` et `canSendProposal`. */
const REFUSAL_STATUS = {
  invalid_deadline: 422,
  too_many_needs: 422,
  already_proposed: 409,
  need_closed: 409,
  provider_unavailable: 409,
  need_full: 409,
  too_many_proposals: 429,
} as const;

/** Le client demande un devis à un prestataire qui s'était proposé : la demande est notée sur sa proposition. */
export function linkProposalToRequest(
  data: MockData,
  { eventId, providerId, requestId }: { eventId: string; providerId: string; requestId: string },
) {
  const needIds = data.eventNeeds
    .filter((n) => n.eventId === eventId && n.status !== 'filled')
    .map((n) => n.id);
  for (const p of data.eventProposals) {
    if (needIds.includes(p.needId) && p.providerId === providerId && p.status === 'sent') {
      p.quoteRequestId = requestId;
    }
  }
}

/** Le client accepte un devis : le besoin de la proposition passe en « Pourvu ». */
export function fillNeedOfRequest(data: MockData, requestId: string, at: string) {
  const needId = filledNeedId(data.eventProposals, requestId);
  const need = data.eventNeeds.find((n) => n.id === needId);
  if (need) Object.assign(need, { status: 'filled', updatedAt: at });
}

/**
 * « Publier un besoin » (24/12/2026). Côté client : ses besoins et les propositions reçues. Côté
 * prestataire : les besoins qui le concernent, sans les informations privées du client.
 */
export function eventNeedHandlers(db: MockDb) {
  const today = () => db.now().toISOString().slice(0, 10);

  async function parseBody<S extends z.ZodType>(request: Request, schema: S) {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    return parsed.success
      ? { data: parsed.data as z.output<S> }
      : { error: invalidInput(parsed.error) };
  }

  /** Les propositions à lire : envoyées, d'un prestataire toujours en ligne. */
  function sentProposals(needId: string): { proposal: EventProposal; provider: ProviderProfile }[] {
    return db.data.eventProposals.flatMap((proposal) => {
      if (proposal.needId !== needId || proposal.status !== 'sent') return [];
      const provider = db.data.providers.find((p) => p.id === proposal.providerId);
      return provider?.status === 'published' ? [{ proposal, provider }] : [];
    });
  }

  // ---------------------------------------------------------------- Côté client

  function clientAccess(request: Request, eventId: unknown, write: boolean) {
    const user = currentUser(db, request);
    if (!user) return { error: authError() };
    if (write && !canAccessClientArea(user)) return { error: accountTypeError('clientOnly') };
    const event = db.data.events.find(
      (e) => e.id === eventId && e.clientId === user.id && !e.deletedAt,
    );
    return event ? { event } : { error: eventNotFound() };
  }

  const needsOf = (eventId: string) => db.data.eventNeeds.filter((n) => n.eventId === eventId);
  const toSummary = (need: EventNeed): EventNeedSummary => ({
    ...need,
    proposalCount: sentProposals(need.id).length,
  });

  /** Une catégorie que l'on peut chercher : une sous-catégorie du catalogue. */
  const isSubcategory = (categoryId: string) =>
    db.data.categories.some((c) => c.id === categoryId && c.parentId);
  const unknownCategory = () => apiError(400, 'invalid_input', 'Catégorie inconnue.');

  /** Le besoin tel qu'il est enregistré : coordonnées masquées, champs facultatifs vides absents. */
  function withInput(
    base: Pick<EventNeed, 'id' | 'eventId' | 'createdAt'>,
    input: z.output<typeof eventNeedInputSchema>,
  ): EventNeed {
    return {
      ...base,
      ...input,
      title: maskContactDetails(input.title).text,
      description: maskContactDetails(input.description).text,
      status: 'open',
      updatedAt: db.now().toISOString(),
    };
  }

  // ---------------------------------------------------------------- Côté prestataire

  function providerAccess(request: Request) {
    const user = currentUser(db, request);
    if (!user) return { error: authError() };
    if (!canAccessProArea(user)) return { error: accountTypeError('providerOnly') };
    return { provider: db.data.providers.find((p) => p.userId === user.id) };
  }

  const isFree = (provider: ProviderProfile, date: string) =>
    isProviderAvailable(
      {
        maxBookingsPerDay: provider.maxBookingsPerDay,
        unavailabilities: db.data.unavailabilities.filter((u) => u.providerId === provider.id),
      },
      date,
    );

  const myProposal = (needId: string, provider: ProviderProfile) =>
    db.data.eventProposals.find((p) => p.needId === needId && p.providerId === provider.id);

  /** Le besoin et son événement, s'ils existent encore (événement supprimé : introuvable). */
  function findNeed(needId: unknown): { need: EventNeed; event: PlannedEvent } | undefined {
    const need = db.data.eventNeeds.find((n) => n.id === needId);
    const event = need && db.data.events.find((e) => e.id === need.eventId && !e.deletedAt);
    const client = event && db.data.users.find((u) => u.id === event.clientId);
    return need && event && client?.status === 'active' ? { need, event } : undefined;
  }

  /** Tout ce que le prestataire voit, et rien d'autre. */
  function toOpportunity(
    { need, event }: { need: EventNeed; event: PlannedEvent },
    provider: ProviderProfile,
  ): Opportunity {
    const client = toPublicUser(db.data.users.find((u) => u.id === event.clientId)!);
    const mine = myProposal(need.id, provider);
    const distance =
      provider.location && need.location && distanceKm(provider.location, need.location);
    return {
      id: need.id,
      categoryId: need.categoryId,
      title: need.title,
      description: need.description,
      ...(need.showBudget && { budgetMin: need.budgetMin, budgetMax: need.budgetMax }),
      closesOn: need.closesOn,
      eventType: event.type,
      eventDate: event.date,
      city: event.city,
      ...(distance !== undefined && { distanceKm: Math.round(distance) }),
      guestRange: guestRangeOf(event.guestCount),
      clientName: `${client.firstName} ${client.lastNameInitial}`,
      proposalCount: sentProposals(need.id).length,
      isOpen: isNeedOpen(need, event, today()),
      isFilled: need.status === 'filled',
      ...(mine && mine.status !== 'withdrawn' && { myProposal: mine }),
      createdAt: need.createdAt,
    };
  }

  const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
    b.createdAt.localeCompare(a.createdAt);

  return [
    http.get('*/api/events/:eventId/needs', async ({ params, request }) => {
      await delay();
      const { event, error } = clientAccess(request, params.eventId, false);
      if (error) return error;
      return HttpResponse.json(needsOf(event.id).map(toSummary));
    }),

    http.post('*/api/events/:eventId/needs', async ({ params, request }) => {
      await delay();
      const { event, error } = clientAccess(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, eventNeedInputSchema);
      if (body.error) return body.error;
      if (!isSubcategory(body.data.categoryId)) return unknownCategory();
      const rule = canPublishNeed(body.data, {
        eventDate: event.date,
        openNeeds: needsOf(event.id).filter((n) => n.status === 'open').length,
        today: today(),
      });
      if (!rule.allowed) return apiError(REFUSAL_STATUS[rule.reason], rule.reason, rule.message);
      const need = db.update((data) => {
        const created = withInput(
          { id: db.newId('need'), eventId: event.id, createdAt: db.now().toISOString() },
          body.data,
        );
        data.eventNeeds.push(created);
        return created;
      });
      return HttpResponse.json(toSummary(need), { status: 201 });
    }),

    http.put('*/api/events/:eventId/needs/:needId', async ({ params, request }) => {
      await delay();
      const { event, error } = clientAccess(request, params.eventId, true);
      if (error) return error;
      const need = needsOf(event.id).find((n) => n.id === params.needId);
      if (!need) return needNotFound();
      const body = await parseBody(request, eventNeedInputSchema);
      if (body.error) return body.error;
      if (need.status !== 'open') return needClosed();
      const { categoryId, closesOn } = body.data;
      if (categoryId !== need.categoryId) {
        if (!isSubcategory(categoryId)) return unknownCategory();
        // Les prestataires se sont proposés pour un DJ : on n'en fait pas un besoin de traiteur.
        if (db.data.eventProposals.some((p) => p.needId === need.id)) {
          return apiError(
            409,
            'need_has_proposals',
            'Des prestataires se sont déjà proposés : publie plutôt un nouveau besoin.',
          );
        }
      }
      // Une date limite déjà passée peut rester telle quelle quand on corrige autre chose.
      if (closesOn !== need.closesOn && !isValidNeedDeadline(closesOn, event.date, today())) {
        return apiError(422, 'invalid_deadline', eventNeedMessages.deadlineRange);
      }
      const updated = db.update((data) => {
        const { id, eventId, createdAt } = need;
        const next = withInput({ id, eventId, createdAt }, body.data);
        data.eventNeeds = data.eventNeeds.map((n) => (n.id === need.id ? next : n));
        return next;
      });
      return HttpResponse.json(toSummary(updated));
    }),

    http.post('*/api/events/:eventId/needs/:needId/close', async ({ params, request }) => {
      await delay();
      const { event, error } = clientAccess(request, params.eventId, true);
      if (error) return error;
      const need = needsOf(event.id).find((n) => n.id === params.needId);
      if (!need) return needNotFound();
      if (need.status !== 'open') return needClosed();
      db.update(() => {
        need.status = 'closed';
        need.updatedAt = db.now().toISOString();
      });
      return HttpResponse.json(toSummary(need));
    }),

    http.get('*/api/events/:eventId/needs/:needId/proposals', async ({ params, request }) => {
      await delay();
      const { event, error } = clientAccess(request, params.eventId, false);
      if (error) return error;
      const need = needsOf(event.id).find((n) => n.id === params.needId);
      if (!need) return needNotFound();
      const received: ReceivedProposal[] = sentProposals(need.id)
        .sort((a, b) => b.proposal.sentAt.localeCompare(a.proposal.sentAt))
        .map(({ proposal, provider }) => ({ proposal, provider: toProviderCard(provider) }));
      return HttpResponse.json(received);
    }),

    http.post(
      '*/api/events/:eventId/needs/:needId/proposals/:proposalId/decline',
      async ({ params, request }) => {
        await delay();
        const { event, error } = clientAccess(request, params.eventId, true);
        if (error) return error;
        const need = needsOf(event.id).find((n) => n.id === params.needId);
        if (!need) return needNotFound();
        const sent = sentProposals(need.id).find((s) => s.proposal.id === params.proposalId);
        if (!sent) return proposalNotFound();
        db.update(() => {
          sent.proposal.status = 'declined';
          sent.proposal.updatedAt = db.now().toISOString();
        });
        return new HttpResponse(null, { status: 204 });
      },
    ),

    http.get('*/api/opportunities', async ({ request }) => {
      await delay();
      const { provider, error } = providerAccess(request);
      if (error) return error;
      if (!provider) return HttpResponse.json([]);
      const opportunities = db.data.eventNeeds
        .flatMap((n) => findNeed(n.id) ?? [])
        .filter(
          ({ need, event }) =>
            isNeedOpen(need, event, today()) &&
            canSeeNeed(provider, need, event) &&
            isFree(provider, event.date),
        )
        .map((found) => toOpportunity(found, provider))
        .sort(newestFirst);
      return HttpResponse.json(opportunities);
    }),

    // Avant « /opportunities/:needId », sinon « mine » serait pris pour un identifiant.
    http.get('*/api/opportunities/mine', async ({ request }) => {
      await delay();
      const { provider, error } = providerAccess(request);
      if (error) return error;
      if (!provider) return HttpResponse.json([]);
      const mine = db.data.eventProposals
        .filter((p) => p.providerId === provider.id && p.status !== 'withdrawn')
        .sort((a, b) => b.sentAt.localeCompare(a.sentAt))
        .flatMap((p) => findNeed(p.needId) ?? [])
        .map((found) => toOpportunity(found, provider));
      return HttpResponse.json(mine);
    }),

    http.get('*/api/opportunities/:needId', async ({ params, request }) => {
      await delay();
      const { provider, error } = providerAccess(request);
      if (error) return error;
      const found = findNeed(params.needId);
      if (!provider || !found) return needNotFound();
      const opportunity = toOpportunity(found, provider);
      const visible =
        opportunity.myProposal ||
        (opportunity.isOpen && canSeeNeed(provider, found.need, found.event));
      return visible ? HttpResponse.json(opportunity) : needNotFound();
    }),

    http.post('*/api/opportunities/:needId/proposal', async ({ params, request }) => {
      await delay();
      const { provider, error } = providerAccess(request);
      if (error) return error;
      const body = await parseBody(request, eventProposalInputSchema);
      if (body.error) return body.error;
      if (provider?.status !== 'published') return notPublished();
      const found = findNeed(params.needId);
      if (!found || !canSeeNeed(provider, found.need, found.event)) return needNotFound();
      const previous = myProposal(found.need.id, provider);
      const rule = canSendProposal({
        previousStatus: previous?.status,
        isOpen: isNeedOpen(found.need, found.event, today()),
        isAvailable: isFree(provider, found.event.date),
        proposalCount: sentProposals(found.need.id).length,
        sentToday: db.data.eventProposals.filter(
          (p) => p.providerId === provider.id && p.sentAt.slice(0, 10) === today(),
        ).length,
      });
      if (!rule.allowed) return apiError(REFUSAL_STATUS[rule.reason], rule.reason, rule.message);
      const proposal = db.update((data) => {
        const at = db.now().toISOString();
        const next: EventProposal = {
          id: previous?.id ?? db.newId('prop'),
          needId: found.need.id,
          providerId: provider.id,
          message: maskContactDetails(body.data.message).text,
          ...(body.data.priceFrom !== undefined && { priceFrom: body.data.priceFrom }),
          status: 'sent',
          ...(previous?.quoteRequestId && { quoteRequestId: previous.quoteRequestId }),
          sentAt: at,
          createdAt: previous?.createdAt ?? at,
          updatedAt: at,
        };
        data.eventProposals = [...data.eventProposals.filter((p) => p.id !== next.id), next];
        return next;
      });
      return HttpResponse.json(proposal, { status: 201 });
    }),

    http.delete('*/api/opportunities/:needId/proposal', async ({ params, request }) => {
      await delay();
      const { provider, error } = providerAccess(request);
      if (error) return error;
      const proposal = provider && myProposal(String(params.needId), provider);
      if (proposal?.status !== 'sent') return proposalNotFound();
      db.update(() => {
        proposal.status = 'withdrawn';
        proposal.updatedAt = db.now().toISOString();
      });
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
