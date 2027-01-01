import { valeursFr } from '../i18n/valeurs';
import type { GuestSort, GuestStatusFilter } from '../rules/eventGuestList';
import type { ProposalSort } from '../rules/eventNeedList';
import type { MyProposalState, OpportunitySort } from '../rules/opportunityList';
import type {
  ClientType,
  EventBudget,
  EventPaymentMethod,
  EventGuestStatus,
  EventProviderStatus,
  EventPeriod,
  EventType,
  PlannedEventType,
  GuestRange,
  LegalType,
  PricingType,
  ProviderSort,
  ProviderStatus,
  ModerationActionType,
  ReportReason,
  ReportStatus,
  AccountType,
  UserStatus,
} from '../types';
import type { ProviderBookingTab } from '../rules/providerBookings';
import type { DayAvailability, RequestStepId } from '../rules/providerRequestDetail';
import type { ProviderRequestTab, RequestDateFilter, RequestSort } from '../rules/providerRequests';
import type { EventFilter } from './eventList';
import type { ClientTabLabelKey, ProTabLabelKey } from './tabBar';

/*
 * Les libellés français des valeurs codées en anglais, pour le site.
 * Les textes eux-mêmes sont écrits une seule fois dans `i18n/valeurs.ts`, que l'app lit aussi
 * (via i18next, en français ou en anglais) : site et app affichent exactement la même chose.
 * Les listes qui n'existent que sur le site (administration…) restent ici.
 */

/** Les onglets du bas côté client (site sur téléphone), mêmes mots que l'app (`fr.tabs`). */
export const CLIENT_TAB_LABELS: Record<ClientTabLabelKey, string> = valeursFr.clientTabs;

/** Les onglets du bas côté prestataire (site sur téléphone), mêmes mots que l'app en mode pro (`fr.tabs`). */
export const PRO_TAB_LABELS: Record<ProTabLabelKey, string> = valeursFr.proTabs;

/** L'ordre des résultats de recherche. */
export const PROVIDER_SORT_LABELS: Record<ProviderSort, string> = valeursFr.providerSorts;

/** Les badges d'une demande de devis (voir `requestStatusDisplay` du site). */
export const REQUEST_STATUS_LABELS = valeursFr.requestStatuses;

/** Le choix du type de compte à l'inscription : titre et précision. */
export const ACCOUNT_TYPE_CHOICES = valeursFr.accountTypeChoices;

export const EVENT_TYPE_LABELS: Record<EventType, string> = valeursFr.eventTypes;

/** Qui organise l'événement (demande de devis). */
export const CLIENT_TYPE_LABELS: Record<ClientType, string> = valeursFr.clientTypes;

export const LEGAL_TYPE_LABELS: Record<LegalType, string> = valeursFr.legalTypes;

/** Codes de langue → nom affiché. Les langues inconnues sont affichées telles quelles. */
export const LANGUAGE_LABELS: Record<string, string> = valeursFr.languages;

export function languageLabel(code: string): string {
  return LANGUAGE_LABELS[code] ?? code.charAt(0).toUpperCase() + code.slice(1);
}

/** Les motifs de signalement proposés à l'utilisateur. */
export const REPORT_REASON_LABELS: Record<ReportReason, string> = valeursFr.reportReasons;

/** Le statut d'un profil prestataire, vu par son propriétaire (S7). */
export const PROVIDER_STATUS_LABELS: Record<ProviderStatus, string> = {
  draft: 'Brouillon',
  pending_review: 'En cours de validation',
  changes_requested: 'Corrections demandées',
  published: 'Publié',
  rejected: 'Refusé',
  paused: 'En pause',
  suspended: 'Suspendu',
};

/** Comment le prix d'une formule est affiché. */
export const PRICING_TYPE_LABELS: Record<PricingType, string> = valeursFr.pricingTypes;

// ---------------------------------------------------------------- Administration (lot 8)

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  client: 'Client',
  provider: 'Prestataire',
};

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: 'Actif',
  suspended: 'Suspendu',
  banned: 'Banni',
  deleted: 'Supprimé',
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  open: 'À traiter',
  resolved: 'Traité',
  dismissed: 'Classé sans suite',
};

/** Le journal de modération, lisible par un humain. */
export const MODERATION_ACTION_LABELS: Record<ModerationActionType, string> = {
  validate_profile: 'Profil validé',
  request_changes: 'Corrections demandées',
  reject_profile: 'Profil refusé',
  hide_content: 'Contenu masqué',
  dismiss_report: 'Signalement classé sans suite',
  suspend_user: 'Compte suspendu',
  ban_user: 'Compte banni',
  reactivate_user: 'Compte réactivé',
  unpublish_profile: 'Profil dépublié',
  republish_profile: 'Profil remis en ligne',
  verify_pro: 'Badge « Pro vérifié » donné',
  unverify_pro: 'Badge « Pro vérifié » retiré',
  warn_user: 'Avertissement envoyé',
};

