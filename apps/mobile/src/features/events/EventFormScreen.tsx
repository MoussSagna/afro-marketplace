import {
  EVENT_FLOW_STEPS,
  categoryGroups,
  emptyEventFlowDraft,
  flowDraftFromEvent,
  planTaskShift,
  suggestedGroups,
  toEventInput,
  useAddEventProvider,
  useCategories,
  useCreateEvent,
  useEventChecklist,
  useUpdateEvent,
  validateEventFlowStep,
  type EventDraft,
  type EventFlowErrors,
  type PlannedEvent,
  type PlannedEventType,
} from '@afro/common';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { ArrowRight, Check } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlowHeader } from '@/components/FlowHeader';
import { Button } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { todayIso } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { useLeaveGuard } from '../account/useLeaveGuard';
import { FormAlert } from '../auth/components/FormAlert';
import { CREATED_EVENT_PARAM } from './AddToEventButton';
import { ShiftTasksSheet, type EventDateChange } from './checklist/ShiftTasksSheet';
import { EventBottomBar } from './EventChrome';
import { BudgetStep } from './flow/BudgetStep';
import { EventReadyScreen } from './flow/EventReadyScreen';
import { GroupsStep } from './flow/GroupsStep';
import { GuestsStep } from './flow/GuestsStep';
import { PlaceStep } from './flow/PlaceStep';
import { RecapStep } from './flow/RecapStep';
import { TypeStep } from './flow/TypeStep';
import { RECAP_STEP, sameGroups, type PatchDraft } from './flow/eventFlow';

/** Les étapes auxquelles on peut arriver directement : 1 à 5. */
const EVENT_STEPS = Array.from({ length: EVENT_FLOW_STEPS }, (_, i) => i + 1);

/**
 * Créer un événement (/evenements/nouveau) ou le modifier (/evenements/:id/modifier) : le MÊME parcours
 * que le site, en 5 étapes + récapitulatif. Chaque étape est validée avec le schéma partagé
 * (`validateEventFlowStep`) ; le brouillon reste dans l'écran, revenir en arrière ne fait rien perdre.
 * Création depuis une fiche prestataire (`?prestataire=…&retour=…`) : on l'ajoute, puis on y revient ;
 * sinon, l'écran « Ton événement est prêt ! ».
 */
export function EventFormScreen({ existing }: { existing?: PlannedEvent }) {
  const [created, setCreated] = useState<PlannedEvent | null>(null);
  if (created) return <EventReadyScreen event={created} />;
  return <EventFlow existing={existing} onReady={setCreated} />;
}

