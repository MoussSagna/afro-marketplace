import {
  ApiError,
  groupOfCategory,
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CalendarDays, Check, Eye, Megaphone } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet } from '@/components/BottomSheet';
import { Calendar } from '@/components/Calendar';
import { QueryState } from '@/components/QueryState';
import { Button, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay, todayIso } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { FormAlert } from '../../auth/components/FormAlert';
import { FormInput } from '../../auth/components/FormInput';
import { EventBottomBar, EventHeader } from '../EventChrome';
import { EVENT_TYPE_ICONS } from '../eventDisplay';
import { NeedCategoryField } from './NeedCategoryField';
import { needHref } from './needHref';
import { NeedNotFound } from './NeedNotFound';
import { NeedPreview } from './NeedPreview';

/**
 * « Publier un besoin » (/evenements/:id/besoins/nouveau?prestation=<slug>) et « Modifier le besoin »
 * (…/besoins/:needId/modifier), comme sur le site. La date, le lieu et les invités viennent de l'événement :
 * rien à ressaisir. On publie depuis l'aperçu, après avoir vu ce que verront les prestataires.
 */
export function EventNeedFormScreen() {
  const { eventId = '', needId } = useLocalSearchParams<{ eventId: string; needId?: string }>();
  const { t } = useTranslation();
  const details = useEvent(eventId);
  const needs = useEventNeeds(needId ? eventId : '');
  const categories = useCategories();
  const queries = [details, categories, ...(needId ? [needs] : [])];
  const need = needs.data?.find((n) => n.id === needId);
  const loaded = details.data && categories.data && (!needId || needs.data);
  const notFound =
    queries.some((q) => q.error instanceof ApiError && q.error.status === 404) ||
    // Un besoin fermé ne se modifie plus.
    (loaded && needId && need?.status !== 'open');

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <EventHeader
        title={t(needId ? 'events.needs.form.editTitle' : 'events.needs.publish')}
        fallback={{ pathname: '/evenements/[eventId]', params: { eventId } }}
      />
      {notFound ? (
        <NeedNotFound />
      ) : (
        <QueryState
          isPending={queries.some((q) => q.isPending)}
          isError={queries.some((q) => q.isError)}
          onRetry={() => queries.forEach((q) => void q.refetch())}
          loadingLabel={t('events.detail.loading')}
        >
          {details.data && categories.data ? (
            <NeedForm event={details.data.event} categories={categories.data} need={need} />
          ) : null}
        </QueryState>
      )}
    </SafeAreaView>
  );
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
  const { prestation } = useLocalSearchParams<{ prestation?: string }>();
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { fieldError, apiError } = useErrorText();
  const colors = useThemeColors();
  const router = useRouter();
  const today = todayIso();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pickingDate, setPickingDate] = useState(false);

  // `?prestation=` : une famille (« À trouver ») ou une sous-catégorie.
  const asked = categories.find((c) => c.slug === prestation);
  const { control, setValue, setError, clearErrors, trigger, handleSubmit, formState } = useForm<
    NeedFormValues,
    unknown,
    EventNeedInput
  >({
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
  const values = useWatch({ control }) as NeedFormValues;
  const create = useCreateEventNeed(event);
  const update = useUpdateEventNeed(event);
  const { errors, isSubmitting } = formState;
  const hasFieldError = Object.keys(errors).some((name) => name !== 'root');

  if (event.date < today) {
    return (
      <View className="gap-4 px-5 pt-2">
        <Text tone="muted">{t('events.needs.form.past')}</Text>
        <Button variant="outline" size="md" onPress={() => router.back()}>
          {t('events.needs.form.backToEvent')}
        </Button>
      </View>
    );
  }

  async function openPreview() {
    clearErrors('root');
    if (await trigger()) setPreviewOpen(true);
  }

  const submit = handleSubmit(async (input) => {
    let saved: EventNeedSummary;
    try {
      saved = need
        ? await update.mutateAsync({ needId: need.id, input })
        : await create.mutateAsync(input);
    } catch (error) {
      setError('root', { message: apiError(error) });
      return;
    }
    setPreviewOpen(false);
    toast(
      need
        ? { title: t('events.needs.form.saved') }
        : {
            title: t('events.needs.form.published'),
            description: t('events.needs.form.publishedHint'),
            action: {
              label: t('events.needs.form.see'),
              onPress: () => router.push(needHref(event.id, saved.id)),
            },
          },
    );
    // Ouvert depuis « Mon événement » ou le besoin : on y revient. Lien direct : l'événement.
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/evenements/[eventId]', params: { eventId: event.id } });
  });

  const TypeIcon = EVENT_TYPE_ICONS[event.type];
  const deadlineError = fieldError(errors.closesOn?.message);
  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 pb-8 pt-1"
      >
        <Text size="sm" tone="muted">
          {t('events.needs.form.subtitle')}
        </Text>
        <View className="flex-row items-center gap-3 rounded-2xl bg-muted px-4 py-3">
          <TypeIcon size={20} color={colors.primary} />
          <View className="flex-1">
            <Text weight="bold" numberOfLines={1}>
              {event.name}
            </Text>
            <Text size="sm" tone="muted">
              {[
                eventDay(event.date, locale),
                event.city,
                t('events.guests', { count: event.guestCount }),
              ].join(' · ')}
            </Text>
          </View>
        </View>

        <NeedCategoryField
          categories={categories}
          value={values.categoryId}
          onChange={(categoryId) =>
            setValue('categoryId', categoryId, { shouldValidate: categoryId !== '' })
          }
          initialGroupId={asked && groupOfCategory(asked.id, categories)?.id}
          locked={!!need && need.proposalCount > 0}
          error={fieldError(errors.categoryId?.message)}
        />
        <FormInput
          control={control}
          name="title"
          label={t('events.needs.form.titleField')}
          placeholder={t('events.needs.form.titlePlaceholder')}
          maxLength={80}
        />
        <FormInput
          control={control}
          name="description"
          label={t('events.needs.form.description')}
          placeholder={t('events.needs.form.descriptionPlaceholder')}
          multiline
          maxLength={1000}
          className="min-h-[120px]"
          textAlignVertical="top"
        />
        <View className="flex-row gap-3">
          {(['budgetMin', 'budgetMax'] as const).map((name) => (
            <FormInput
              key={name}
              control={control}
              name={name}
              label={t(`events.needs.form.${name}`)}
              placeholder={t('events.needs.form.optional')}
              keyboardType="decimal-pad"
              containerClassName="flex-1"
            />
          ))}
        </View>
        <View className="flex-row items-center gap-4">
          <View className="flex-1">
            <Text weight="semibold">{t('events.needs.form.showBudget')}</Text>
            <Text size="sm" tone="muted">
              {t('events.needs.form.showBudgetHint')}
            </Text>
          </View>
          <Switch
            accessibilityLabel={t('events.needs.form.showBudget')}
            value={values.showBudget}
            onValueChange={(on) => setValue('showBudget', on)}
            trackColor={{ true: colors.primary, false: colors.input }}
          />
        </View>
        <View className="gap-1.5">
          <Text size="xs" weight="semibold">
            {t('events.needs.form.deadline')}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t('events.needs.form.deadline')} ${eventDay(values.closesOn, locale)}`}
            onPress={() => setPickingDate(true)}
            className="min-h-[48px] flex-row items-center gap-2.5 rounded-md border border-input bg-card px-3.5 active:opacity-80"
          >
            <CalendarDays size={18} color={colors['muted-foreground']} />
            <Text>{eventDay(values.closesOn, locale)}</Text>
          </Pressable>
          {deadlineError ? (
            <Text
              size="caption"
              weight="medium"
              tone="destructive"
              accessibilityLiveRegion="polite"
            >
              {deadlineError}
            </Text>
          ) : null}
        </View>
        {/* Près du bouton : le champ en erreur peut être plus haut, hors de l'écran. */}
        {hasFieldError ? (
          <Text size="sm" tone="destructive" accessibilityRole="alert">
            {t('events.guestList.checkFields')}
          </Text>
        ) : null}
      </ScrollView>

      <EventBottomBar>
        <Button
          fullWidth
          onPress={() => void openPreview()}
          icon={<Eye size={18} color={colors['cta-foreground']} />}
        >
          {t('events.needs.form.preview')}
        </Button>
      </EventBottomBar>

      <BottomSheet
        visible={pickingDate}
        onClose={() => setPickingDate(false)}
        title={t('events.needs.form.deadlineTitle')}
        closeLabel={t('events.needs.form.close')}
      >
        <Calendar
          value={values.closesOn}
          firstDay={today}
          lastDay={event.date}
          onChange={(day) => {
            setValue('closesOn', day, { shouldValidate: true });
            setPickingDate(false);
          }}
        />
      </BottomSheet>

      <BottomSheet
        visible={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={t('events.needs.preview.title')}
        closeLabel={t('events.needs.form.close')}
        footer={
          <View className="gap-2.5">
            <FormAlert message={errors.root?.message} />
            <Button
              fullWidth
              loading={isSubmitting}
              onPress={() => void submit()}
              icon={
                need ? (
                  <Check size={18} color={colors['cta-foreground']} />
                ) : (
                  <Megaphone size={18} color={colors['cta-foreground']} />
                )
              }
            >
              {t(need ? 'events.needs.form.save' : 'events.needs.form.submit')}
            </Button>
            {need ? null : (
              <Text size="sm" tone="muted" className="text-center">
                {t('events.needs.form.free')}
              </Text>
            )}
          </View>
        }
      >
        <NeedPreview
          event={event}
          values={values}
          category={categories.find((c) => c.id === values.categoryId)}
        />
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}
