import {
  ApiError,
  SUGGESTED_EVENT_NAMES,
  categoryGroups,
  emptyEventFlowDraft,
  flowDraftFromEvent,
  planTaskShift,
  suggestedGroups,
  toEventInput,
  useAddEventProvider,
  useCategories,
  useCreateEvent,
  useEvent,
  useEventChecklist,
  useUpdateEvent,
  type EventDraft,
  type PlannedEvent,
  type PlannedEventType,
  type TaskShift,
} from '@afro/common';
import { ArrowRight, CircleAlert, LogOut } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useBlocker, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePhoneKeyboardOpen } from '@/hooks/usePhoneKeyboardOpen';
import { cn } from '@/lib/utils';
import { useHideMobileTabBar } from '@/stores/mobileTabBar';
import { useHidePhoneNavbar } from '@/stores/phoneNavbar';
import { toast } from '@/stores/toasts';
import { ShiftTasksPanel } from '../components/checklist/ShiftTasksPanel';
import { EventCreatedScreen } from '../components/flow/EventCreatedScreen';
import { PhoneFlowHeader, ProgressBar, StepsSidebar } from '../components/flow/EventFlowChrome';
import {
  BudgetStep,
  GroupsStep,
  GuestsStep,
  PlaceStep,
  RecapStep,
  TypeStep,
} from '../components/flow/EventFlowSteps';
import { openedFromPage, todayInParis } from '../lib/eventDisplay';
import { clearDraft, loadDraft, saveDraft } from '../lib/eventDraft';
import {
  RECAP_STEP,
  STEP_COUNT,
  firstIncompleteStep,
  stepSummary,
  validateStep,
  type EventFlowErrors,
  type EventFlowField,
} from '../lib/eventSteps';

/** « un mariage », « une soirée »… pour la phrase des prestations suggérées. */
const TYPE_WITH_ARTICLE: Record<PlannedEventType, string> = {
  wedding: 'un mariage',
  party: 'une soirée',
  baptism: 'un baptême',
  birthday: 'un anniversaire',
  conference: 'une conférence',
  other: 'ce type d’événement',
};

const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/**
 * Créer un événement (/evenements/nouveau) ou le modifier (/evenements/:id/modifier) : le MÊME parcours
 * en 5 étapes (Type, Date et lieu, Invités, Budget, Prestations) + récapitulatif ; après une création,
 * l'écran « Ton événement est prêt » (`?cree=<id>`, qui survit à un rechargement).
 */
export function EventFormPage() {
  const { eventId = '' } = useParams();
  const [params] = useSearchParams();
  const createdId = eventId ? '' : (params.get('cree') ?? '');
  usePageMeta(eventId ? 'Modifier mon événement' : 'Créer un événement');

  if (createdId) return <CreatedPage eventId={createdId} />;
  if (!eventId) return <EventForm />;
  return <EditPage eventId={eventId} />;
}

function LoadState({ query }: { query: ReturnType<typeof useEvent> }) {
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 404) return <NotFoundPage />;
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger cet événement.
      </p>
    );
  }
  return <Skeleton className="h-96 rounded-2xl" role="status" aria-label="Chargement" />;
}

function EditPage({ eventId }: { eventId: string }) {
  const event = useEvent(eventId);
  if (!event.data) return <LoadState query={event} />;
  return <EventForm existing={event.data.event} />;
}

function CreatedPage({ eventId }: { eventId: string }) {
  const event = useEvent(eventId);
  const categories = useCategories();
  const isPhone = useIsPhone();
  if (!event.data) return <LoadState query={event} />;
  return (
    <>
      {isPhone && <PhoneChromeHider />}
      <OnPhoneAboveAll isPhone={isPhone}>
        <EventCreatedScreen
          event={event.data.event}
          categories={categories.data}
          isPhone={isPhone}
        />
      </OnPhoneAboveAll>
    </>
  );
}

/**
 * Sur téléphone, le parcours (fixé sur tout l'écran) est posé directement dans `body` : le fondu
 * d'entrée de la page (`animate-in` du gabarit) le décalerait sinon et laisserait voir le pied de page.
 */
function OnPhoneAboveAll({ isPhone, children }: { isPhone: boolean; children: ReactNode }) {
  return isPhone ? createPortal(children, document.body) : children;
}

/** Sur téléphone, le parcours prend tout l'écran : ni navbar en haut, ni barre d'onglets en bas. */
function PhoneChromeHider() {
  useHidePhoneNavbar();
  useHideMobileTabBar(true);
  return null;
}

