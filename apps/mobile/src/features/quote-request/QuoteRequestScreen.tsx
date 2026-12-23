import {
  addQuoteDraftDetail,
  ApiError,
  buildProviderQuoteDraft,
  emptyQuoteRequestForm,
  QUOTE_REQUEST_TTL_DAYS,
  quoteRequestFormSchema,
  quoteRequestMessages,
  toCreateQuoteRequestInput,
  useApiClient,
  useCreateQuoteRequest,
  useProvider,
  useRequestEventQuote,
  type ProviderDetails,
  type QuoteRequestFormValues,
  type RequestAdjustment,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, ChevronLeft } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import notFoundImage from '../../../assets/images/aucun-resultat.webp';
import { WenzeeLoader } from '@/components/brand/WenzeeLoader';
import { QueryState } from '@/components/QueryState';
import { Button, Card, EmptyState, Heading, Photo, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useThemeColors } from '@/theme/useTheme';
import { FormAlert } from '../auth/components/FormAlert';
import { ClientOnly } from '../auth/ClientOnly';
import { conversationHref } from '../messaging/conversationHref';
import { AdjustRequestSheet } from './AdjustRequestSheet';
import { EventPicker, EventSummaryCard } from './EventChoice';
import { FreeEventFields, MessageFields, OfferingChoice } from './QuoteSteps';
import { eventQuoteSummary, quoteSummary, type QuoteSummary } from './quoteSummary';
import { useQuoteEvent } from './useQuoteEvent';

const STEPS = 2;
/** Les champs vérifiés en quittant l'étape 1, « Sans événement ». */
const EVENT_FIELDS: FieldPath<QuoteRequestFormValues>[] = [
  'eventType',
  'eventDate',
  'guestCount',
  'budgetMin',
  'budgetMax',
  'eventCity',
  'eventPostalCode',
];

/**
 * C1 : demander un devis (comme sur le site, refonte du 20/12/2026), en 2 étapes.
 * 1. L'événement : celui d'où l'on vient (`?evenement=`), un de ses événements à venir, ou « Sans événement »
 *    et les champs à remplir. Avec un événement, rien à ressaisir, et le prestataire y est ajouté.
 * 2. La demande : formule, message (prérempli pour un événement), qui organise.
 * Il faut être connecté avec un compte client : sinon, on se connecte et on revient ici.
 * Une fois la demande envoyée : l'écran « Demande envoyée » avec le récapitulatif.
 */
export function QuoteRequestScreen() {
  const { t } = useTranslation();
  return (
    <ClientOnly title={t('quote.title')} reason={t('quote.signIn')}>
      <QuoteRequestFlow />
    </ClientOnly>
  );
}

function QuoteRequestFlow() {
  const { t } = useTranslation();
  const router = useRouter();
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const provider = useProvider(slug);

  if (provider.isError && provider.error instanceof ApiError && provider.error.status === 404) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <EmptyState
          className="flex-1"
          image={notFoundImage}
          title={t('profile.notFoundTitle')}
          description={t('profile.notFoundHint')}
          action={
            <Button variant="outline" size="md" onPress={() => router.replace('/')}>
              {t('profile.backToSearch')}
            </Button>
          }
        />
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <QueryState
        isPending={provider.isPending}
        isError={provider.isError}
        onRetry={() => void provider.refetch()}
        loadingLabel={t('quote.loading')}
        placeholder={
          <View className="flex-1 items-center justify-center">
            <WenzeeLoader size={110} label={t('quote.loading')} />
          </View>
        }
      >
        {provider.data ? <QuoteForm details={provider.data} /> : null}
      </QueryState>
    </SafeAreaView>
  );
}

