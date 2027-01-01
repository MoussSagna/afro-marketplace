import type {
  AccountType,
  ClientType,
  EventBudget,
  EventGuestStatus,
  EventPaymentMethod,
  EventPeriod,
  EventProviderStatus,
  EventType,
  GuestRange,
  LegalType,
  PlannedEventType,
  PricingType,
  ProviderSort,
  ReportReason,
} from '../types';
import type { GuestSort, GuestStatusFilter } from '../rules/eventGuestList';
import type { ProposalSort } from '../rules/eventNeedList';
import type { MyProposalState, OpportunitySort } from '../rules/opportunityList';
import type { ProviderBookingTab } from '../rules/providerBookings';
import type { DayAvailability, RequestStepId } from '../rules/providerRequestDetail';
import type { ProviderRequestTab, RequestDateFilter, RequestSort } from '../rules/providerRequests';
import type { EventFilter } from '../utils/eventList';
import type { ClientTabLabelKey, ProTabLabelKey } from '../utils/tabBar';

/*
 * Les noms affichés des valeurs codées en anglais (« wedding » → « Mariage »), écrits une seule fois
 * pour le site et pour l'app.
 *
 * - Le site les lit via `utils/labels.ts` (EVENT_TYPE_LABELS…), en français.
 * - L'app les lit via i18next : fr.ts et en.ts les rangent sous leurs clés habituelles
 *   (`eventTypes`, `events.types`…), donc `t('eventTypes.wedding')` ne change pas.
 *
 * Ce fichier est volontairement petit : le site l'importe sans embarquer toutes les traductions de l'app.
 * Le type `Valeurs` oblige chaque langue à nommer toutes les valeurs (TypeScript refuse un oubli).
 */

/** Les codes des langues parlées qu'on sait nommer (un prestataire peut en saisir d'autres). */
type SpokenLanguage =
  | 'fr'
  | 'en'
  | 'wolof'
  | 'bambara'
  | 'lingala'
  | 'peul'
  | 'soussou'
  | 'yoruba'
  | 'fon'
  | 'ewe'
  | 'créole'
  | 'shikomori';

/** Les badges d'une demande de devis (voir `requestStatusDisplay` du site). */
type RequestStatusText =
  | 'expiringSoon'
  | 'waiting'
  | 'toHandle'
  | 'quoteReceived'
  | 'quoteSent'
  | 'accepted'
  | 'declined'
  | 'expired'
  | 'cancelled';

/** Les 8 familles du catalogue (slugs des catégories sans parent). */
type EventGroupSlug =
  | 'organisation-lieux'
  | 'traiteur-boissons'
  | 'musique-animation'
  | 'deco-location'
  | 'photo-video'
  | 'mode-tenues'
  | 'beaute-soins'
  | 'services-evenementiels';

/** Les sous-catégories qui nomment des personnes (« Traiteurs »). Les autres (« Danse ») n'ont pas de nom de métier. */
type TradeSlug =
  | 'wedding-planners'
  | 'coordinateurs-jour-j'
  | 'officiants'
  | 'traiteurs'
  | 'mixologues-barmans'
  | 'food-trucks'
  | 'tailleurs-couturieres'
  | 'stylistes'
  | 'decorateurs'
  | 'fleuristes'
  | 'dj'
  | 'photographes'
  | 'videastes'
  | 'photobooths';

