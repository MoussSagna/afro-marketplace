import {
  addDays,
  addQuoteDraftDetail,
  ApiError,
  buildProviderQuoteDraft,
  canAccessClientArea,
  canRequestEventQuote,
  emptyQuoteRequestForm,
  formatOfferingPrice,
  quoteRequestFormSchema,
  quoteRequestMessages,
  toCreateQuoteRequestInput,
  toIsoDate,
  useApiClient,
  useCreateQuoteRequest,
  useEvent,
  useEvents,
  useProvider,
  useRequestEventQuote,
  useUnavailableDates,
  type ClientType,
  type ProviderDetails,
  type QuoteRequestFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Plus, Send } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { usePhonePageHeader } from '@/components/layout/usePhonePageHeader';
import { EVENT_SEARCH_PARAM } from '@/features/events/lib/eventSearch';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { useSessionStore } from '@/stores/session';
import { AdjustRequestSheet, type RequestAdjustment } from '../components/AdjustRequest';
import { EventPicker, EventSummaryCard, NO_EVENT } from '../components/EventChoice';
import { FreeEventFields } from '../components/FreeEventFields';
import { ProviderSummary, RequestRecap } from '../components/RequestAside';

/**
 * C1 : demander un devis à un prestataire (refonte du 20/12/2026, maquette `maquette-demande-devis/`).
 *
 * - Ouverte depuis un événement (`?evenement=<id>`, gardé par la fiche) : la demande part pour CET événement,
 *   date, lieu, invités et budget sont repris (rien à ressaisir), le prestataire y est ajouté.
 * - Sinon : on choisit l'un de ses événements à venir (le plus proche d'abord), ou « Sans événement » et
 *   les champs d'avant.
 *
 * La page est protégée : un visiteur passe d'abord par la connexion, puis revient ici grâce à `?retour=`.
 * Une fois la demande envoyée, on ouvre directement la conversation avec le prestataire.
 */