function QuoteForm({ details }: { details: ProviderDetails }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const api = useApiClient();
  const { apiError } = useErrorText();
  const { formule, evenement = '' } = useLocalSearchParams<{
    formule?: string;
    evenement?: string;
  }>();
  const createRequest = useCreateQuoteRequest();
  const requestForEvent = useRequestEventQuote();
  const { profile, offerings } = details;
  const choice = useQuoteEvent(profile.id, evenement);
  const { event } = choice;

  const [step, setStep] = useState(1);
  const [offeringId, setOfferingId] = useState<string | undefined>(() =>
    offerings.some((o) => o.id === formule && o.isActive) ? formule : undefined,
  );
  const [sent, setSent] = useState<{ summary: QuoteSummary; conversationId: string }>();
  const { control, trigger, setError, clearErrors, getValues, setValue, handleSubmit, formState } =
    useForm<QuoteRequestFormValues>({
      resolver: zodResolver(quoteRequestFormSchema),
      defaultValues: emptyQuoteRequestForm,
    });

  // Message prérempli d'après l'événement et la formule, tant que la personne ne l'a pas réécrit.
  const draft = event
    ? buildProviderQuoteDraft({
        event,
        providerName: profile.displayName,
        offeringTitle: offerings.find((o) => o.id === offeringId)?.title,
      })
    : '';
  const lastDraft = useRef('');
  useEffect(() => {
    const current = getValues('message');
    if (current === '' || current === lastDraft.current) setValue('message', draft);
    lastDraft.current = draft;
  }, [draft, getValues, setValue]);

  // Invités et budget pour cette demande seulement ; oubliés si on change d'événement.
  const [adjustment, setAdjustment] = useState<{ eventId?: string; value: RequestAdjustment }>({
    value: {},
  });
  const adjusted = event && adjustment.eventId === event.id ? adjustment.value : {};
  const [adjusting, setAdjusting] = useState(false);

  const addDetail = (label: string) => {
    const next = addQuoteDraftDetail(getValues('message'), label);
    setValue('message', next.message, { shouldDirty: true });
    return next.cursor;
  };

  const back = () => (step > 1 ? setStep(step - 1) : router.back());
  /** Envoi impossible pour cet événement : le résumé dit pourquoi. */
  const blocked = Boolean(event && (choice.taken || choice.pendingRequest));

  const next = async () => {
    if (!event) {
      if (!(await trigger(EVENT_FIELDS))) return;
      // Règle n° 3 : on prévient tout de suite si le jour est déjà pris.
      const date = getValues('eventDate');
      const busy = await api.listUnavailableDates(profile.id, { from: date, to: date });
      if (busy.includes(date)) {
        setError('eventDate', { message: quoteRequestMessages.dateUnavailable });
        return;
      }
    }
    setStep(2);
  };

  /** Envoie la demande, puis garde l'adresse de la conversation que le serveur a ouverte. */
  const submit = async (create: () => Promise<{ id: string }>, summary: QuoteSummary) => {
    clearErrors('root');
    try {
      const request = await api.getQuoteRequest((await create()).id);
      setSent({ summary, conversationId: request.conversationId });
    } catch (error) {
      setError('root', { message: apiError(error) });
    }
  };

  const sendWithoutEvent = handleSubmit((values) =>
    submit(
      () =>
        createRequest.mutateAsync(
          toCreateQuoteRequestInput(values, { providerId: profile.id, offeringId }),
        ),
      quoteSummary(values),
    ),
  );

  const send = async () => {
    if (!event) return sendWithoutEvent();
    // Date, lieu, invités et budget viennent de l'événement : seul le message est à vérifier.
    if (!(await trigger('message'))) return;
    const { message, clientType } = getValues();
    await submit(
      () =>
        requestForEvent.mutateAsync({
          eventId: event.id,
          providerId: profile.id,
          ...(offeringId && { offeringId }),
          clientType,
          message: message.trim(),
          ...adjusted,
        }),
      eventQuoteSummary(event, adjusted),
    );
  };
  const sending = formState.isSubmitting || createRequest.isPending || requestForEvent.isPending;

  if (sent) {
    return (
      <QuoteSent
        name={profile.displayName}
        summary={sent.summary}
        conversationId={sent.conversationId}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View className="flex-row items-center gap-3 px-4 py-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('quote.back')}
          onPress={back}
          className="min-h-touch min-w-touch items-center justify-center rounded-full border border-border bg-card"
        >
          <ChevronLeft size={22} color={colors.foreground} />
        </Pressable>
        <Text weight="bold" className="flex-1">
          {t('quote.title')}
        </Text>
        <Text size="sm" tone="muted">
          {t('quote.stepOf', { step, total: STEPS })}
        </Text>
      </View>
      <View
        className="mx-5 h-1.5 overflow-hidden rounded-full bg-muted"
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t('quote.progress', { step, total: STEPS })}
        accessibilityValue={{ min: 0, max: STEPS, now: step }}
      >
        <View
          className="h-full rounded-full bg-primary"
          style={{ width: `${(step / STEPS) * 100}%` }}
        />
      </View>

      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 pb-8 pt-4"
      >
        <Card className="flex-row items-center gap-3 p-2.5">
          <Photo uri={profile.coverUrl} className="h-12 w-12 rounded-xl" />
          <View className="flex-1">
            <Text size="sm" weight="bold">
              {profile.displayName}
            </Text>
            <Text size="xs" tone="muted">
              {profile.city}
            </Text>
          </View>
        </Card>

        {step === 1 ? (
          <>
            <Heading level={2}>
              {t(choice.isFixed ? 'quote.stepEvent' : 'quote.whichEvent')}
            </Heading>
            {!choice.isFixed && choice.upcoming.length > 0 ? (
              <EventPicker
                events={choice.upcoming}
                value={choice.choice}
                onChange={(value) => {
                  choice.pick(value);
                  clearErrors();
                }}
                providerId={profile.id}
                takenDates={choice.takenDates}
              />
            ) : null}
            <QueryState
              isPending={choice.isPending}
              isError={choice.isError}
              onRetry={choice.retry}
              loadingLabel={t('events.loading')}
            >
              {event ? (
                <EventSummaryCard
                  event={event}
                  providerName={profile.displayName}
                  taken={choice.taken}
                  pendingRequest={choice.pendingRequest}
                  adjustment={adjusted}
                  onAdjust={() => setAdjusting(true)}
                />
              ) : (
                <FreeEventFields control={control} providerId={profile.id} />
              )}
            </QueryState>
          </>
        ) : (
          <>
            <Heading level={2}>{t('quote.stepRequest')}</Heading>
            <OfferingChoice offerings={offerings} value={offeringId} onChange={setOfferingId} />
            <MessageFields control={control} onAddDetail={addDetail} />
            <FormAlert message={formState.errors.root?.message} />
          </>
        )}
      </ScrollView>

      <View className="gap-2 border-t border-border bg-card px-5 pb-2 pt-3">
        {step === 2 ? (
          <Text size="xs" tone="muted" numberOfLines={1}>
            {event ? t('quote.forEvent', { event: event.name }) : t('quote.noEvent')}
          </Text>
        ) : null}
        <View className="flex-row gap-3">
          {step > 1 ? (
            <Button variant="ghost" onPress={back}>
              {t('quote.back')}
            </Button>
          ) : null}
          <View className="flex-1">
            {step < STEPS ? (
              <Button
                fullWidth
                disabled={blocked || choice.isPending || choice.isError}
                onPress={() => void next()}
              >
                {t('quote.next')}
              </Button>
            ) : (
              <Button fullWidth loading={sending} onPress={() => void send()}>
                {t('quote.send')}
              </Button>
            )}
          </View>
        </View>
      </View>
      {event ? (
        <AdjustRequestSheet
          visible={adjusting}
          event={event}
          value={adjusted}
          onSave={(value) => setAdjustment({ eventId: event.id, value })}
          onClose={() => setAdjusting(false)}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

/** « Demande envoyée ! » : le délai de réponse, le récapitulatif, et la suite. */
function QuoteSent({
  name,
  summary,
  conversationId,
}: {
  name: string;
  summary: QuoteSummary;
  conversationId: string;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  return (
    <View className="flex-1">
      <ScrollView contentContainerClassName="grow items-center justify-center px-8 py-10">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-success-muted">
          <Check size={48} color={colors.success} />
        </View>
        <Heading className="mt-5 text-center">{t('quote.sentTitle')}</Heading>
        <Text size="sm" tone="muted" className="mt-2.5 text-center">
          {t('quote.sentText', { name, days: QUOTE_REQUEST_TTL_DAYS })}
        </Text>
        <Card className="mt-6 w-full p-3.5">
          <Text size="xs" tone="muted">
            {t('quote.summary')}
          </Text>
          <Text weight="semibold" className="mt-1">
            {summary.title}
          </Text>
          {summary.detail ? (
            <Text size="sm" tone="muted">
              {summary.detail}
            </Text>
          ) : null}
        </Card>
      </ScrollView>
      <View className="gap-2 px-5 pb-2">
        <Button fullWidth onPress={() => router.replace(conversationHref(conversationId))}>
          {t('quote.openConversation')}
        </Button>
        <Button fullWidth variant="ghost" onPress={() => router.replace('/')}>
          {t('quote.backToSearch')}
        </Button>
      </View>
    </View>
  );
}