interface Valeurs {
  /** Le métier au singulier, au pluriel et après « devis » (comparateur) : « devis de traiteur », « caterer quotes ». */
  trades: Record<TradeSlug, { one: string; many: string; quote: string }>;
  /** Le choix du type de compte à l'inscription (V2-1a) : le titre et une précision. */
  accountTypeChoices: Record<AccountType, { label: string; hint: string }>;
  /** Les onglets du bas côté client (site sur téléphone et app). */
  clientTabs: Record<ClientTabLabelKey, string>;
  /** Les onglets du bas côté prestataire (site sur téléphone et app, mode pro). */
  proTabs: Record<ProTabLabelKey, string>;
  /** L'ordre des résultats de recherche. */
  providerSorts: Record<ProviderSort, string>;
  /** Où en est une demande de devis, vue par le client ou le prestataire. */
  requestStatuses: Record<RequestStatusText, string>;
  /** Le type d'événement d'une demande de devis. */
  eventTypes: Record<EventType, string>;
  /** Qui organise l'événement (demande de devis). */
  clientTypes: Record<ClientType, string>;
  /** Le statut juridique d'un prestataire. */
  legalTypes: Record<LegalType, string>;
  /** Les langues parlées par un prestataire, par leur code. Les codes inconnus s'affichent tels quels. */
  languages: Record<SpokenLanguage, string>;
  /** Les motifs de signalement. */
  reportReasons: Record<ReportReason, string>;
  /** Comment le prix d'une formule est affiché. */
  pricingTypes: Record<PricingType, string>;
  /** Le type d'un événement du planificateur (« Mes événements »). */
  plannedEventTypes: Record<PlannedEventType, string>;
  /** Le nom proposé quand on choisit un type (« Mon mariage »), modifiable. */
  plannedEventNames: Record<PlannedEventType, string>;
  /** Le sous-titre de chaque type, dans le parcours de création. */
  plannedEventTypeHints: Record<PlannedEventType, string>;
  /** Des exemples sous chaque famille de prestations (étape 5 du parcours), par slug de groupe. */
  eventGroupExamples: Record<EventGroupSlug, string>;
  quoteDetailIdeas: Record<'schedule' | 'venue' | 'mood' | 'constraints', string>;
  eventBudgets: Record<EventBudget, string>;
  eventPeriods: Record<EventPeriod, string>;
  /** Le nombre d'invités vu par un prestataire (« Publier un besoin »). */
  guestRanges: Record<GuestRange, string>;
  eventFilters: Record<EventFilter, string>;
  /** « Retenu » n'est pas « Réservé » : la réservation vient de l'acceptation d'un devis. */
  eventProviderStatuses: Record<EventProviderStatus, string>;
  /** La réponse d'un invité (onglet « Invités »). */
  eventGuestStatuses: Record<EventGuestStatus, string>;
  /** Les filtres et les tris de la liste des invités. */
  eventGuestFilters: Record<GuestStatusFilter, string>;
  eventGuestSorts: Record<GuestSort, string>;
  /** Les tris des propositions reçues pour un besoin publié. */
  proposalSorts: Record<ProposalSort, string>;
  /** « Opportunités » du prestataire : les tris, et l'état de sa proposition. */
  /** Comment un paiement noté dans le budget a été fait. */
  eventPaymentMethods: Record<EventPaymentMethod, string>;
  opportunitySorts: Record<OpportunitySort, string>;
  myProposalStates: Record<MyProposalState, string>;
  /** « Demandes reçues » du prestataire : les onglets, leur message quand ils sont vides, la date et le tri. */
  providerRequestTabs: Record<ProviderRequestTab, string>;
  providerRequestEmpty: Record<ProviderRequestTab, string>;
  requestDateFilters: Record<RequestDateFilter, string>;
  requestSorts: Record<RequestSort, string>;
  /** « Réservations » du prestataire : les onglets, et leur message quand ils sont vides. */
  providerBookingTabs: Record<ProviderBookingTab, string>;
  providerBookingEmpty: Record<ProviderBookingTab, string>;
  /** Le détail d'une demande reçue : « Ce jour-là » (sans « Déjà 2 réservations », accordé à part) et le suivi. */
  dayAvailability: Record<Exclude<DayAvailability['kind'], 'partly'>, string>;
  requestSteps: Record<RequestStepId, string>;
}

