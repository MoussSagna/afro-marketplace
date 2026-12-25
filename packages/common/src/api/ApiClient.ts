import type {
  AcceptQuoteInput,
  EventDetails,
  EventGuest,
  EventGuestImportResult,
  EventGuestInput,
  EventInput,
  EventChecklist,
  EventFinances,
  EventTaskInput,
  MoveEventTasksInput,
  SetEventTaskDoneInput,
  StartEventChecklistInput,
  AddEventExpenseInput,
  AddEventPaymentInput,
  SaveEventBudgetPostsInput,
  UpdateEventExpenseInput,
  EventNeedInput,
  EventNeedSummary,
  EventProposal,
  EventProposalInput,
  EventProvider,
  EventSummary,
  PlannedEvent,
  RequestEventQuoteInput,
  RequestEventQuotesInput,
  RequestEventQuotesResult,
  SetEventGuestsStatusInput,
  ImportEventGuestsInput,
  AdminActivityItem,
  AdminOverview,
  AdminProviderActionInput,
  AdminProviderDetails,
  AdminProviderList,
  AdminProviderQuery,
  AdminUserDetails,
  AdminUserList,
  AdminUserQuery,
  AdminReport,
  Booking,
  BookingSummary,
  CancelBookingInput,
  Category,
  ConversationAction,
  ConversationSummary,
  CreateQuoteInput,
  CreateQuoteRequestInput,
  CreateReportInput,
  CreateReviewInput,
  CulturalOrigin,
  DeclineQuoteRequestInput,
  DemoAccount,
  ChangePasswordInput,
  ForgotPasswordInput,
  Media,
  MediaInput,
  Message,
  MyProviderDetails,
  ModerateProviderInput,
  Offering,
  OfferingInput,
  Opportunity,
  ProviderCard,
  ProviderDashboard,
  ProviderDetails,
  ProviderProfile,
  ProviderSearchFilters,
  ProviderSearchResult,
  PriceHistogram,
  PushDeviceInput,
  Quote,
  QuoteRequest,
  QuoteRequestDetails,
  QuoteRequestSummary,
  ReceivedProposal,
  ReplyToReviewInput,
  ResendOtpInput,
  ResetPasswordInput,
  Report,
  ReportStatus,
  ResolveReportInput,
  Review,
  ReviewWithAuthor,
  SendMessageInput,
  Session,
  SetUserStatusInput,
  SignInInput,
  StartGoogleSignInInput,
  GoogleSignInStart,
  CompleteGoogleSignInInput,
  SignUpInput,
  SignUpResult,
  Unavailability,
  UpdateMeInput,
  UpdateProviderProfileInput,
  User,
  UserWarning,
  VerifyOtpInput,
} from '../types';

/** De quel côté l'utilisateur regarde ses demandes et réservations (compte à deux rôles). */
export type Side = 'client' | 'provider';

/**
 * La liste de toutes les opérations que les écrans peuvent demander au serveur.
 *
 * Les écrans ne connaissent QUE cette interface. Aujourd'hui, elle est servie
 * par une implémentation HTTP qui parle à MSW (données mockées) ; demain, par
 * le vrai back-end (Supabase probablement), sans toucher aux écrans.
 *
 * Toutes les signatures du MVP sont là. Les handlers MSW correspondants
 * arrivent lot après lot (le numéro est indiqué à côté de chaque groupe).
 * L'utilisateur connecté est connu grâce au jeton de session : il n'apparaît
 * donc pas dans les paramètres.
 */
export interface ApiClient {
  // --- Session et compte (lots 2 et 9)
  listDemoAccounts(): Promise<DemoAccount[]>;
  signInAsDemo(userId: string): Promise<Session>;
  getMe(): Promise<User>;
  updateMe(input: UpdateMeInput): Promise<User>;
  /** Le tutoriel de bienvenue a été vu ou passé : il ne s'ouvrira plus tout seul, sur aucun appareil. */
  markTutorialSeen(): Promise<void>;
  /** La carte « Premiers pas » est masquée ou finie : elle ne revient pas, sur aucun appareil. */
  dismissGettingStarted(): Promise<void>;
  /** Anonymise le compte (RGPD). */
  deleteMe(): Promise<void>;
  /** « Mon compte › Sécurité » : vérifie le mot de passe actuel puis le remplace. */
  changePassword(input: ChangePasswordInput): Promise<void>;

