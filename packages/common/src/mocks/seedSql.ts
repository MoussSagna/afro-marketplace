import type {
  EventGuest,
  EventNeed,
  EventProposal,
  EventProvider,
  ModerationAction,
  PlannedEvent,
  Report,
  Booking,
  Quote,
  Conversation,
  Message,
  QuoteRequest,
  Category,
  CulturalOrigin,
  Media,
  Offering,
  ProviderProfile,
  Review,
  Unavailability,
  User,
} from '../types';
import type { MockData } from './data';
import { buildSeed } from './seed/buildSeed';
import { DEMO_PASSWORD, seedDemoAccounts } from './seed/people';

/*
 * Transforme le jeu de démo des mocks (buildSeed) en SQL pour Supabase (supabase/seed.sql).
 * Une seule source pour les données de démo : on modifie le seed TypeScript, puis
 * `pnpm db:seed-sql` régénère le fichier SQL. Un test vérifie qu'il est à jour.
 *
 * S2 : les comptes (auth.users + profils) et les comptes de démo.
 * S3 : le catalogue (catégories, origines, prestataires, formules, photos, dates bloquées, avis).
 * S5 → S9 : demandes, messages, devis, réservations, signalements, événements, journal d'admin.
 *
 * Ce fichier n'est PAS exporté par `@afro/common/mocks` : il ne sert qu'au script et au test.
 */

/**
 * Les dates du seed sont relatives à « maintenant » (une réservation « dans 20 jours »).
 * On construit le seed à cette date fixe, puis chaque date devient `now() + N secondes`
 * dans le SQL : le fichier ne change pas d'un jour à l'autre, et les dates restent relatives.
 */
export const SEED_SQL_REFERENCE_DATE = new Date('2026-12-01T12:00:00.000Z');

/**
 * Un uuid stable pour un identifiant du mock (« user-aissatou » donne toujours le même).
 * Postgres veut des uuid ; le hachage (FNV-1a, 4 variantes) suffit pour un jeu de démo.
 */