export const valeursFr = {
  trades: {
    'wedding-planners': {
      one: 'wedding planner',
      many: 'wedding planners',
      quote: 'de wedding planner',
    },
    'coordinateurs-jour-j': {
      one: 'coordinateur',
      many: 'coordinateurs',
      quote: 'de coordinateur',
    },
    officiants: { one: 'officiant', many: 'officiants', quote: 'd’officiant' },
    traiteurs: { one: 'traiteur', many: 'traiteurs', quote: 'de traiteur' },
    'mixologues-barmans': { one: 'barman', many: 'barmans', quote: 'de barman' },
    'food-trucks': { one: 'food truck', many: 'food trucks', quote: 'de food truck' },
    'tailleurs-couturieres': { one: 'tailleur', many: 'tailleurs', quote: 'de tailleur' },
    stylistes: { one: 'styliste', many: 'stylistes', quote: 'de styliste' },
    decorateurs: { one: 'décorateur', many: 'décorateurs', quote: 'de décorateur' },
    fleuristes: { one: 'fleuriste', many: 'fleuristes', quote: 'de fleuriste' },
    dj: { one: 'DJ', many: 'DJ', quote: 'de DJ' },
    photographes: { one: 'photographe', many: 'photographes', quote: 'de photographe' },
    videastes: { one: 'vidéaste', many: 'vidéastes', quote: 'de vidéaste' },
    photobooths: { one: 'photobooth', many: 'photobooths', quote: 'de photobooth' },
  },
  accountTypeChoices: {
    client: { label: 'Je cherche des prestataires', hint: 'J’organise un événement' },
    provider: { label: 'Je suis prestataire', hint: 'Je propose mes services' },
  },
  clientTabs: {
    search: 'Recherche',
    favorites: 'Favoris',
    events: 'Événements',
    messages: 'Messages',
    profile: 'Profil',
    signIn: 'Connexion',
  },
  proTabs: {
    dashboard: 'Tableau',
    requests: 'Demandes',
    messages: 'Messages',
    agenda: 'Agenda',
    profile: 'Profil',
  },
  providerSorts: {
    relevance: 'Pertinence',
    rating: 'Mieux notés',
    price_asc: 'Prix croissant',
    price_desc: 'Prix décroissant',
  },
  requestStatuses: {
    expiringSoon: 'Expire bientôt',
    waiting: 'En attente de réponse',
    toHandle: 'À traiter',
    quoteReceived: 'Devis reçu',
    quoteSent: 'Devis envoyé',
    accepted: 'Réservée',
    declined: 'Déclinée',
    expired: 'Expirée',
    cancelled: 'Annulée',
  },
  eventTypes: {
    wedding: 'Mariage',
    birthday: 'Anniversaire',
    baptism: 'Baptême',
    corporate: 'Événement d’entreprise',
    funeral: 'Funérailles',
    other: 'Autre',
  },
  clientTypes: {
    individual: 'À titre personnel',
    business: 'Pour une entreprise ou une association',
  },
  legalTypes: {
    individual: 'Indépendant',
    company: 'Entreprise',
    association: 'Association',
  },
  languages: {
    fr: 'Français',
    en: 'Anglais',
    wolof: 'Wolof',
    bambara: 'Bambara',
    lingala: 'Lingala',
    peul: 'Peul',
    soussou: 'Soussou',
    yoruba: 'Yoruba',
    fon: 'Fon',
    ewe: 'Éwé',
    créole: 'Créole',
    shikomori: 'Shikomori',
  },
  reportReasons: {
    fraud: 'Arnaque ou tentative de fraude',
    inappropriate: 'Contenu inapproprié ou insultant',
    spam: 'Spam ou publicité',
    fake_review: 'Faux avis',
    other: 'Autre raison',
  },
  pricingTypes: {
    from: 'À partir de',
    fixed: 'Prix fixe',
    per_person: 'Par personne',
    on_quote: 'Sur devis',
  },
  plannedEventTypes: {
    wedding: 'Mariage',
    party: 'Soirée',
    baptism: 'Baptême',
    birthday: 'Anniversaire',
    conference: 'Conférence',
    other: 'Autre',
  },
  plannedEventNames: {
    wedding: 'Mon mariage',
    party: 'Ma soirée',
    baptism: 'Mon baptême',
    birthday: 'Mon anniversaire',
    conference: 'Ma conférence',
    other: 'Mon événement',
  },
  plannedEventTypeHints: {
    wedding: 'Civil, religieux, coutumier',
    party: 'Fête, gala, dot',
    baptism: 'Ou présentation',
    birthday: 'Enfant ou adulte',
    conference: 'Ou événement pro',
    other: 'Deuil, retraite…',
  },
  eventGroupExamples: {
    'organisation-lieux': 'Salle, wedding planner',
    'traiteur-boissons': 'Buffet, gâteau, bar',
    'musique-animation': 'DJ, groupe, danseurs',
    'deco-location': 'Décoration, mobilier, vaisselle',
    'photo-video': 'Photographe, vidéaste, drone',
    'mode-tenues': 'Tenues, couture, wax',
    'beaute-soins': 'Maquillage, coiffure, henné',
    'services-evenementiels': 'Animateur, sécurité, hôtesses',
  },
  quoteDetailIdeas: {
    schedule: 'Horaires',
    venue: 'Nom de la salle',
    mood: 'Ambiance souhaitée',
    constraints: 'Contraintes particulières',
  },
  eventBudgets: {
    under_1000: 'Moins de 1 000 €',
    '1000_3000': '1 000 – 3 000 €',
    '3000_5000': '3 000 – 5 000 €',
    '5000_10000': '5 000 – 10 000 €',
    '10000_20000': '10 000 – 20 000 €',
    over_20000: 'Plus de 20 000 €',
    undecided: 'À définir',
  },
  eventPeriods: { upcoming: 'À venir', ongoing: 'En cours', past: 'Passé' },
  guestRanges: {
    up_to_50: 'jusqu’à 50 invités',
    '50_100': '50 à 100 invités',
    '100_200': '100 à 200 invités',
    '200_400': '200 à 400 invités',
    over_400: 'plus de 400 invités',
  },
  eventFilters: { tous: 'Tous', 'a-venir': 'À venir', 'en-cours': 'En cours', passes: 'Passés' },
  eventProviderStatuses: {
    added: 'Ajouté',
    requested: 'Devis demandé',
    received: 'Devis reçu',
    retained: 'Retenu',
    booked: 'Réservé',
    closed: 'Sans suite',
  },
  eventGuestStatuses: {
    pending: 'En attente',
    confirmed: 'Confirmé',
    declined: 'Décliné',
  },
  eventGuestFilters: {
    all: 'Tous',
    pending: 'En attente',
    confirmed: 'Confirmés',
    declined: 'Déclinés',
  },
  eventGuestSorts: {
    name: 'Nom (A → Z)',
    recent: 'Ajoutés récemment',
    status: 'Réponse',
  },
  proposalSorts: { recent: 'Les plus récentes', price: 'Prix croissant', rating: 'Mieux notés' },
  eventPaymentMethods: { transfer: 'Virement', card: 'Carte', cash: 'Espèces', other: 'Autre' },
  opportunitySorts: {
    recent: 'Les plus récents',
    date: 'Date de l’événement',
    distance: 'Les plus proches',
  },
  myProposalStates: {
    declined: 'Pas retenue',
    quoteAsked: 'Devis demandé',
    needFilled: 'Besoin pourvu',
    needClosed: 'Besoin fermé',
    sent: 'Envoyée',
  },
  providerRequestTabs: {
    toHandle: 'À traiter',
    quoted: 'Devis envoyés',
    accepted: 'Acceptées',
    done: 'Terminées',
    closed: 'Refusées ou expirées',
  },
  providerRequestEmpty: {
    toHandle: 'Aucune demande à traiter.',
    quoted: 'Aucun devis en attente.',
    accepted: 'Pas encore de devis accepté.',
    done: 'Aucune prestation terminée.',
    closed: 'Aucune demande refusée ou expirée.',
  },
  requestDateFilters: {
    all: 'Toutes les dates',
    next30: 'Dans les 30 jours',
    next90: 'Dans les 3 mois',
    later: 'Dans plus de 3 mois',
  },
  requestSorts: {
    deadline: 'Délai le plus court',
    recent: 'Plus récentes',
    eventDate: 'Événement le plus proche',
  },
  providerBookingTabs: { upcoming: 'À venir', past: 'Passées', cancelled: 'Annulées' },
  providerBookingEmpty: {
    upcoming: 'Aucune réservation à venir.',
    past: 'Aucune réservation passée.',
    cancelled: 'Aucune réservation annulée.',
  },
  dayAvailability: {
    free: 'Tu es libre',
    full: 'Tu es complet',
    blocked: 'Jour bloqué dans ton agenda',
  },
  requestSteps: {
    received: 'Demande reçue',
    quoteToSend: 'Devis à envoyer',
    quoteSent: 'Devis envoyé',
    clientReply: 'Réponse du client',
    quoteAccepted: 'Devis accepté',
    quoteDeclined: 'Devis refusé par le client',
    declined: 'Demande refusée',
    expired: 'Demande expirée',
    cancelled: 'Demande annulée par le client',
    closed: 'Demande close',
    booked: 'Réservation confirmée',
    bookingCancelled: 'Réservation annulée',
  },
} as const satisfies Valeurs;