  // --- Connexion et inscription par email (lot M5, simulées jusqu'au back-end)
  /** Crée une inscription en attente et « envoie » un code à 6 chiffres. */
  signUp(input: SignUpInput): Promise<SignUpResult>;
  /**
   * Vérifie le code. Fin d'inscription : crée le compte et renvoie la session.
   * Mot de passe oublié : renvoie null, on passe au choix du nouveau mot de passe.
   */
  verifyOtp(input: VerifyOtpInput): Promise<Session | null>;
  resendOtp(input: ResendOtpInput): Promise<void>;
  signIn(input: SignInInput): Promise<Session>;
  /** Ferme la session côté serveur (Supabase oublie le jeton). Les apps vident aussi leur store. */
  signOut(): Promise<void>;
  /** Répond toujours pareil, que le compte existe ou non (on ne révèle pas qui est inscrit). */
  forgotPassword(input: ForgotPasswordInput): Promise<void>;
  /** Change le mot de passe (code vérifié) et ouvre la session. */
  resetPassword(input: ResetPasswordInput): Promise<Session>;

  // --- Connexion avec Google (S12)
  /**
   * L'adresse de la page Google à ouvrir. Une fois connectée, la personne revient sur
   * `redirectTo` avec un code dans l'adresse (`?code=…`), à passer à completeGoogleSignIn.
   */
  startGoogleSignIn(input: StartGoogleSignInInput): Promise<GoogleSignInStart>;
  /** Échange le code reçu au retour de Google contre une session (le compte est créé la 1re fois). */
  completeGoogleSignIn(input: CompleteGoogleSignInInput): Promise<Session>;

  // --- Catalogue et recherche (lots 0 et 3)
  listCategories(): Promise<Category[]>;
  listCulturalOrigins(): Promise<CulturalOrigin[]>;
  listFeaturedProviders(): Promise<ProviderCard[]>;
  searchProviders(filters: ProviderSearchFilters): Promise<ProviderSearchResult>;
  /**
   * L'histogramme des prix « à partir de » (20 tranches de 250 €) des prestataires qui
   * correspondent aux filtres, budget NON compris : il se dessine au-dessus du curseur de budget.
   */
  getPriceHistogram(filters: ProviderSearchFilters): Promise<PriceHistogram>;
  getProviderBySlug(slug: string): Promise<ProviderDetails>;
  /** Les jours indisponibles d'un prestataire entre deux dates (incluses). */
  listUnavailableDates(providerId: string, range: { from: string; to: string }): Promise<string[]>;
  listProviderReviews(providerId: string): Promise<ReviewWithAuthor[]>;

  // --- Demandes de devis (lot 4)
  createQuoteRequest(input: CreateQuoteRequestInput): Promise<QuoteRequest>;
  listQuoteRequests(side: Side): Promise<QuoteRequestSummary[]>;
  getQuoteRequest(id: string): Promise<QuoteRequestDetails>;
  declineQuoteRequest(id: string, input: DeclineQuoteRequestInput): Promise<QuoteRequest>;
  cancelQuoteRequest(id: string): Promise<QuoteRequest>;

  // --- Messagerie (lot 4)
  listConversations(side: Side): Promise<ConversationSummary[]>;
  listMessages(conversationId: string): Promise<Message[]>;
  sendMessage(conversationId: string, input: SendMessageInput): Promise<Message>;
  markConversationRead(conversationId: string): Promise<void>;
  /**
   * Mode sélection : marquer lues / non lues, archiver / désarchiver, supprimer plusieurs
   * conversations d'un coup. Seulement pour moi ; tout ou rien (404 si l'une n'est pas à moi).
   */
  updateConversations(ids: string[], action: ConversationAction): Promise<void>;
  /**
   * Prévient (onChange) dès qu'un message arrive ou est lu dans mes conversations.
   * Renvoie la fonction pour se désabonner, ou null si le serveur ne sait pas faire
   * (faux serveur : les écrans redemandent alors toutes les 7 secondes).
   */
  subscribeToMessaging(onChange: () => void): (() => void) | null;