export function QuoteRequestPage() {
  const { slug = '' } = useParams();
  const provider = useProvider(slug);
  const profile = provider.data?.profile;
  usePageMeta(profile && `Demander un devis à ${profile.displayName}`);

  if (provider.isPending) {
    return (
      <div
        className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8"
        role="status"
        aria-label="Chargement"
      >
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  if (provider.isError) {
    if (provider.error instanceof ApiError && provider.error.status === 404)
      return <NotFoundPage />;
    return (
      <p role="alert" className="mx-auto my-12 max-w-xl rounded-lg bg-red-50 p-4 text-destructive">
        Impossible de charger ce prestataire. Réessaie dans un instant.
      </p>
    );
  }
  return <QuoteRequestForm details={provider.data} />;
}

function QuoteRequestForm({ details }: { details: ProviderDetails }) {
  const { profile: p, offerings } = details;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const api = useApiClient();
  const user = useSessionStore((state) => state.user);
  const isClient = !!user && canAccessClientArea(user);
  const isOwnProfile = user?.id === p.userId;
  const backTo = `/prestataires/${p.slug}`;
  const {
    isPhone,
    header: phoneHeader,
    titleRef,
  } = usePhonePageHeader({
    title: 'Demander un devis',
    backTo,
    backLabel: 'Retour au profil',
  });

  // Les jours déjà pris, pour prévenir AVANT l'envoi (le serveur revérifie de toute façon).
  const tomorrow = addDays(toIsoDate(new Date()), 1);
  const unavailable = useUnavailableDates(p.id, { from: tomorrow, to: addDays(tomorrow, 365) });
  const takenDates = useMemo(() => new Set(unavailable.data ?? []), [unavailable.data]);

  // --- L'événement : celui de l'adresse, sinon un des événements à venir, sinon aucun.
  const askedEventId = searchParams.get(EVENT_SEARCH_PARAM)?.trim() ?? '';
  const asked = useEvent(isClient ? askedEventId : '');
  const fixedEvent =
    asked.isSuccess && !asked.data.event.deletedAt && asked.data.event.date >= tomorrow
      ? asked.data
      : undefined;
  const waitingForAsked = isClient && !!askedEventId && asked.isPending;
  const events = useEvents({ enabled: isClient && !fixedEvent && !waitingForAsked });
  const upcoming = useMemo(
    () =>
      (events.data ?? [])
        .filter((s) => !s.event.deletedAt && s.event.date >= tomorrow)
        .sort((a, b) => a.event.date.localeCompare(b.event.date)),
    [events.data, tomorrow],
  );
  const [picked, setPicked] = useState<string>();
  const choice = fixedEvent?.event.id ?? picked ?? upcoming[0]?.event.id ?? NO_EVENT;
  const chosen = useEvent(!fixedEvent && choice !== NO_EVENT ? choice : '');
  const eventDetails = fixedEvent ?? (choice !== NO_EVENT ? chosen.data : undefined);
  const event = eventDetails?.event;
  const loadingEvents = waitingForAsked || (!fixedEvent && isClient && events.isPending);

  const link = eventDetails?.providers.find((e) => e.provider.id === p.id);
  const alreadyRequested =
    link && !canRequestEventQuote(link.status)
      ? { quoteRequestId: link.link.quoteRequestId }
      : undefined;
  const availability = event
    ? unavailable.isSuccess
      ? takenDates.has(event.date)
        ? 'taken'
        : 'free'
      : undefined
    : undefined;

  // --- Le formulaire (les champs « Sans événement » ne servent que sans événement).
  const [offeringId, setOfferingId] = useState(() => {
    const asked = searchParams.get('formule');
    return offerings.some((o) => o.id === asked) ? (asked ?? undefined) : undefined;
  });
  const offering = offerings.find((o) => o.id === offeringId);
  const form = useForm<QuoteRequestFormValues>({
    resolver: zodResolver(quoteRequestFormSchema),
    defaultValues: { ...emptyQuoteRequestForm, eventDate: searchParams.get('date') ?? '' },
  });

  // Message prérempli d'après l'événement et la formule, tant que la personne ne l'a pas réécrit.
  const draft = event
    ? buildProviderQuoteDraft({
        event,
        providerName: p.displayName,
        offeringTitle: offering?.title,
      })
    : '';
  const lastDraft = useRef('');
  useEffect(() => {
    const current = form.getValues('message');
    if (current === '' || current === lastDraft.current) {
      form.setValue('message', draft);
    }
    lastDraft.current = draft;
  }, [draft, form]);

  // « Ajuster pour ce prestataire » : invités et budget pour cette demande seulement (oubliés si on change
  // d'événement).
  const [adjustment, setAdjustment] = useState<{ eventId?: string; value: RequestAdjustment }>({
    value: {},
  });
  const adjusted = adjustment.eventId === event?.id ? adjustment.value : {};
  const [adjusting, setAdjusting] = useState(false);

  // Les précisions à ajouter au message en un clic (« Horaires : », placé avant la phrase de fin).
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const message = useWatch({ control: form.control, name: 'message' });
  function addDetail(label: string) {
    const next = addQuoteDraftDetail(form.getValues('message'), label);
    form.setValue('message', next.message, { shouldDirty: true });
    requestAnimationFrame(() => {
      messageRef.current?.focus();
      messageRef.current?.setSelectionRange(next.cursor, next.cursor);
    });
  }

  const requestForEvent = useRequestEventQuote();
  const createRequest = useCreateQuoteRequest();
  const blocked = isOwnProfile || !!alreadyRequested || availability === 'taken';

  async function openConversation(requestId: string) {
    // La conversation a été ouverte par le serveur : on va la voir.
    const created = await api.getQuoteRequest(requestId);
    navigate(`/espace/messages/${created.conversationId}?envoyee=1`, { replace: true });
  }

  function showError(error: unknown) {
    // Les erreurs « métier » (date prise, etc.) viennent du serveur avec un message lisible.
    form.setError('root', {
      message:
        error instanceof ApiError
          ? error.message
          : 'L’envoi a échoué. Vérifie ta connexion et réessaie.',
    });
  }

  async function sendForEvent() {
    if (!event) return;
    const message = form.getValues('message').trim();
    if (message.length < 20) {
      form.setError('message', { message: quoteRequestMessages.messageTooShort });
      return;
    }
    try {
      const created = await requestForEvent.mutateAsync({
        eventId: event.id,
        providerId: p.id,
        ...(offering && { offeringId: offering.id }),
        clientType: form.getValues('clientType'),
        message,
        ...adjusted,
      });
      await openConversation(created.id);
    } catch (error) {
      showError(error);
    }
  }

  async function sendWithoutEvent(values: QuoteRequestFormValues) {
    if (takenDates.has(values.eventDate)) {
      form.setError('eventDate', { message: 'Ce prestataire n’est pas disponible à cette date.' });
      return;
    }
    try {
      const created = await createRequest.mutateAsync(
        toCreateQuoteRequestInput(values, { providerId: p.id, offeringId: offering?.id }),
      );
      await openConversation(created.id);
    } catch (error) {
      showError(error);
    }
  }

  const sending = requestForEvent.isPending || createRequest.isPending;
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.clearErrors('root');
    if (event) void sendForEvent();
    else void form.handleSubmit(sendWithoutEvent)(e);
  };

  const submitButton = (className = '') => (
    <Button
      variant="cta"
      type="submit"
      size="lg"
      disabled={sending || blocked || loadingEvents}
      className={cn('h-[52px] w-full rounded-full text-base has-[>svg]:px-5', className)}
    >
      <Send aria-hidden />
      {sending ? 'Envoi…' : 'Envoyer ma demande'}
    </Button>
  );

  return (
    <>
      {phoneHeader}
      <div className="mx-auto max-w-[1120px] px-4 pt-6 pb-28 sm:pb-12 lg:px-6">
        {!isPhone && (
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden /> Retour à {p.displayName}
          </Link>
        )}
        <h1
          ref={titleRef}
          id="request-title"
          className="mt-3 text-[28px] leading-tight font-extrabold sm:text-4xl"
        >
          Demander un devis
        </h1>
        <p className="mt-1.5 text-muted-foreground sm:text-base">
          {p.displayName} te répondra dans la messagerie, en général sous{' '}
          {p.responseTimeHours ?? 48} h. Gratuit et sans engagement.
        </p>

        {isOwnProfile && (
          <p role="alert" className="mt-6 rounded-lg bg-warning-muted p-4 text-warning">
            C’est ton propre profil : tu ne peux pas t’envoyer une demande à toi-même.
          </p>
        )}

        <Form {...form}>
          <form
            onSubmit={onSubmit}
            noValidate
            aria-label="Demande de devis"
            className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6"
          >
            <div className="flex min-w-0 flex-col gap-5">
              {isPhone && <ProviderSummary profile={p} compact />}

              <Step
                number={1}
                title={fixedEvent ? 'Ton événement' : 'Pour quel événement ?'}
                id="step-event"
              >
                {loadingEvents ? (
                  <Skeleton className="h-40 rounded-2xl" role="status" aria-label="Chargement" />
                ) : (
                  <div className="flex flex-col gap-4">
                    {!fixedEvent && upcoming.length > 0 && (
                      <EventPicker
                        events={upcoming}
                        value={choice}
                        onChange={(value) => {
                          setPicked(value);
                          form.clearErrors();
                        }}
                        providerId={p.id}
                        takenDates={takenDates}
                      />
                    )}
                    {event ? (
                      <EventSummaryCard
                        event={event}
                        providerName={p.displayName}
                        availability={availability}
                        alreadyRequested={alreadyRequested}
                        adjustment={adjusted}
                        onAdjust={alreadyRequested ? undefined : () => setAdjusting(true)}
                      />
                    ) : choice !== NO_EVENT ? (
                      <Skeleton
                        className="h-40 rounded-2xl"
                        role="status"
                        aria-label="Chargement"
                      />
                    ) : (
                      <FreeEventFields control={form.control} minDate={tomorrow} />
                    )}
                  </div>
                )}
              </Step>

              <Step number={2} title="Ta demande" id="step-request">
                <div className="flex flex-col gap-5">
                  {offerings.length > 0 && (
                    <fieldset>
                      <legend className="mb-2 text-[15px] font-extrabold">
                        Formule qui t’intéresse{' '}
                        <span className="font-semibold text-muted-foreground">(facultatif)</span>
                      </legend>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {offerings.map((o) => (
                          <OfferingCard
                            key={o.id}
                            checked={offeringId === o.id}
                            onSelect={() => setOfferingId(o.id)}
                            title={o.title}
                            detail={formatOfferingPrice(o)}
                          />
                        ))}
                        <OfferingCard
                          className={offerings.length % 2 === 0 ? 'max-sm:col-span-2' : undefined}
                          checked={!offeringId}
                          onSelect={() => setOfferingId(undefined)}
                          title="Je ne sais pas encore"
                          detail="Le prestataire me conseillera"
                        />
                      </div>
                    </fieldset>
                  )}

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[15px] font-extrabold">Ton message</FormLabel>
                        <div className="flex flex-wrap gap-2" aria-label="Précisions à ajouter">
                          {DETAIL_IDEAS.filter((idea) => !message.includes(`${idea} :`)).map(
                            (idea) => (
                              <button
                                key={idea}
                                type="button"
                                onClick={() => addDetail(idea)}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-[13.5px] font-bold hover:border-ochre"
                              >
                                <Plus className="size-3.5" aria-hidden />
                                {idea}
                              </button>
                            ),
                          )}
                        </div>
                        <FormControl>
                          <Textarea
                            rows={7}
                            maxLength={2000}
                            placeholder="Bonjour, nous organisons… Nous aimerions…"
                            className="text-[15px] leading-relaxed"
                            {...field}
                            ref={(el) => {
                              field.ref(el);
                              messageRef.current = el;
                            }}
                          />
                        </FormControl>
                        <FormDescription>
                          Les numéros de téléphone et e-mails sont masqués jusqu’à la réservation.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="clientType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel asChild className="text-[15px] font-extrabold">
                          <legend>Tu organises…</legend>
                        </FormLabel>
                        <div
                          role="radiogroup"
                          className="inline-flex w-fit flex-wrap gap-1 rounded-full bg-muted p-1"
                        >
                          {(
                            [
                              ['individual', 'À titre personnel'],
                              ['business', 'Pour une entreprise ou une association'],
                            ] as const satisfies readonly (readonly [ClientType, string])[]
                          ).map(([value, label]) => (
                            <label
                              key={value}
                              className="cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-bold text-muted-foreground has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-ring"
                            >
                              <input
                                type="radio"
                                name={field.name}
                                value={value}
                                checked={field.value === value}
                                onChange={() => field.onChange(value)}
                                className="sr-only"
                              />
                              {label}
                            </label>
                          ))}
                        </div>
                      </FormItem>
                    )}
                  />

                  {form.formState.errors.root && (
                    <p role="alert" className="rounded-lg bg-red-50 p-4 text-destructive">
                      {form.formState.errors.root.message}
                    </p>
                  )}
                </div>
              </Step>
            </div>

            {!isPhone && (
              <aside
                aria-label="Récapitulatif"
                className="flex flex-col rounded-[20px] border bg-card shadow-card lg:sticky lg:top-24"
              >
                <ProviderSummary profile={p} />
                <RequestRecap
                  event={event}
                  guestCount={adjusted.guestCount}
                  offeringTitle={offering?.title}
                  providerName={p.displayName}
                />
                <div className="px-[18px] pb-[18px]">
                  {submitButton()}
                  <p className="mt-2.5 text-center text-[13.5px] text-muted-foreground">
                    {event
                      ? `Gratuit · ${p.displayName} sera suivi dans « ${event.name} »`
                      : 'Gratuit et sans engagement'}
                  </p>
                </div>
              </aside>
            )}

            {isPhone && (
              <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card px-4 pt-2.5 pb-[calc(12px+env(safe-area-inset-bottom))]">
                <p className="mb-2 flex justify-between gap-3 text-[13px] text-muted-foreground">
                  <span className="truncate">
                    {event ? (
                      <>
                        Pour <strong className="text-foreground">{event.name}</strong>
                      </>
                    ) : (
                      'Sans événement'
                    )}
                  </span>
                  <span>Gratuit</span>
                </p>
                {submitButton()}
              </div>
            )}
          </form>
        </Form>
        {event && (
          <AdjustRequestSheet
            open={adjusting}
            onOpenChange={setAdjusting}
            event={event}
            value={adjusted}
            onSave={(value) => setAdjustment({ eventId: event.id, value })}
          />
        )}
      </div>
    </>
  );
}