function EventFlow({
  existing,
  onReady,
}: {
  existing?: PlannedEvent;
  onReady(event: PlannedEvent): void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const { apiError, fieldError } = useErrorText();
  const params = useLocalSearchParams<{
    prestataire?: string;
    retour?: string;
    etape?: string;
  }>();
  const fromProviderId = existing ? '' : (params.prestataire ?? '');
  const backTo = params.retour?.startsWith('/prestataires/') ? params.retour : '';

  // « Ajouter un budget » ouvre la modification à l'étape 4 (`?etape=4`), comme sur le site.
  const [step, setStep] = useState(() => {
    const asked = Number(params.etape);
    return existing && EVENT_STEPS.includes(asked) ? asked : 1;
  });
  // « Modifier » depuis le récapitulatif : « Continuer » y ramène directement.
  const [fromRecap, setFromRecap] = useState(false);
  const [initial] = useState<EventDraft>(() =>
    existing ? flowDraftFromEvent(existing) : emptyEventFlowDraft(),
  );
  const [answers, setAnswers] = useState(initial);
  /** Les prestations cochées à la main ; `null` = celles suggérées pour le type. */
  const [pickedGroups, setPickedGroups] = useState<string[] | null>(
    existing?.desiredGroups ?? null,
  );
  const [errors, setErrors] = useState<EventFlowErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  /** Où aller une fois l'événement enregistré (la garde « Quitter ? » doit d'abord se lever). */
  const [exit, setExit] = useState<(() => void) | null>(null);

  /** La date a changé et des tâches suivent : on demande avant de quitter. */
  const [dateChange, setDateChange] = useState<EventDateChange | null>(null);
  const checklist = useEventChecklist(existing?.id ?? '').data;

  const categories = useCategories();
  const groups = useMemo(
    () => (categories.data ? categoryGroups(categories.data) : undefined),
    [categories.data],
  );
  const suggestionsFor = (type: string) =>
    type && categories.data ? suggestedGroups(type as PlannedEventType, categories.data) : [];
  const suggested = suggestionsFor(answers.type);
  const draft: EventDraft = { ...answers, desiredGroups: pickedGroups ?? suggested };

  const create = useCreateEvent();
  const update = useUpdateEvent(existing?.id ?? '');
  const addProvider = useAddEventProvider();
  const pending = create.isPending || update.isPending || addProvider.isPending || exit !== null;

  const dirty =
    JSON.stringify(answers) !== JSON.stringify(initial) ||
    (pickedGroups !== null && !sameGroups(pickedGroups, initial.desiredGroups ?? []));
  useLeaveGuard(
    dirty && exit === null && dateChange === null,
    existing
      ? { title: t('events.form.quitEditTitle'), hint: t('events.form.quitEditHint') }
      : { title: t('events.form.quitTitle'), hint: t('events.form.quitHint') },
  );
  useEffect(() => exit?.(), [exit]);

  // Le bouton « retour » d'Android recule d'une étape ; à la première, il quitte le parcours.
  useEffect(() => {
    if (step === 1) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goTo(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [step]);

  function goTo(next: number, options: { fromRecap?: boolean } = {}) {
    Keyboard.dismiss();
    setErrors({});
    setServerError(null);
    setStep(next);
    setFromRecap(options.fromRecap ?? false);
  }

  const patch: PatchDraft = (changes) => {
    setAnswers((current) => ({ ...current, ...changes }));
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(changes).map((field) => [field, undefined])),
    }));
  };

  function pickType(type: PlannedEventType) {
    const previous = answers.type as PlannedEventType | '';
    // Nom proposé (« Mon mariage »), sauf s'il a été écrit à la main.
    const keepsName =
      answers.name.trim() !== '' && !(previous && answers.name === t(`events.names.${previous}`));
    patch({ type, ...(!keepsName && { name: t(`events.names.${type}`) }) });
    // Prestations : la suggestion du nouveau type, sauf si on les a déjà choisies à la main.
    if (pickedGroups && (!pickedGroups.length || sameGroups(pickedGroups, suggested)))
      setPickedGroups(null);
  }

  function toggleGroup(id: string) {
    const current = draft.desiredGroups ?? [];
    setPickedGroups(current.includes(id) ? current.filter((g) => g !== id) : [...current, id]);
    setErrors({});
  }

  /** L'événement modifié est enregistré : on revient d'où l'on vient. */
  function leaveSaved({ notify = true } = {}) {
    if (notify)
      toast({
        title: t('events.form.saved'),
        description: t('events.form.savedHint', { name: draft.name }),
      });
    setDateChange(null); // Le panneau resterait par-dessus l'écran suivant.
    setExit(() => quit);
  }

  async function save() {
    setServerError(null);
    const input = toEventInput(draft);
    try {
      if (existing) {
        await update.mutateAsync(input);
        const shift =
          checklist && input.date !== existing.date
            ? planTaskShift(checklist, input.date, todayIso())
            : null;
        // Le message attend la réponse : il cacherait le panneau.
        if (shift?.moves.some((m) => !m.done))
          return setDateChange({ from: existing.date, to: input.date, shift });
        return leaveSaved();
      }
      const event = await create.mutateAsync(input);
      if (!fromProviderId) return onReady(event);
      await addProvider
        .mutateAsync({ eventId: event.id, providerId: fromProviderId })
        .catch(() => undefined);
      toast({
        title: t('events.form.created'),
        description: t('events.form.createdWithProvider', { name: event.name }),
      });
      setExit(() => () => {
        // Retour sur la fiche : le panneau « Ajouter à un événement » s'y rouvre sur ce nouvel événement.
        if (backTo)
          router.navigate(
            `${backTo}?${CREATED_EVENT_PARAM}=${encodeURIComponent(event.id)}` as Href,
          );
        else router.replace({ pathname: '/evenements/[eventId]', params: { eventId: event.id } });
      });
    } catch (error) {
      setServerError(apiError(error) ?? t('events.form.saveError'));
    }
  }

  const recap = step === RECAP_STEP;
  const stepErrors = recap ? {} : validateEventFlowStep(step, draft, todayIso(), existing?.date);
  const valid = Object.keys(stepErrors).length === 0;
  const afterStep = fromRecap || step === EVENT_FLOW_STEPS ? RECAP_STEP : step + 1;

  function next() {
    if (recap) return void save();
    // Le bouton est grisé tant que l'étape n'est pas valable ; le toucher montre ce qui manque.
    if (!valid) return setErrors(stepErrors);
    goTo(afterStep);
  }

  function quit() {
    if (router.canGoBack()) router.back();
    else
      router.replace(
        existing
          ? { pathname: '/evenements/[eventId]', params: { eventId: existing.id } }
          : '/evenements',
      );
  }

  const Icon = recap ? Check : ArrowRight;
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <FlowHeader
        step={step}
        lastStep={RECAP_STEP}
        text={
          step >= RECAP_STEP
            ? t('events.form.recap')
            : t('events.form.progress', { step, total: EVENT_FLOW_STEPS })
        }
        onBack={() => goTo(step - 1)}
        onQuit={quit}
      />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* `key` : chaque étape s'ouvre en haut. */}
        <ScrollView
          key={step}
          className="flex-1"
          contentContainerClassName="px-5 py-6"
          keyboardShouldPersistTaps="handled"
          testID="event-form"
        >
          {step === 1 ? (
            <TypeStep value={draft.type} onPick={pickType} error={fieldError(errors.type)} />
          ) : null}
          {step === 2 ? <PlaceStep draft={draft} patch={patch} errors={errors} /> : null}
          {step === 3 ? (
            <GuestsStep
              value={draft.guestCount}
              onChange={(guestCount) => patch({ guestCount })}
              error={fieldError(errors.guestCount)}
            />
          ) : null}
          {step === 4 ? (
            <BudgetStep draft={draft} patch={patch} error={fieldError(errors.budgetAmount)} />
          ) : null}
          {step === 5 ? (
            <GroupsStep
              groups={groups}
              isError={categories.isError}
              onRetry={() => void categories.refetch()}
              selected={draft.desiredGroups ?? []}
              suggested={suggested}
              type={draft.type as PlannedEventType}
              onToggle={toggleGroup}
              error={fieldError(errors.desiredGroups)}
            />
          ) : null}
          {recap ? (
            <RecapStep
              draft={draft}
              groups={groups ?? []}
              editing={Boolean(existing)}
              onEdit={(n) => goTo(n, { fromRecap: true })}
              patch={patch}
            />
          ) : null}
          <FormAlert message={serverError} />
        </ScrollView>
      </KeyboardAvoidingView>
      <EventBottomBar>
        {step === 4 ? (
          <Button
            variant="ghost"
            onPress={() => {
              patch({ budgetAmount: '' });
              goTo(afterStep);
            }}
          >
            {t('events.form.skip')}
          </Button>
        ) : null}
        <View className="flex-1">
          <Button
            fullWidth
            loading={pending}
            onPress={next}
            className={valid ? undefined : 'opacity-50'}
            icon={<Icon size={18} color={colors['cta-foreground']} />}
          >
            {recap
              ? existing
                ? t('events.form.save')
                : t('events.form.create')
              : t('events.form.next')}
          </Button>
        </View>
      </EventBottomBar>
      {existing ? (
        <ShiftTasksSheet
          eventId={existing.id}
          change={dateChange}
          onClose={(moved) => leaveSaved({ notify: !moved })}
        />
      ) : null}
    </SafeAreaView>
  );
}