  // --- Devis et réservations (lot 5)
  createQuote(input: CreateQuoteInput): Promise<Quote>;
  /** Règle n° 5 : crée la réservation, bloque la date, remplace les autres versions. */
  acceptQuote(quoteId: string, input: AcceptQuoteInput): Promise<Booking>;
  declineQuote(quoteId: string): Promise<Quote>;
  /**
   * Le client a réservé quelqu'un d'autre : ces devis sont refusés ensemble, et chaque prestataire reçoit
   * « … a choisi un autre prestataire ». Un devis qui n'attendait plus de réponse est ignoré.
   */
  declineOtherQuotes(quoteIds: string[]): Promise<void>;
  listBookings(side: Side): Promise<BookingSummary[]>;
  cancelBooking(bookingId: string, input: CancelBookingInput): Promise<Booking>;
  getProviderDashboard(): Promise<ProviderDashboard>;
  /** Les dates bloquées du prestataire connecté (agenda S6). */
  listMyUnavailabilities(range: { from: string; to: string }): Promise<Unavailability[]>;
  blockDate(date: string): Promise<Unavailability>;
  unblockDate(unavailabilityId: string): Promise<void>;

  // --- Avis (lot 6)
  createReview(input: CreateReviewInput): Promise<Review>;
  replyToReview(reviewId: string, input: ReplyToReviewInput): Promise<Review>;
  /** S8 : les avis reçus par le prestataire connecté (masqués compris). */
  listMyReviews(): Promise<ReviewWithAuthor[]>;

  // --- Profil prestataire et onboarding (lot 7)
  getMyProviderProfile(): Promise<MyProviderDetails>;
  /** Crée le profil (et donne le rôle prestataire) s'il n'existe pas encore. */
  startProviderOnboarding(): Promise<ProviderProfile>;
  updateMyProviderProfile(input: UpdateProviderProfileInput): Promise<ProviderProfile>;
  /** Règle n° 2 : refusé tant que le profil est incomplet. */
  submitMyProviderProfile(): Promise<ProviderProfile>;
  setMyProviderProfilePaused(paused: boolean): Promise<ProviderProfile>;
  createOffering(input: OfferingInput): Promise<Offering>;
  updateOffering(offeringId: string, input: OfferingInput): Promise<Offering>;
  deleteOffering(offeringId: string): Promise<void>;
  addMedia(input: MediaInput): Promise<Media>;
  deleteMedia(mediaId: string): Promise<void>;

  // --- Signalements (lots 4 et 6)
  createReport(input: CreateReportInput): Promise<Report>;
  /** A3 bis : les avertissements de l'équipe pas encore lus par le compte connecté (le plus ancien d'abord). */
  listMyWarnings(): Promise<UserWarning[]>;
  /** « J'ai compris » : l'avertissement ne s'affiche plus. */
  acknowledgeWarning(warningId: string): Promise<void>;

  // --- Favoris du compte connecté (S10b ; avant : dans le navigateur ou le téléphone)
  /** Les prestataires mis en favori, du plus récent au plus ancien (leurs identifiants). */
  listFavorites(): Promise<string[]>;
  /** Ajoute un prestataire publié aux favoris (sans effet s'il y est déjà). */
  addFavorite(providerId: string): Promise<void>;
  /** Retire un prestataire des favoris (sans effet s'il n'y est pas). */
  removeFavorite(providerId: string): Promise<void>;

  // --- Notifications push (sprint 15, app mobile seulement)
  /** Ce téléphone préviendra le compte connecté (et plus celui qui s'y était connecté avant). */
  registerPushDevice(input: PushDeviceInput): Promise<void>;
  /** Ce téléphone ne prévient plus le compte connecté. À appeler AVANT la déconnexion. */
  unregisterPushDevice(token: string): Promise<void>;

  // --- Planificateur d'événements (page « Événements », 27/11/2026)
  listEvents(): Promise<EventSummary[]>;
  getEvent(eventId: string): Promise<EventDetails>;
  createEvent(input: EventInput): Promise<PlannedEvent>;
  updateEvent(eventId: string, input: EventInput): Promise<PlannedEvent>;
  /** Suppression « douce » : `restoreEvent` l'annule (toast « Annuler »). */
  deleteEvent(eventId: string): Promise<void>;
  restoreEvent(eventId: string): Promise<PlannedEvent>;
  addEventProvider(eventId: string, providerId: string): Promise<EventProvider>;
  removeEventProvider(eventId: string, providerId: string): Promise<void>;
  /** Une vraie demande de devis par prestataire ; renvoie ce qui est parti et ce qui a été refusé. */
  requestEventQuotes(
    eventId: string,
    input: RequestEventQuotesInput,
  ): Promise<RequestEventQuotesResult>;
  /**
   * Demander un devis à UN prestataire pour cet événement (page « Demander un devis »). Date, lieu et
   * type viennent de l'événement ; le prestataire y est ajouté s'il n'y est pas. Renvoie la demande créée.
   */
  requestEventQuote(eventId: string, input: RequestEventQuoteInput): Promise<QuoteRequest>;
  setEventProviderRetained(
    eventId: string,
    providerId: string,
    retained: boolean,
  ): Promise<EventProvider>;

