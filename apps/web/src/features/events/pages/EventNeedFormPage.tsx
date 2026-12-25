import {
  ApiError,
  initialNeedForm,
  needFormSchema,
  useCategories,
  useCreateEventNeed,
  useEvent,
  useEventNeeds,
  useUpdateEventNeed,
  type Category,
  type EventNeedInput,
  type EventNeedSummary,
  type NeedFormValues,
  type PlannedEvent,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Check, Eye, Loader2, Megaphone, X } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { usePhonePageHeader } from '@/components/layout/usePhonePageHeader';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from '@/stores/toasts';
import { NeedCategoryField } from '../components/needs/NeedCategoryField';
import { NeedPreview } from '../components/needs/NeedPreview';
import {
  EVENT_TYPE_ICONS,
  formatEventDay,
  openedFromPage,
  plural,
  todayInParis,
} from '../lib/eventDisplay';
import { groupOfCategory, needUrl } from '../lib/needDisplay';

const LABEL = 'text-[15px] font-extrabold';
const FIELD = 'h-12 rounded-xl bg-card text-base md:text-base';

/**
 * « Publier un besoin » (`/evenements/:eventId/besoins/nouveau?prestation=<slug>`) et « Modifier le besoin »
 * (`…/besoins/:needId/modifier`). La date, le lieu et les invités viennent de l'événement : rien à ressaisir.
 */
export function EventNeedFormPage() {
  const { eventId = '', needId } = useParams();
  const details = useEvent(eventId);
  const needs = useEventNeeds(needId ? eventId : '');
  const categories = useCategories();
  usePageMeta(needId ? 'Modifier le besoin' : 'Publier un besoin');

  const queries = [details, categories, ...(needId ? [needs] : [])];
  const failed = queries.find((q) => q.isError);
  if (failed) {
    if (failed.error instanceof ApiError && failed.error.status === 404) return <NotFoundPage />;
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger cette page. Réessaie dans un instant.
      </p>
    );
  }
  if (!details.data || !categories.data || (needId && !needs.data)) {
    return <Skeleton className="h-96 rounded-2xl" role="status" aria-label="Chargement" />;
  }

  const need = needs.data?.find((n) => n.id === needId);
  // Un besoin fermé ne se modifie plus.
  if (needId && need?.status !== 'open') return <NotFoundPage />;
  return <NeedForm event={details.data.event} categories={categories.data} need={need} />;
}