export const valeursEn: Valeurs = {
  trades: {
    'wedding-planners': {
      one: 'wedding planner',
      many: 'wedding planners',
      quote: 'wedding planner',
    },
    'coordinateurs-jour-j': { one: 'coordinator', many: 'coordinators', quote: 'coordinator' },
    officiants: { one: 'officiant', many: 'officiants', quote: 'officiant' },
    traiteurs: { one: 'caterer', many: 'caterers', quote: 'caterer' },
    'mixologues-barmans': { one: 'bartender', many: 'bartenders', quote: 'bartender' },
    'food-trucks': { one: 'food truck', many: 'food trucks', quote: 'food truck' },
    'tailleurs-couturieres': { one: 'tailor', many: 'tailors', quote: 'tailor' },
    stylistes: { one: 'stylist', many: 'stylists', quote: 'stylist' },
    decorateurs: { one: 'decorator', many: 'decorators', quote: 'decorator' },
    fleuristes: { one: 'florist', many: 'florists', quote: 'florist' },
    dj: { one: 'DJ', many: 'DJs', quote: 'DJ' },
    photographes: { one: 'photographer', many: 'photographers', quote: 'photographer' },
    videastes: { one: 'videographer', many: 'videographers', quote: 'videographer' },
    photobooths: { one: 'photo booth', many: 'photo booths', quote: 'photo booth' },
  },
  accountTypeChoices: {
    client: { label: 'I’m looking for providers', hint: 'I’m planning an event' },
    provider: { label: 'I’m a provider', hint: 'I offer my services' },
  },
  clientTabs: {
    search: 'Search',
    favorites: 'Favourites',
    events: 'Events',
    messages: 'Messages',
    profile: 'Profile',
    signIn: 'Log in',
  },
  proTabs: {
    dashboard: 'Dashboard',
    requests: 'Requests',
    messages: 'Messages',
    agenda: 'Calendar',
    profile: 'Profile',
  },
  providerSorts: {
    relevance: 'Relevance',
    rating: 'Top rated',
    price_asc: 'Lowest price',
    price_desc: 'Highest price',
  },
  requestStatuses: {
    expiringSoon: 'Expires soon',
    waiting: 'Awaiting reply',
    toHandle: 'To handle',
    quoteReceived: 'Quote received',
    quoteSent: 'Quote sent',
    accepted: 'Booked',
    declined: 'Declined',
    expired: 'Expired',
    cancelled: 'Cancelled',
  },
  eventTypes: {
    wedding: 'Wedding',
    birthday: 'Birthday',
    baptism: 'Christening',
    corporate: 'Corporate event',
    funeral: 'Funeral',
    other: 'Other',
  },
  clientTypes: {
    individual: 'Personally',
    business: 'For a company or a non-profit',
  },
  legalTypes: {
    individual: 'Self-employed',
    company: 'Company',
    association: 'Non-profit',
  },
  languages: {
    fr: 'French',
    en: 'English',
    wolof: 'Wolof',
    bambara: 'Bambara',
    lingala: 'Lingala',
    peul: 'Fula',
    soussou: 'Susu',
    yoruba: 'Yoruba',
    fon: 'Fon',
    ewe: 'Ewe',
    créole: 'Creole',
    shikomori: 'Shikomori',
  },
  reportReasons: {
    fraud: 'Scam or fraud attempt',
    inappropriate: 'Inappropriate or offensive content',
    spam: 'Spam or advertising',
    fake_review: 'Fake review',
    other: 'Other reason',
  },
  pricingTypes: {
    from: 'From',
    fixed: 'Fixed price',
    per_person: 'Per person',
    on_quote: 'On quote',
  },
  plannedEventTypes: {
    wedding: 'Wedding',
    party: 'Party',
    baptism: 'Christening',
    birthday: 'Birthday',
    conference: 'Conference',
    other: 'Other',
  },
  plannedEventNames: {
    wedding: 'My wedding',
    party: 'My party',
    baptism: 'My christening',
    birthday: 'My birthday',
    conference: 'My conference',
    other: 'My event',
  },
  plannedEventTypeHints: {
    wedding: 'Civil, religious, traditional',
    party: 'Party, gala, dowry',
    baptism: 'Or naming ceremony',
    birthday: 'Child or adult',
    conference: 'Or business event',
    other: 'Funeral, retirement…',
  },
  eventGroupExamples: {
    'organisation-lieux': 'Venue, wedding planner',
    'traiteur-boissons': 'Buffet, cake, bar',
    'musique-animation': 'DJ, band, dancers',
    'deco-location': 'Decor, furniture, tableware',
    'photo-video': 'Photographer, videographer, drone',
    'mode-tenues': 'Outfits, tailoring, wax prints',
    'beaute-soins': 'Make-up, hair, henna',
    'services-evenementiels': 'Host, security, hostesses',
  },
  quoteDetailIdeas: {
    schedule: 'Schedule',
    venue: 'Venue name',
    mood: 'Desired atmosphere',
    constraints: 'Special requirements',
  },
  eventBudgets: {
    under_1000: 'Under €1,000',
    '1000_3000': '€1,000 – €3,000',
    '3000_5000': '€3,000 – €5,000',
    '5000_10000': '€5,000 – €10,000',
    '10000_20000': '€10,000 – €20,000',
    over_20000: 'Over €20,000',
    undecided: 'To be decided',
  },
  eventPeriods: { upcoming: 'Upcoming', ongoing: 'Today', past: 'Past' },
  guestRanges: {
    up_to_50: 'up to 50 guests',
    '50_100': '50 to 100 guests',
    '100_200': '100 to 200 guests',
    '200_400': '200 to 400 guests',
    over_400: 'over 400 guests',
  },
  eventFilters: { tous: 'All', 'a-venir': 'Upcoming', 'en-cours': 'Today', passes: 'Past' },
  eventProviderStatuses: {
    added: 'Added',
    requested: 'Quote requested',
    received: 'Quote received',
    retained: 'Shortlisted',
    booked: 'Booked',
    closed: 'Closed',
  },
  eventGuestStatuses: {
    pending: 'Pending',
    confirmed: 'Confirmed',
    declined: 'Declined',
  },
  eventGuestFilters: {
    all: 'All',
    pending: 'Pending',
    confirmed: 'Confirmed',
    declined: 'Declined',
  },
  eventGuestSorts: {
    name: 'Name (A → Z)',
    recent: 'Recently added',
    status: 'Reply',
  },
  proposalSorts: { recent: 'Most recent', price: 'Lowest price', rating: 'Top rated' },
  eventPaymentMethods: { transfer: 'Bank transfer', card: 'Card', cash: 'Cash', other: 'Other' },
  opportunitySorts: { recent: 'Most recent', date: 'Event date', distance: 'Nearest' },
  myProposalStates: {
    declined: 'Not selected',
    quoteAsked: 'Quote requested',
    needFilled: 'Need filled',
    needClosed: 'Need closed',
    sent: 'Sent',
  },
  providerRequestTabs: {
    toHandle: 'To handle',
    quoted: 'Quotes sent',
    accepted: 'Accepted',
    done: 'Done',
    closed: 'Declined or expired',
  },
  providerRequestEmpty: {
    toHandle: 'No request to handle.',
    quoted: 'No quote waiting for an answer.',
    accepted: 'No accepted quote yet.',
    done: 'No completed service.',
    closed: 'No declined or expired request.',
  },
  requestDateFilters: {
    all: 'Any date',
    next30: 'Within 30 days',
    next90: 'Within 3 months',
    later: 'In more than 3 months',
  },
  requestSorts: {
    deadline: 'Shortest deadline',
    recent: 'Most recent',
    eventDate: 'Closest event',
  },
  providerBookingTabs: { upcoming: 'Upcoming', past: 'Past', cancelled: 'Cancelled' },
  providerBookingEmpty: {
    upcoming: 'No upcoming booking.',
    past: 'No past booking.',
    cancelled: 'No cancelled booking.',
  },
  dayAvailability: {
    free: 'You’re free',
    full: 'You’re fully booked',
    blocked: 'Day blocked in your calendar',
  },
  requestSteps: {
    received: 'Request received',
    quoteToSend: 'Quote to send',
    quoteSent: 'Quote sent',
    clientReply: 'Client’s reply',
    quoteAccepted: 'Quote accepted',
    quoteDeclined: 'Quote declined by the client',
    declined: 'Request declined',
    expired: 'Request expired',
    cancelled: 'Request cancelled by the client',
    closed: 'Request closed',
    booked: 'Booking confirmed',
    bookingCancelled: 'Booking cancelled',
  },
};