/** Les précisions proposées sous « Ton message » (une fois ajoutée, elle disparaît de la liste). */
const DETAIL_IDEAS = [
  'Horaires',
  'Nom de la salle',
  'Ambiance souhaitée',
  'Contraintes particulières',
];

function Step({
  number,
  title,
  id,
  children,
}: {
  number: number;
  title: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-[20px] border bg-card px-4 pt-4 pb-5 shadow-card sm:px-[22px] sm:pt-[18px] sm:pb-[22px]"
    >
      <h2
        id={id}
        className="mb-3.5 flex items-center gap-2.5 text-[17px] font-extrabold sm:text-[19px]"
      >
        <span
          aria-hidden
          className="grid size-[26px] place-items-center rounded-full bg-primary text-[13px] text-primary-foreground"
        >
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function OfferingCard({
  className,
  checked,
  onSelect,
  title,
  detail,
}: {
  className?: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  detail: string;
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer flex-col gap-0.5 rounded-[14px] border-[1.5px] px-3.5 py-3 text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring',
        checked ? 'border-primary bg-primary/[0.04] ring-1 ring-primary' : 'hover:border-ochre',
        className,
      )}
    >
      <input
        type="radio"
        name="formule"
        checked={checked}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="text-[14.5px] font-extrabold">{title}</span>
      <span className="font-bold text-muted-foreground">{detail}</span>
    </label>
  );
}