export function seedUuid(id: string): string {
  const words = [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x7f4a7c15].map((seed) => {
    let hash = seed >>> 0;
    for (const char of `${id}#${seed}`) {
      hash ^= char.codePointAt(0)!;
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
  });
  const hex = words.join('');
  // Format uuid, version 4 et variante RFC 4122 (pour que tous les outils l'acceptent).
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `${((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16)}${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-');
}

/** Un texte SQL entre apostrophes (les apostrophes du texte sont doublées). */
export function sqlText(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlNullableText(value: string | undefined): string {
  return value === undefined ? 'null' : sqlText(value);
}

/** Une date ISO du seed → `now() + interval 'N seconds'` (relative à la date de référence). */
export function sqlTimestamp(iso: string): string {
  const seconds = Math.round((Date.parse(iso) - SEED_SQL_REFERENCE_DATE.getTime()) / 1000);
  if (seconds === 0) return 'now()';
  return `now() ${seconds < 0 ? '-' : '+'} interval '${Math.abs(seconds)} seconds'`;
}

/** Un jour « AAAA-MM-JJ » du seed → `current_date + N` (relatif, comme les dates-heures). */
function sqlDate(isoDay: string): string {
  const reference = Date.parse(`${SEED_SQL_REFERENCE_DATE.toISOString().slice(0, 10)}T00:00:00Z`);
  const days = Math.round((Date.parse(`${isoDay}T00:00:00Z`) - reference) / 86_400_000);
  if (days === 0) return 'current_date';
  return `current_date ${days < 0 ? '-' : '+'} ${Math.abs(days)}`;
}

const sqlId = (id: string) => sqlText(seedUuid(id));
const sqlNullableId = (id: string | undefined) => (id === undefined ? 'null' : sqlId(id));
const sqlNumber = (value: number | undefined) => (value === undefined ? 'null' : String(value));
const sqlUuidArray = (ids: readonly string[]) =>
  ids.length ? `array[${ids.map(sqlId).join(', ')}]::uuid[]` : `'{}'::uuid[]`;
const sqlTextArray = (values: readonly string[] | undefined) =>
  values === undefined
    ? 'null'
    : values.length
      ? `array[${values.map(sqlText).join(', ')}]`
      : `'{}'::text[]`;
const sqlJson = (value: unknown) => (value === undefined ? 'null' : sqlText(JSON.stringify(value)));

/** Un `insert` de plusieurs lignes (valeurs déjà écrites en SQL), colonnes dans l'ordre de la 1re. */
function insertRows(table: string, rows: Record<string, string>[]): string {
  if (!rows.length) return `-- ${table} : aucune ligne`;
  const columns = Object.keys(rows[0]!);
  const values = rows.map((row) => `  (${columns.map((c) => row[c]).join(', ')})`);
  return `insert into ${table} (${columns.join(', ')}) values\n${values.join(',\n')};`;
}

function categoryRow(c: Category) {
  return {
    id: sqlId(c.id),
    name: sqlText(c.name),
    slug: sqlText(c.slug),
    parent_id: sqlNullableId(c.parentId),
    icon: sqlNullableText(c.icon),
    position: String(c.order),
  };
}

function originRow(o: CulturalOrigin) {
  return {
    id: sqlId(o.id),
    name: sqlText(o.name),
    slug: sqlText(o.slug),
    region: sqlNullableText(o.region),
  };
}

function providerRow(p: ProviderProfile) {
  return {
    id: sqlId(p.id),
    user_id: sqlId(p.userId),
    display_name: sqlText(p.displayName),
    slug: sqlText(p.slug),
    bio: sqlText(p.bio),
    cover_url: sqlNullableText(p.coverUrl),
    legal_type: sqlText(p.legalType),
    siret: sqlNullableText(p.siret),
    is_pro_verified: String(p.isProVerified),
    category_ids: sqlUuidArray(p.categoryIds),
    cultural_origin_ids: sqlUuidArray(p.culturalOriginIds),
    languages: sqlTextArray(p.languages),
    event_types: sqlTextArray(p.eventTypes),
    city: sqlText(p.city),
    postal_code: sqlText(p.postalCode),
    lat: sqlNumber(p.location?.lat),
    lng: sqlNumber(p.location?.lng),
    travel_radius_km: String(p.travelRadiusKm),
    price_from: sqlNumber(p.priceFrom),
    max_bookings_per_day: String(p.maxBookingsPerDay),
    cancellation_policy: sqlText(p.cancellationPolicy),
    status: sqlText(p.status),
    rejection_reason: sqlNullableText(p.rejectionReason),
    onboarding_step: String(p.onboardingStep),
    rating_average: String(p.ratingAverage),
    rating_count: String(p.ratingCount),
    response_time_hours: sqlNumber(p.responseTimeHours),
    featured_until: p.featuredUntil ? sqlTimestamp(p.featuredUntil) : 'null',
    created_at: sqlTimestamp(p.createdAt),
    updated_at: sqlTimestamp(p.updatedAt),
  };
}

function offeringRow(o: Offering) {
  return {
    id: sqlId(o.id),
    provider_id: sqlId(o.providerId),
    category_id: sqlId(o.categoryId),
    title: sqlText(o.title),
    description: sqlText(o.description),
    pricing_type: sqlText(o.pricingType),
    price: sqlNumber(o.price),
    duration_minutes: sqlNumber(o.durationMinutes),
    min_guests: sqlNumber(o.minGuests),
    max_guests: sqlNumber(o.maxGuests),
    is_active: String(o.isActive),
    created_at: sqlTimestamp(o.createdAt),
    updated_at: sqlTimestamp(o.updatedAt),
  };
}

function mediaRow(m: Media) {
  return {
    id: sqlId(m.id),
    provider_id: sqlId(m.providerId),
    type: sqlText(m.type),
    url: sqlText(m.url),
    thumbnail_url: sqlNullableText(m.thumbnailUrl),
    caption: sqlNullableText(m.caption),
    position: String(m.order),
    created_at: sqlTimestamp(m.createdAt),
    updated_at: sqlTimestamp(m.updatedAt),
  };
}

function unavailabilityRow(u: Unavailability) {
  return {
    id: sqlId(u.id),
    provider_id: sqlId(u.providerId),
    date: sqlDate(u.date),
    reason: sqlText(u.reason),
    booking_id: sqlNullableId(u.bookingId),
    created_at: sqlTimestamp(u.createdAt),
    updated_at: sqlTimestamp(u.updatedAt),
  };
}

function reviewRow(r: Review) {
  return {
    id: sqlId(r.id),
    booking_id: sqlId(r.bookingId),
    author_id: sqlId(r.authorId),
    provider_id: sqlId(r.providerId),
    rating: String(r.rating),
    sub_ratings: sqlJson(r.subRatings),
    comment: sqlNullableText(r.comment),
    photos: sqlTextArray(r.photos),
    provider_reply: sqlNullableText(r.providerReply),
    provider_replied_at: r.providerRepliedAt ? sqlTimestamp(r.providerRepliedAt) : 'null',
    status: sqlText(r.status),
    created_at: sqlTimestamp(r.createdAt),
    updated_at: sqlTimestamp(r.updatedAt),
  };
}

function quoteRequestRow(r: QuoteRequest) {
  return {
    id: sqlId(r.id),
    client_id: sqlId(r.clientId),
    provider_id: sqlId(r.providerId),
    offering_id: sqlNullableId(r.offeringId),
    client_type: sqlText(r.clientType),
    event_type: sqlText(r.eventType),
    event_date: sqlDate(r.eventDate),
    event_city: sqlText(r.eventCity),
    event_postal_code: sqlText(r.eventPostalCode),
    guest_count: sqlNumber(r.guestCount),
    budget_min: sqlNumber(r.budgetMin),
    budget_max: sqlNumber(r.budgetMax),
    message: sqlText(r.message),
    status: sqlText(r.status),
    decline_reason: sqlNullableText(r.declineReason),
    expires_at: sqlTimestamp(r.expiresAt),
    created_at: sqlTimestamp(r.createdAt),
    updated_at: sqlTimestamp(r.updatedAt),
  };
}

function conversationRow(c: Conversation) {
  return {
    id: sqlId(c.id),
    quote_request_id: sqlId(c.quoteRequestId),
    client_id: sqlId(c.clientId),
    provider_user_id: sqlId(c.providerUserId),
    last_message_at: sqlTimestamp(c.lastMessageAt),
    unread_count_client: String(c.unreadCountClient),
    unread_count_provider: String(c.unreadCountProvider),
    created_at: sqlTimestamp(c.createdAt),
    updated_at: sqlTimestamp(c.updatedAt),
  };
}

function messageRow(m: Message) {
  return {
    id: sqlId(m.id),
    conversation_id: sqlId(m.conversationId),
    sender_id: sqlId(m.senderId),
    kind: sqlText(m.kind),
    body: sqlText(m.body),
    attachments: sqlJson(m.attachments),
    has_masked_content: String(m.hasMaskedContent),
    read_at: m.readAt ? sqlTimestamp(m.readAt) : 'null',
    created_at: sqlTimestamp(m.createdAt),
    updated_at: sqlTimestamp(m.updatedAt),
  };
}

function quoteRow(q: Quote) {
  return {
    id: sqlId(q.id),
    quote_request_id: sqlId(q.quoteRequestId),
    version: String(q.version),
    total_amount: String(q.totalAmount),
    deposit_rate: String(q.depositRate),
    valid_until: sqlDate(q.validUntil),
    conditions: sqlNullableText(q.conditions),
    status: sqlText(q.status),
    created_at: sqlTimestamp(q.createdAt),
    updated_at: sqlTimestamp(q.updatedAt),
  };
}

function quoteLineRows(q: Quote) {
  return q.lines.map((line, position) => ({
    id: sqlId(line.id),
    quote_id: sqlId(q.id),
    position: String(position),
    label: sqlText(line.label),
    quantity: String(line.quantity),
    unit_price: String(line.unitPrice),
  }));
}

function bookingRow(b: Booking) {
  return {
    id: sqlId(b.id),
    quote_id: sqlId(b.quoteId),
    quote_request_id: sqlId(b.quoteRequestId),
    client_id: sqlId(b.clientId),
    provider_id: sqlId(b.providerId),
    event_date: sqlDate(b.eventDate),
    event_address: sqlText(b.eventAddress),
    total_amount: String(b.totalAmount),
    deposit_amount: String(b.depositAmount),
    payment_mode: sqlText(b.paymentMode),
    commission_rate: String(b.commissionRate),
    cancellation_policy: sqlText(b.cancellationPolicy),
    status: sqlText(b.status),
    cancelled_by: sqlNullableText(b.cancelledBy),
    cancel_reason: sqlNullableText(b.cancelReason),
    cancelled_at: b.cancelledAt ? sqlTimestamp(b.cancelledAt) : 'null',
    created_at: sqlTimestamp(b.createdAt),
    updated_at: sqlTimestamp(b.updatedAt),
  };
}

function reportRow(r: Report) {
  return {
    id: sqlId(r.id),
    reporter_id: sqlId(r.reporterId),
    target_type: sqlText(r.targetType),
    target_id: sqlId(r.targetId),
    reason: sqlText(r.reason),
    details: sqlNullableText(r.details),
    status: sqlText(r.status),
    created_at: sqlTimestamp(r.createdAt),
    updated_at: sqlTimestamp(r.updatedAt),
  };
}

function moderationActionRow(a: ModerationAction) {
  return {
    id: sqlId(a.id),
    admin_id: sqlId(a.adminId),
    action: sqlText(a.action),
    target_type: sqlText(a.targetType),
    target_id: sqlId(a.targetId),
    note: sqlNullableText(a.note),
    created_at: sqlTimestamp(a.createdAt),
  };
}

function eventRow(e: PlannedEvent) {
  return {
    id: sqlId(e.id),
    client_id: sqlId(e.clientId),
    type: sqlText(e.type),
    name: sqlText(e.name),
    date: sqlDate(e.date),
    city: sqlText(e.city),
    postal_code: sqlText(e.postalCode),
    guest_count: String(e.guestCount),
    budget: sqlNullableText(e.budget),
    budget_amount: e.budgetAmount === null ? 'null' : String(e.budgetAmount),
    // Des catégories : leurs identifiants dans la base (UUID), en texte.
    desired_groups: sqlTextArray(e.desiredGroups.map(seedUuid)),
    description: sqlText(e.description),
    deleted_at: e.deletedAt ? sqlTimestamp(e.deletedAt) : 'null',
    created_at: sqlTimestamp(e.createdAt),
    updated_at: sqlTimestamp(e.updatedAt),
  };
}

function eventProviderRow(l: EventProvider) {
  return {
    id: sqlId(l.id),
    event_id: sqlId(l.eventId),
    provider_id: sqlId(l.providerId),
    quote_request_id: sqlNullableId(l.quoteRequestId),
    retained: String(l.retained),
    created_at: sqlTimestamp(l.createdAt),
    updated_at: sqlTimestamp(l.updatedAt),
  };
}

function eventGuestRow(g: EventGuest) {
  return {
    id: sqlId(g.id),
    event_id: sqlId(g.eventId),
    first_name: sqlText(g.firstName),
    last_name: sqlText(g.lastName),
    email: sqlNullableText(g.email),
    phone: sqlNullableText(g.phone),
    status: sqlText(g.status),
    group_name: sqlNullableText(g.group),
    companions: String(g.companions),
    children: String(g.children),
    notes: sqlNullableText(g.notes),
    created_at: sqlTimestamp(g.createdAt),
    updated_at: sqlTimestamp(g.updatedAt),
  };
}

function eventBudgetPostRow(p: MockData['eventBudgetPosts'][number], index: number) {
  return {
    id: sqlId(p.id),
    event_id: sqlId(p.eventId),
    group_id: p.groupId ? sqlId(p.groupId) : 'null',
    label: sqlNullableText(p.label),
    planned_amount: p.plannedAmount === null ? 'null' : String(p.plannedAmount),
    position: String(index),
  };
}

function eventTaskRow(t: MockData['eventTasks'][number], index: number) {
  return {
    id: sqlId(t.id),
    event_id: sqlId(t.eventId),
    label: sqlText(t.label),
    due_on: t.dueOn ? sqlDate(t.dueOn) : 'null',
    due_offset: sqlNullableText(t.offset),
    template_key: sqlNullableText(t.templateKey),
    assignee: sqlNullableText(t.assignee),
    done: t.done === undefined ? 'null' : String(t.done),
    position: String(index),
  };
}

function eventNeedRow(n: EventNeed) {
  return {
    id: sqlId(n.id),
    event_id: sqlId(n.eventId),
    category_id: sqlId(n.categoryId),
    title: sqlText(n.title),
    description: sqlText(n.description),
    budget_min: sqlNumber(n.budgetMin),
    budget_max: sqlNumber(n.budgetMax),
    show_budget: String(n.showBudget),
    closes_on: sqlDate(n.closesOn),
    lat: sqlNumber(n.location?.lat),
    lng: sqlNumber(n.location?.lng),
    status: sqlText(n.status),
    created_at: sqlTimestamp(n.createdAt),
    updated_at: sqlTimestamp(n.updatedAt),
  };
}

function eventProposalRow(p: EventProposal) {
  return {
    id: sqlId(p.id),
    need_id: sqlId(p.needId),
    provider_id: sqlId(p.providerId),
    message: sqlText(p.message),
    price_from: sqlNumber(p.priceFrom),
    status: sqlText(p.status),
    sent_at: sqlTimestamp(p.sentAt),
    created_at: sqlTimestamp(p.createdAt),
    updated_at: sqlTimestamp(p.updatedAt),
  };
}

function userSql(user: User): string {
  const id = sqlText(seedUuid(user.id));
  const email = sqlText(user.email.toLowerCase());
  const created = sqlTimestamp(user.createdAt);
  const updated = sqlTimestamp(user.updatedAt);
  const userMeta = sqlText(JSON.stringify({ first_name: user.firstName }));
  return `-- ${user.id}
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', ${id}, 'authenticated', 'authenticated', ${email},
  extensions.crypt(${sqlText(DEMO_PASSWORD)}, extensions.gen_salt('bf')), ${created},
  '{"provider": "email", "providers": ["email"]}', ${userMeta}, ${created}, ${updated},
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  ${id}, ${id}, 'email',
  jsonb_build_object('sub', ${id}, 'email', ${email}, 'email_verified', true), ${created}, ${updated}
);
update public.profiles set
  last_name = ${sqlText(user.lastName)},
  phone = ${sqlNullableText(user.phone)},
  city = ${sqlNullableText(user.city)},
  avatar_url = ${sqlNullableText(user.avatarUrl)},
  account_type = ${sqlText(user.accountType)},
  is_admin = ${String(user.isAdmin)},
  status = ${sqlText(user.status)},
  notification_prefs = ${sqlText(JSON.stringify(user.notificationPrefs))},
  tutorial_pending = false,
  getting_started_pending = false,
  created_at = ${created},
  updated_at = ${updated}
where id = ${id};`;
}

/** Le contenu complet de supabase/seed.sql. */
export function buildSeedSql(): string {
  const data = buildSeed(SEED_SQL_REFERENCE_DATE);
  const sections = [
    `-- Données de démo du Supabase local et de staging. FICHIER GÉNÉRÉ : ne pas modifier à la main.
-- Source : packages/common/src/mocks/seed (le même jeu que les mocks). Régénérer : pnpm db:seed-sql
-- Jamais appliqué en production. Mot de passe de tous les comptes : celui des mocks (DEMO_PASSWORD).

-- Pendant le seed, updated_at garde la valeur du jeu de démo.
alter table public.profiles disable trigger profiles_set_updated_at;`,
    '-- ------------------------------------------------------------ Comptes',
    ...data.users.map(userSql),
    '-- ------------------------------------------------------------ Comptes de démo',
    ...seedDemoAccounts.map((account, position) => {
      const user = data.users.find((u) => u.id === account.userId)!;
      return `insert into public.demo_accounts (user_id, email, label, description, account_type, is_admin, position)
values (${sqlText(seedUuid(account.userId))}, ${sqlText(user.email.toLowerCase())}, ${sqlText(account.label)}, ${sqlText(account.description)}, ${sqlText(account.accountType)}, ${String(account.isAdmin)}, ${position});`;
    }),
    '-- ------------------------------------------------------------ Catalogue (S3)',
    // Les groupes avant leurs sous-catégories (clé étrangère parent_id).
    insertRows('public.categories', [
      ...data.categories.filter((c) => !c.parentId).map(categoryRow),
      ...data.categories.filter((c) => c.parentId).map(categoryRow),
    ]),
    insertRows('public.cultural_origins', data.culturalOrigins.map(originRow)),
    insertRows('public.provider_profiles', data.providers.map(providerRow)),
    insertRows('public.offerings', data.offerings.map(offeringRow)),
    insertRows('public.media', data.media.map(mediaRow)),
    '-- ------------------------------------------------------------ Demandes et messagerie (S5)',
    insertRows('public.quote_requests', data.quoteRequests.map(quoteRequestRow)),
    insertRows('public.conversations', data.conversations.map(conversationRow)),
    insertRows('public.messages', data.messages.map(messageRow)),
    '-- ------------------------------------------------------------ Devis et réservations (S6)',
    insertRows('public.quotes', data.quotes.map(quoteRow)),
    insertRows('public.quote_lines', data.quotes.flatMap(quoteLineRows)),
    insertRows('public.bookings', data.bookings.map(bookingRow)),
    '-- ------------------------------------------------------------ Agenda et avis (S3)',
    insertRows('public.unavailabilities', data.unavailabilities.map(unavailabilityRow)),
    insertRows('public.reviews', data.reviews.map(reviewRow)),
    '-- ------------------------------------------------------------ Signalements (S7)',
    insertRows('public.reports', data.reports.map(reportRow)),
    '-- ------------------------------------------------------------ Journal de modération (S9)',
    insertRows('public.moderation_actions', data.moderationActions.map(moderationActionRow)),
    '-- ------------------------------------------------------------ Événements (S8)',
    // Le trigger refuse une date passée (création par un client) ; la démo a des événements déjà passés.
    'alter table public.events disable trigger events_check_date;',
    insertRows('public.events', data.events.map(eventRow)),
    'alter table public.events enable trigger events_check_date;',
    // Le trigger vérifie que l'événement est celui du compte connecté : pas de compte pendant le seed.
    'alter table public.event_providers disable trigger event_providers_check;',
    insertRows('public.event_providers', data.eventProviders.map(eventProviderRow)),
    'alter table public.event_providers enable trigger event_providers_check;',
    '-- ------------------------------------------------------------ Invités des événements',
    // Mêmes raisons : les triggers vérifient le compte connecté, absent pendant le seed.
    'alter table public.event_guests disable trigger event_guests_check;',
    'alter table public.event_guests disable trigger event_guests_client_only;',
    insertRows('public.event_guests', data.eventGuests.map(eventGuestRow)),
    'alter table public.event_guests enable trigger event_guests_check;',
    'alter table public.event_guests enable trigger event_guests_client_only;',
    '-- ------------------------------------------------------------ Budget par poste',
    insertRows('public.event_budget_posts', data.eventBudgetPosts.map(eventBudgetPostRow)),
    '-- ------------------------------------------------------------ Checklist',
    insertRows(
      'public.event_checklists',
      data.eventChecklists.map((c) => ({
        event_id: sqlId(c.eventId),
        created_at: sqlTimestamp(c.createdAt),
      })),
    ),
    insertRows('public.event_tasks', data.eventTasks.map(eventTaskRow)),
    '-- ------------------------------------------------------------ Besoins publiés et propositions',
    // Mêmes raisons que les invités.
    'alter table public.event_needs disable trigger event_needs_check;',
    'alter table public.event_needs disable trigger event_needs_client_only;',
    insertRows('public.event_needs', data.eventNeeds.map(eventNeedRow)),
    'alter table public.event_needs enable trigger event_needs_check;',
    'alter table public.event_needs enable trigger event_needs_client_only;',
    insertRows('public.event_proposals', data.eventProposals.map(eventProposalRow)),
    'alter table public.profiles enable trigger profiles_set_updated_at;',
  ];
  return `${sections.join('\n\n')}\n`;
}

/**
 * Le contenu de supabase/reference.sql : les données de référence (catégories, origines culturelles),
 * SANS aucun compte ni contenu de démo. C'est le seul remplissage de la base de production.
 * Rejouable : une ligne déjà présente (même id) est laissée telle quelle.
 */
export function buildReferenceSql(): string {
  const data = buildSeed(SEED_SQL_REFERENCE_DATE);
  const upsert = (sql: string) => sql.replace(/;$/, '\non conflict (id) do nothing;');
  const sections = [
    `-- Données de référence de la base de PRODUCTION. FICHIER GÉNÉRÉ : ne pas modifier à la main.
-- Source : packages/common/src/mocks/seed (catégories et origines seulement). Régénérer : pnpm db:seed-sql
-- Aucun compte, aucun prestataire, aucun compte de démo. Appliqué par le workflow « Base production ».`,
    // Les groupes avant leurs sous-catégories (clé étrangère parent_id).
    upsert(
      insertRows('public.categories', [
        ...data.categories.filter((c) => !c.parentId).map(categoryRow),
        ...data.categories.filter((c) => c.parentId).map(categoryRow),
      ]),
    ),
    upsert(insertRows('public.cultural_origins', data.culturalOrigins.map(originRow))),
  ];
  return `${sections.join('\n\n')}\n`;
}