function NeedForm({
  event,
  categories,
  need,
}: {
  event: PlannedEvent;
  categories: Category[];
  /** Le besoin à modifier (absent : on en publie un nouveau). */
  need?: EventNeedSummary;
}) {
  const today = todayInParis();
  const eventUrl = `/evenements/${event.id}?onglet=prestataires`;
  const backTo = need ? needUrl(event.id, need.id) : eventUrl;
  const title = need ? 'Modifier le besoin' : 'Publier un besoin';
  const backLabel = need ? 'Retour au besoin' : 'Retour à l’événement';
  const { isPhone, header, titleRef } = usePhonePageHeader({ title, backTo, backLabel });
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [previewOpen, setPreviewOpen] = useState(false);

  // `?prestation=` : une famille (« À trouver ») ou une sous-catégorie (la recherche).
  const asked = categories.find((c) => c.slug === params.get('prestation'));
  const form = useForm<NeedFormValues, unknown, EventNeedInput>({
    resolver: zodResolver(
      needFormSchema({ today, eventDate: event.date, savedDeadline: need?.closesOn }),
    ),
    defaultValues: initialNeedForm({
      today,
      eventDate: event.date,
      categoryId: asked?.parentId ? asked.id : undefined,
      need,
    }),
  });
  const values = useWatch({ control: form.control }) as NeedFormValues;
  const create = useCreateEventNeed(event);
  const update = useUpdateEventNeed(event);
  const { isSubmitting, errors } = form.formState;

  const submit = form.handleSubmit(async (input) => {
    let saved: EventNeedSummary;
    try {
      saved = need
        ? await update.mutateAsync({ needId: need.id, input })
        : await create.mutateAsync(input);
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'Ton besoin n’a pas pu être enregistré. Vérifie ta connexion et réessaie.',
      });
      return;
    }
    toast(
      need
        ? { title: 'Besoin modifié' }
        : {
            title: 'Ton besoin est en ligne',
            description:
              'Seuls les prestataires concernés le voient. Leurs propositions arriveront dans ton événement.',
            action: {
              label: 'Voir mon besoin',
              onClick: () => void navigate(needUrl(event.id, saved.id)),
            },
          },
    );
    // Ouvert depuis « Mon événement » ou le besoin : on y revient sans l'ajouter une seconde fois à l'historique.
    if (openedFromPage(location.state)) void navigate(-1);
    else void navigate(backTo, { replace: true });
  });

  if (event.date < today) {
    return (
      <section aria-labelledby="need-form-title" className="flex flex-col gap-4">
        {header}
        <h1 ref={titleRef} id="need-form-title" className="text-[26px] font-bold sm:text-4xl">
          {title}
        </h1>
        <p className="text-muted-foreground">
          Cet événement est passé : tu ne peux plus publier de besoin.
        </p>
        <Button asChild variant="outline" className="h-11 w-fit rounded-full px-5">
          <Link to={eventUrl}>Retour à l’événement</Link>
        </Button>
      </section>
    );
  }

  const TypeIcon = EVENT_TYPE_ICONS[event.type];
  const preview = (
    <NeedPreview
      event={event}
      values={values}
      categoryName={categories.find((c) => c.id === values.categoryId)?.name}
    />
  );
  /** Le bouton qui publie, avec l'erreur du serveur : dans la colonne de droite, ou dans le panneau du téléphone. */
  const publish = (
    <div className="flex flex-col gap-3">
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button
        type="button"
        variant="cta"
        disabled={isSubmitting}
        onClick={() => void submit()}
        className="h-[52px] w-full rounded-full text-base font-bold"
      >
        {isSubmitting ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : need ? (
          <Check aria-hidden />
        ) : (
          <Megaphone aria-hidden />
        )}
        {need ? 'Enregistrer' : 'Publier mon besoin'}
      </Button>
      {!need && (
        <p className="text-center text-sm text-muted-foreground">
          Gratuit et sans engagement. Tu peux le fermer quand tu veux.
        </p>
      )}
    </div>
  );

  async function openPreview() {
    form.clearErrors('root');
    if (await form.trigger(undefined, { shouldFocus: true })) setPreviewOpen(true);
  }

  return (
    <section aria-labelledby="need-form-title" className="flex flex-col gap-5">
      {header}
      {!isPhone && (
        <Link
          to={backTo}
          className="flex min-h-11 w-fit items-center gap-1.5 text-[15px] font-extrabold text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {backLabel}
        </Link>
      )}
      <header>
        <h1
          ref={titleRef}
          id="need-form-title"
          className="text-[26px] leading-tight font-bold sm:text-4xl"
        >
          {title}
        </h1>
        <p className="mt-1 text-[15px] text-muted-foreground sm:text-base">
          Décris ce que tu cherches : les prestataires de ta région te font une proposition.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Form {...form}>
          <form
            noValidate
            aria-labelledby="need-form-title"
            // Entrée dans un champ : l'aperçu sur téléphone (on publie depuis le panneau), l'envoi ailleurs.
            onSubmit={(e) => {
              e.preventDefault();
              void (isPhone ? openPreview() : submit());
            }}
            className="flex min-w-0 flex-col gap-5 md:rounded-[20px] md:bg-card md:p-6 md:shadow-card"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-muted px-4 py-3">
              <TypeIcon className="size-5 shrink-0 text-primary" aria-hidden />
              <p className="min-w-0 text-sm text-muted-foreground">
                <b className="block truncate text-[15px] text-foreground">{event.name}</b>
                {formatEventDay(event.date)} · {event.city} · {plural(event.guestCount, 'invité')}
              </p>
            </div>

            <NeedCategoryField
              categories={categories}
              value={values.categoryId}
              onChange={(categoryId) =>
                form.setValue('categoryId', categoryId, {
                  shouldDirty: true,
                  shouldValidate: categoryId !== '',
                })
              }
              initialGroupId={asked && groupOfCategory(asked.id, categories)?.id}
              locked={!!need && need.proposalCount > 0}
              error={errors.categoryId?.message}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={LABEL}>Titre</FormLabel>
                  <FormControl>
                    <Input
                      maxLength={80}
                      placeholder="Ex. DJ afro pour notre soirée"
                      className={FIELD}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={LABEL}>Décris ton besoin</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={5}
                      maxLength={1000}
                      placeholder="L’ambiance, les horaires, ce que la salle fournit ou non…"
                      className="rounded-xl bg-card text-base md:text-base"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 items-start gap-3">
              {(['budgetMin', 'budgetMax'] as const).map((name) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={LABEL}>
                        {name === 'budgetMin' ? 'Budget de (€)' : 'à (€)'}
                      </FormLabel>
                      <FormControl>
                        <Input
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder="Facultatif"
                          aria-label={
                            name === 'budgetMin' ? 'Budget minimum (€)' : 'Budget maximum (€)'
                          }
                          className={FIELD}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-4">
              <label htmlFor="need-show-budget" className="flex-1">
                <span className="block text-[15px] font-extrabold">
                  Montrer le budget aux prestataires
                </span>
                <span className="text-sm text-muted-foreground">
                  Tu reçois des propositions plus justes.
                </span>
              </label>
              <Switch
                id="need-show-budget"
                aria-label="Montrer le budget aux prestataires"
                checked={values.showBudget}
                onCheckedChange={(on) => form.setValue('showBudget', on, { shouldDirty: true })}
              />
            </div>

            <FormField
              control={form.control}
              name="closesOn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={LABEL}>Recevoir des propositions jusqu’au</FormLabel>
                  <FormControl>
                    <Input type="date" min={today} max={event.date} className={FIELD} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>

        {!isPhone && (
          <aside
            aria-labelledby="need-preview-title"
            className="flex flex-col gap-4 rounded-[20px] bg-card p-5 shadow-card lg:sticky lg:top-24"
          >
            <h2
              id="need-preview-title"
              className="flex items-center justify-between font-sans text-lg font-extrabold"
            >
              Ce que verront les prestataires
              <Eye className="size-5 text-muted-foreground" aria-hidden />
            </h2>
            {preview}
            {publish}
          </aside>
        )}
      </div>

      {isPhone && (
        <>
          {createPortal(
            <div
              data-phone-action-bar
              className="fixed inset-x-0 bottom-0 z-30 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
            >
              <Button
                type="button"
                variant="cta"
                className="h-12 w-full rounded-full text-base font-bold"
                onClick={() => void openPreview()}
              >
                <Eye aria-hidden />
                Voir l’aperçu
              </Button>
            </div>,
            document.body,
          )}
          <Drawer open={previewOpen} onOpenChange={setPreviewOpen}>
            <DrawerContent className="h-auto max-h-[92dvh]">
              <div className="flex flex-col gap-4 overflow-y-auto px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <div className="flex items-center justify-between gap-3">
                  <DrawerTitle className="font-extrabold">
                    Ce que verront les prestataires
                  </DrawerTitle>
                  <DrawerClose asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-11 rounded-full"
                      aria-label="Fermer l’aperçu"
                    >
                      <X aria-hidden />
                    </Button>
                  </DrawerClose>
                </div>
                <DrawerDescription className="sr-only">
                  Vérifie ton besoin avant de l’envoyer.
                </DrawerDescription>
                {preview}
                {publish}
              </div>
            </DrawerContent>
          </Drawer>
        </>
      )}
    </section>
  );
}