function EventForm({ existing }: { existing?: PlannedEvent }) {
  const editing = !!existing;
  const scope = existing ? `edit:${existing.id}` : 'new';
  const [params, setParams] = useSearchParams();
  const askedStep = Math.min(RECAP_STEP, Math.max(1, Number(params.get('etape')) || 1));
  // « Modifier » depuis le récapitulatif : « Continuer » y ramène directement.
  const fromRecap = params.get('depuis') === 'recap';
  // Création depuis une fiche prestataire : on l'ajoute à l'événement, puis on revient à la fiche.
  const fromProviderId = params.get('prestataire') ?? '';
  const retour = params.get('retour') ?? '';
  const backTo = retour.startsWith('/prestataires/') ? retour : '';

  const initial = useMemo(
    () => (existing ? flowDraftFromEvent(existing) : emptyEventFlowDraft()),
    [existing],
  );
  const [draft, setDraft] = useState<EventDraft>(() => ({
    ...initial,
    ...loadDraft(scope),
  }));
  const [errors, setErrors] = useState<EventFlowErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // Les prestations décochées / cochées à la main : on ne les remplace plus par la suggestion.
  const draftTouchedGroups = useRef(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isPhone = useIsPhone();
  const keyboardOpen = usePhoneKeyboardOpen(isPhone);
  const categories = useCategories();
  const groups = useMemo(
    () => (categories.data ? categoryGroups(categories.data) : undefined),
    [categories.data],
  );
  const create = useCreateEvent();
  const update = useUpdateEvent(existing?.id ?? '');
  // Modification : si la date change, les tâches de la checklist peuvent suivre.
  const checklist = useEventChecklist(existing?.id ?? '').data;
  const [dateChange, setDateChange] = useState<{
    from: string;
    to: string;
    shift: TaskShift;
  } | null>(null);
  const addProvider = useAddEventProvider();
  const pending = create.isPending || update.isPending || addProvider.isPending;
  const today = todayInParis();
  const keepDate = existing?.date;

  // On ne saute pas une étape incomplète (adresse tapée à la main, rechargement…).
  const step = firstIncompleteStep(askedStep, draft, today, keepDate);
  const type = draft.type as PlannedEventType | '';
  const suggested = useMemo(
    () => (type && categories.data ? suggestedGroups(type, categories.data) : []),
    [type, categories.data],
  );

  useEffect(() => saveDraft(scope, draft), [scope, draft]);

  useEffect(() => {
    if (step !== askedStep)
      setParams((p) => (p.set('etape', String(step)), p), {
        replace: true,
        state: location.state,
      });
  }, [step, askedStep, setParams, location.state]);

  // Création : les prestations pré-cochées selon le type, dès que le catalogue est là.
  useEffect(() => {
    if (!editing && suggested.length && !draft.desiredGroups?.length && !draftTouchedGroups.current)
      setDraft((d) => ({ ...d, desiredGroups: suggested }));
  }, [editing, suggested, draft.desiredGroups]);

  // Le titre de l'étape reçoit le focus quand on change d'étape (lecteurs d'écran, clavier).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    contentRef.current?.querySelector<HTMLElement>('[data-step-title]')?.focus();
    contentRef.current?.scrollTo?.({ top: 0 });
  }, [step]);

  const patch = (changes: Partial<EventDraft>) => {
    setDraft((d) => ({ ...d, ...changes }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(changes)) delete next[key as EventFlowField];
      return next;
    });
  };

  const pickType = (next: PlannedEventType) => {
    const previous = draft.type as PlannedEventType | '';
    const previousSuggestion =
      previous && categories.data ? suggestedGroups(previous, categories.data) : [];
    const changes: Partial<EventDraft> = { type: next };
    // Nom proposé (« Mon mariage »), sauf s'il a été écrit à la main.
    if (!draft.name.trim() || (previous && draft.name === SUGGESTED_EVENT_NAMES[previous]))
      changes.name = SUGGESTED_EVENT_NAMES[next];
    // Prestations : la suggestion du nouveau type, sauf si on les a déjà choisies à la main.
    const current = draft.desiredGroups ?? [];
    if (!current.length || sameSet(current, previousSuggestion)) {
      changes.desiredGroups = categories.data ? suggestedGroups(next, categories.data) : [];
      draftTouchedGroups.current = false;
    }
    patch(changes);
  };

  const toggleGroup = (id: string) => {
    draftTouchedGroups.current = true;
    const current = draft.desiredGroups ?? [];
    patch({
      desiredGroups: current.includes(id) ? current.filter((g) => g !== id) : [...current, id],
    });
  };

  /*
   * Changer d'étape REMPLACE l'adresse (comme l'app, où les étapes ne sont pas des écrans) : le parcours n'occupe
   * qu'une entrée de l'historique, que l'enregistrement remplace à son tour (`exitFlow`). Sinon, le retour depuis
   * « Mon événement » rouvrirait une étape du parcours. Revenir d'une étape : la flèche de l'en-tête (téléphone),
   * « Retour » ou la colonne des étapes (ordinateur). `state` : on garde `OPENED_FROM_PAGE`.
   */
  const goTo = (n: number, options: { fromRecap?: boolean } = {}) => {
    setErrors({});
    setServerError(null);
    setParams(
      (p) => {
        p.set('etape', String(n));
        if (options.fromRecap) p.set('depuis', 'recap');
        else p.delete('depuis');
        return p;
      },
      { replace: true, state: location.state },
    );
  };

  const back = editing ? `/evenements/${existing.id}` : backTo || '/evenements';
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  // Une fois l'événement enregistré, on part sans rien demander.
  const saved = useRef(false);
  /*
   * Quitter le parcours alors qu'il n'est pas terminé (croix, « Annuler la création », un lien de la navbar ou
   * des onglets, le bouton « retour » du navigateur) : confirmation si une réponse a été donnée. Changer
   * d'étape (`?etape=`) reste sur la même page : rien n'est demandé.
   */
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !saved.current && currentLocation.pathname !== nextLocation.pathname,
  );
  // Fermer l'onglet ou recharger : l'avertissement du navigateur (son texte ne se personnalise pas).
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  /*
   * Quitter le parcours (enregistré ou abandonné) sans qu'il reste dans l'historique : ouvert depuis la page où
   * l'on revient (`OPENED_FROM_PAGE`), un pas en arrière ; sinon, la destination remplace le parcours.
   */
  const exitFlow = (to: string) =>
    void (openedFromPage(location.state) && location.key !== 'default'
      ? navigate(-1)
      : navigate(to, { replace: true }));
  const askQuit = () => exitFlow(back);
  const leave = () => {
    clearDraft();
    blocker.proceed?.();
  };

  const stepErrors = step < RECAP_STEP ? validateStep(step, draft, today, keepDate) : {};
  const stepValid = Object.keys(stepErrors).length === 0;
  const reachable = (n: number) => firstIncompleteStep(n, draft, today, keepDate) === n;

  function leaveSaved(name: string) {
    toast({ title: 'Modifications enregistrées', description: `« ${name} » est à jour.` });
    exitFlow(back);
  }

  async function submit() {
    setServerError(null);
    const input = toEventInput(draft);
    try {
      if (existing) {
        await update.mutateAsync(input);
        saved.current = true;
        clearDraft();
        const shift =
          checklist && input.date !== existing.date
            ? planTaskShift(checklist, input.date, today)
            : null;
        // Le message attend la réponse : sur téléphone, il cacherait les boutons de `ShiftTasksPanel`.
        if (shift?.moves.some((m) => !m.done)) {
          setDateChange({ from: existing.date, to: input.date, shift });
        } else leaveSaved(input.name);
        return;
      }
      const created = await create.mutateAsync(input);
      saved.current = true;
      clearDraft();
      if (fromProviderId) {
        await addProvider
          .mutateAsync({ eventId: created.id, providerId: fromProviderId })
          .catch(() => undefined);
        toast({
          title: 'Événement créé',
          description: `Le prestataire a été ajouté à « ${created.name} ».`,
        });
        exitFlow(backTo || `/evenements/${created.id}`);
        return;
      }
      navigate(`/evenements/nouveau?cree=${encodeURIComponent(created.id)}`, { replace: true });
    } catch (error) {
      setServerError(
        error instanceof ApiError ? error.message : 'L’enregistrement a échoué. Réessaie.',
      );
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step >= RECAP_STEP) return void submit();
    if (!stepValid) {
      setErrors(stepErrors);
      const first = Object.keys(stepErrors)[0];
      contentRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    goTo(fromRecap || step === STEP_COUNT ? RECAP_STEP : step + 1);
  }

  const groupList = groups ?? [];
  const summaries = Array.from({ length: RECAP_STEP }, (_, i) =>
    stepSummary(i + 1, draft, groupList),
  );
  const typeLabel = type ? TYPE_WITH_ARTICLE[type] : 'ton événement';
  const ctaLabel =
    step < RECAP_STEP
      ? 'Continuer'
      : editing
        ? 'Enregistrer les modifications'
        : 'Créer mon événement';

  const content = (
    <>
      {step === 1 && <TypeStep value={draft.type} onPick={pickType} error={errors.type} />}
      {step === 2 && <PlaceStep draft={draft} patch={patch} errors={errors} today={today} />}
      {step === 3 && (
        <GuestsStep
          value={draft.guestCount}
          onChange={(guestCount) => patch({ guestCount })}
          error={errors.guestCount}
        />
      )}
      {step === 4 && <BudgetStep draft={draft} patch={patch} error={errors.budgetAmount} />}
      {step === 5 && (
        <GroupsStep
          groups={groups}
          selected={draft.desiredGroups ?? []}
          suggested={suggested}
          typeLabel={typeLabel}
          onToggle={toggleGroup}
          error={errors.desiredGroups}
        />
      )}
      {step === RECAP_STEP && (
        <RecapStep
          draft={draft}
          groups={groupList}
          editing={editing}
          onEdit={(n) => goTo(n, { fromRecap: true })}
          onDescription={(description) => patch({ description })}
        />
      )}
      {serverError && (
        <p role="alert" className="mt-5 flex items-center gap-2 text-sm text-destructive">
          <CircleAlert className="size-4" aria-hidden />
          {serverError}
        </p>
      )}
    </>
  );

  const skip = step === 4 && (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      className="h-[54px] px-[18px] text-base font-extrabold text-muted-foreground"
      onClick={() => {
        patch({ budgetAmount: '' });
        goTo(fromRecap ? RECAP_STEP : 5);
      }}
    >
      Passer
    </Button>
  );
  const next = (
    <Button
      type="submit"
      variant="default"
      size="lg"
      aria-disabled={!stepValid || pending || undefined}
      disabled={pending}
      className={cn(
        'h-[54px] rounded-2xl text-[17px] font-extrabold md:h-[52px] md:rounded-[14px] md:px-8 md:text-base',
        !stepValid && 'bg-border text-muted-foreground hover:bg-border',
      )}
    >
      {ctaLabel}
      {step < RECAP_STEP && <ArrowRight aria-hidden className="md:hidden" />}
    </Button>
  );
  const title = editing ? 'Modifier mon événement' : 'Créer un événement';

  return (
    <>
      <OnPhoneAboveAll isPhone={isPhone}>
        <form
          noValidate
          onSubmit={onSubmit}
          aria-labelledby="flow-title"
          className={cn(
            isPhone
              ? 'fixed inset-0 z-40 flex flex-col bg-background'
              : 'flex min-h-[calc(100dvh-10rem)] rounded-[20px] bg-background',
          )}
        >
          <h1 id="flow-title" className="sr-only">
            {title}
          </h1>
          {isPhone ? (
            <>
              <PhoneChromeHider />
              <PhoneFlowHeader step={step} onBack={() => goTo(step - 1)} onQuit={askQuit} />
              <div ref={contentRef} className="flex-1 overflow-y-auto px-5 py-6">
                {content}
              </div>
              {/* Clavier ouvert : la barre se cache pour laisser la place au champ (la touche « Suivant » du
                  clavier valide l'étape : le bouton reste dans le formulaire, juste masqué). */}
              <div
                data-testid="phone-flow-actions"
                hidden={keyboardOpen}
                className="flex shrink-0 gap-2.5 border-t bg-background px-5 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))] [&>button:last-child]:flex-1"
              >
                {skip}
                {next}
              </div>
            </>
          ) : (
            <>
              <StepsSidebar
                step={step}
                title={editing ? 'Modifier l’événement' : 'Nouvel événement'}
                summaries={summaries}
                reachable={reachable}
                onGo={(n) => goTo(n)}
                onQuit={askQuit}
                quitLabel={editing ? 'Annuler les modifications' : 'Annuler la création'}
              />
              <div ref={contentRef} className="flex flex-1 justify-center px-8">
                <div className="w-full max-w-[680px] pt-10 pb-8">
                  <ProgressBar step={step} className="mb-7" />
                  {content}
                  <div className="mt-8 flex items-center gap-3">
                    {step > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="h-[52px] rounded-[14px] px-[22px] text-base font-extrabold"
                        onClick={() => goTo(step - 1)}
                      >
                        Retour
                      </Button>
                    )}
                    <span className="flex-1" />
                    {skip}
                    {next}
                  </div>
                </div>
              </div>
            </>
          )}
        </form>
      </OnPhoneAboveAll>
      {existing && dateChange && (
        <ShiftTasksPanel
          eventId={existing.id}
          {...dateChange}
          onClose={(moved) => (moved ? exitFlow(back) : leaveSaved(existing.name))}
        />
      )}
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset();
        }}
        icon={LogOut}
        title={editing ? 'Abandonner les modifications ?' : 'Quitter la création ?'}
        description={
          editing
            ? 'Tes changements ne seront pas enregistrés.'
            : 'Ton événement n’est pas encore créé : tes réponses seront perdues.'
        }
        confirmLabel="Quitter"
        onConfirm={leave}
        sheetOnPhone
      />
    </>
  );
}