  // --- Invités d'un événement (onglet « Invités », 17/12/2026). Seul l'organisateur y a accès.
  /** Les invités de l'événement, du premier ajouté au dernier. */
  listEventGuests(eventId: string): Promise<EventGuest[]>;
  /**
   * Ajoute un invité. Un e-mail ou un téléphone déjà utilisé par un autre invité de l'événement est
   * refusé (409 `guest_email_taken` / `guest_phone_taken`) ; un même nom est accepté (l'écran prévient).
   */
  addEventGuest(eventId: string, input: EventGuestInput): Promise<EventGuest>;
  /** Remplace toutes les informations d'un invité (mêmes règles de doublons). */
  updateEventGuest(eventId: string, guestId: string, input: EventGuestInput): Promise<EventGuest>;
  /** Change la réponse d'un ou plusieurs invités ; renvoie les invités modifiés. */
  setEventGuestsStatus(eventId: string, input: SetEventGuestsStatusInput): Promise<EventGuest[]>;
  /** Supprime un ou plusieurs invités (ceux qui n'existent plus sont ignorés). */
  deleteEventGuests(eventId: string, guestIds: string[]): Promise<void>;
  /**
   * Importe des invités en une fois (fichier CSV), TOUT OU RIEN : chaque ligne suit
   * `planEventGuestImport` (doublons ignorés, ou invités existants mis à jour avec `update`).
   * Au-delà de 5 000 invités, rien n'est importé (422 `too_many_guests`).
   */
  importEventGuests(
    eventId: string,
    input: ImportEventGuestsInput,
  ): Promise<EventGuestImportResult>;

  // --- Besoins publiés pour un événement (24/12/2026), côté client. Seul l'organisateur y a accès.
  /**
   * Le budget détaillé d'un événement à soi : postes, dépenses ajoutées à la main, réservations et
   * paiements notés. Les totaux se calculent avec `summarizeEventFinances`. Les actions ci-dessous
   * renvoient toutes le budget à jour.
   */
  getEventFinances(eventId: string): Promise<EventFinances>;
  /** Enregistre la liste COMPLÈTE des postes ; les dépenses d'un poste retiré passent dans « Autre ». */
  saveEventBudgetPosts(eventId: string, input: SaveEventBudgetPostsInput): Promise<EventFinances>;
  /** Ajoute une dépense hors Wenzee, avec ce qui est déjà payé. */
  addEventExpense(eventId: string, input: AddEventExpenseInput): Promise<EventFinances>;
  /** Modifie une dépense ; un montant sous ce qui est déjà payé est refusé (422 `amount_below_paid`). */
  updateEventExpense(
    eventId: string,
    expenseId: string,
    input: UpdateEventExpenseInput,
  ): Promise<EventFinances>;
  /** Supprime une dépense et ses paiements. */
  deleteEventExpense(eventId: string, expenseId: string): Promise<EventFinances>;
  /** Note un paiement, jamais au-delà de ce qui reste à payer (422 `payment_too_high`). */
  addEventPayment(eventId: string, input: AddEventPaymentInput): Promise<EventFinances>;
  /** Retire un paiement (erreur de saisie, ou remboursement reçu). */
  deleteEventPayment(eventId: string, paymentId: string): Promise<EventFinances>;

  // --- Checklist d'un événement (25/12/2026), côté client. Seul l'organisateur y a accès.
  /**
   * Les tâches d'un événement à soi et les faits qui en cochent certaines toutes seules. Le retard et la
   * progression se calculent avec `summarizeEventChecklist`. Les actions renvoient toutes la checklist à jour.
   */
  getEventChecklist(eventId: string): Promise<EventChecklist>;
  /** Commence la checklist : la liste de `buildChecklist`, ou vide. Une seule fois (409 `checklist_already_started`). */
  startEventChecklist(eventId: string, input: StartEventChecklistInput): Promise<EventChecklist>;
  /** Ajoute une tâche (la checklist commence si besoin). */
  addEventTask(eventId: string, input: EventTaskInput): Promise<EventChecklist>;
  /** Remplace une tâche, sauf sa case à cocher. */
  updateEventTask(eventId: string, taskId: string, input: EventTaskInput): Promise<EventChecklist>;
  /** Coche ou décoche ; `null` laisse les faits décider (voir `taskDoneChoice`). */
  setEventTaskDone(
    eventId: string,
    taskId: string,
    input: SetEventTaskDoneInput,
  ): Promise<EventChecklist>;
  /** Change la date des tâches qui suivent celle de l'événement (`planTaskShift`). Les autres sont ignorées. */
  moveEventTasks(eventId: string, input: MoveEventTasksInput): Promise<EventChecklist>;
  deleteEventTask(eventId: string, taskId: string): Promise<EventChecklist>;