// ------------------------------------------------ Événements (planificateur)

export const PLANNED_EVENT_TYPE_LABELS: Record<PlannedEventType, string> =
  valeursFr.plannedEventTypes;

/** Le sous-titre de chaque type (étape 1 du parcours « Créer un événement »). */
export const EVENT_TYPE_HINTS: Record<PlannedEventType, string> = valeursFr.plannedEventTypeHints;

/** Des exemples sous chaque famille de prestations (étape 5), par slug de groupe du catalogue. */
export const GROUP_EXAMPLES: Record<string, string> = valeursFr.eventGroupExamples;

/** Les précisions proposées sous le message d'une demande de devis, dans l'ordre. */
export const QUOTE_DETAIL_IDEAS: string[] = Object.values(valeursFr.quoteDetailIdeas);

export const EVENT_BUDGET_LABELS: Record<EventBudget, string> = valeursFr.eventBudgets;

/** La période d'un événement (`eventPeriod`) : pastilles de « Mes événements ». */
export const EVENT_PERIOD_LABELS: Record<EventPeriod, string> = valeursFr.eventPeriods;

/** Le nombre d'invités vu par un prestataire : « 100 à 200 invités ». */
export const GUEST_RANGE_LABELS: Record<GuestRange, string> = valeursFr.guestRanges;

/** Les puces de « Mes événements ». */
export const EVENT_FILTER_LABELS: Record<EventFilter, string> = valeursFr.eventFilters;

/** « Retenu » n'est pas « Réservé » : la réservation vient de l'acceptation d'un devis. */
export const EVENT_PROVIDER_STATUS_LABELS: Record<EventProviderStatus, string> =
  valeursFr.eventProviderStatuses;

/** La réponse d'un invité : « En attente », « Confirmé », « Décliné ». */
export const EVENT_GUEST_STATUS_LABELS: Record<EventGuestStatus, string> =
  valeursFr.eventGuestStatuses;

/** Les filtres par réponse (« Tous », « Confirmés »…) et les tris de la liste des invités. */
export const EVENT_GUEST_FILTER_LABELS: Record<GuestStatusFilter, string> =
  valeursFr.eventGuestFilters;
export const EVENT_GUEST_SORT_LABELS: Record<GuestSort, string> = valeursFr.eventGuestSorts;

/** Les tris des propositions reçues pour un besoin publié. */
export const PROPOSAL_SORT_LABELS: Record<ProposalSort, string> = valeursFr.proposalSorts;

/** Le métier d'une sous-catégorie, pour celles qui nomment des personnes (« traiteur », « traiteurs »). */
export const TRADE_NAMES: Record<string, { one: string; many: string; quote: string } | undefined> =
  valeursFr.trades;

/** Comment un paiement noté dans le budget d'un événement a été fait. */
export const PAYMENT_METHOD_LABELS: Record<EventPaymentMethod, string> =
  valeursFr.eventPaymentMethods;

/** « Opportunités » du prestataire : les tris, et l'état de sa proposition. */
export const OPPORTUNITY_SORT_LABELS: Record<OpportunitySort, string> = valeursFr.opportunitySorts;
export const MY_PROPOSAL_STATE_LABELS: Record<MyProposalState, string> = valeursFr.myProposalStates;

/** « Demandes reçues » du prestataire : les onglets, leur message quand ils sont vides, la date et le tri. */
export const PROVIDER_REQUEST_TAB_LABELS: Record<ProviderRequestTab, string> =
  valeursFr.providerRequestTabs;
export const PROVIDER_REQUEST_EMPTY_LABELS: Record<ProviderRequestTab, string> =
  valeursFr.providerRequestEmpty;
export const REQUEST_DATE_FILTER_LABELS: Record<RequestDateFilter, string> =
  valeursFr.requestDateFilters;
export const REQUEST_SORT_LABELS: Record<RequestSort, string> = valeursFr.requestSorts;

/** « Réservations » du prestataire : les onglets, et leur message quand ils sont vides. */
export const PROVIDER_BOOKING_TAB_LABELS: Record<ProviderBookingTab, string> =
  valeursFr.providerBookingTabs;
export const PROVIDER_BOOKING_EMPTY_LABELS: Record<ProviderBookingTab, string> =
  valeursFr.providerBookingEmpty;

/** Le détail d'une demande reçue : « Ce jour-là » et les étapes du suivi. */
export const DAY_AVAILABILITY_LABELS: Record<
  Exclude<DayAvailability['kind'], 'partly'>,
  string
> = valeursFr.dayAvailability;
export const REQUEST_STEP_LABELS: Record<RequestStepId, string> = valeursFr.requestSteps;