  /** Les besoins de l'événement (ouverts et fermés), du premier publié au dernier. */
  listEventNeeds(eventId: string): Promise<EventNeedSummary[]>;
  /** Publie un besoin : il devient visible des prestataires concernés (`canSeeNeed`). */
  createEventNeed(eventId: string, input: EventNeedInput): Promise<EventNeedSummary>;
  /** Remplace toutes les informations d'un besoin ouvert (409 `need_closed` sinon). */
  updateEventNeed(
    eventId: string,
    needId: string,
    input: EventNeedInput,
  ): Promise<EventNeedSummary>;
  /** « J'ai trouvé » : le besoin n'est plus proposé à personne. */
  closeEventNeed(eventId: string, needId: string): Promise<EventNeedSummary>;
  /** Les propositions à lire, de la plus récente à la plus ancienne. */
  listNeedProposals(eventId: string, needId: string): Promise<ReceivedProposal[]>;
  /** Décline une proposition : elle quitte la liste, le prestataire ne peut pas la renvoyer. */
  declineEventProposal(eventId: string, needId: string, proposalId: string): Promise<void>;

  // --- Opportunités (24/12/2026), côté prestataire
  /** Les besoins qui me concernent, du plus récent au plus ancien (vide si mon profil n'est pas publié). */
  listOpportunities(): Promise<Opportunity[]>;
  /** Un besoin qui me concerne, ou auquel j'ai répondu. 404 `need_not_found` sinon. */
  getOpportunity(needId: string): Promise<Opportunity>;
  /** Les besoins auxquels j'ai répondu (`myProposal` toujours présent), même fermés. */
  listMyProposals(): Promise<Opportunity[]>;
  sendEventProposal(needId: string, input: EventProposalInput): Promise<EventProposal>;
  /** Retire ma proposition ; je peux la renvoyer tant que le besoin est ouvert. */
  withdrawEventProposal(needId: string): Promise<void>;

  // --- Administration (lot 8)
  getAdminOverview(): Promise<AdminOverview>;
  /** A1 : les derniers événements de la plateforme, du plus récent au plus ancien. */
  getAdminActivity(query?: { limit?: number }): Promise<AdminActivityItem[]>;
  /** A2 : les profils en attente de validation, les plus anciens d'abord. */
  listProvidersToReview(): Promise<ProviderProfile[]>;
  /** A2 bis : tous les prestataires, par onglet de statut, avec recherche, filtre, tri et pagination. */
  listAdminProviders(query: AdminProviderQuery): Promise<AdminProviderList>;
  /** A2 bis : dépublier, remettre en ligne, donner ou retirer le badge (inscrit au journal). */
  updateAdminProvider(
    providerId: string,
    input: AdminProviderActionInput,
  ): Promise<ProviderProfile>;
  getAdminProvider(providerId: string): Promise<AdminProviderDetails>;
  moderateProvider(providerId: string, input: ModerateProviderInput): Promise<ProviderProfile>;
  listReports(status?: ReportStatus): Promise<AdminReport[]>;
  resolveReport(reportId: string, input: ResolveReportInput): Promise<Report>;
  listUsers(query: AdminUserQuery): Promise<AdminUserList>;
  /** A4 bis : la fiche d'un compte (activité, signalements, journal). 404 `user_not_found`. */
  getAdminUser(userId: string): Promise<AdminUserDetails>;
  setUserStatus(userId: string, input: SetUserStatusInput): Promise<User>;
}

/** Erreur renvoyée quand le serveur répond avec un statut d'échec. */
export class ApiError extends Error {
  readonly status: number;
  /** Code stable renvoyé par le serveur (ex. « provider_unavailable »), s'il y en a un. */
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}
