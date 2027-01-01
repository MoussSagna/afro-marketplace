import {
  acceptQuoteInputSchema,
  cancellationDeadlines,
  computeDepositAmount,
  formatPrice,
  otherProviderChosenMessage,
  projectQuote,
  useAcceptQuote,
  useDeclineOtherQuotes,
  useProvider,
  type Category,
  type CompareColumn,
} from '@afro/common';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Heading, Input, Photo, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { longDay } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { toast } from '@/stores/toasts';
import type { CompareContext } from './CompareRows';
import { useCompareText } from './useCompareText';

/**
 * Accepter un devis depuis le comparateur, puis proposer de refuser les autres : un seul panneau du bas, dont le
 * contenu change (deux panneaux qui se croisent se gêneraient). Impossible à fermer pendant un envoi.
 */
export function AcceptQuoteSheet({
  column,
  warning,
  category,
  others,
  ctx,
  onClose,
  onAccepted,
  onDone,
}: {
  /** Le devis à accepter. */
  column: CompareColumn | null;
  /** Le prestataire réservé, quand on propose de prévenir les autres. */
  warning: { bookedName: string } | null;
  category: Category;
  others: CompareColumn[];
  ctx: CompareContext;
  onClose(): void;
  onAccepted(column: CompareColumn): void;
  /** Les autres sont refusés, ou « Plus tard ». */
  onDone(): void;
}) {
  const { t } = useTranslation();
  const accept = useAcceptQuote(column?.quote.id ?? '');
  const decline = useDeclineOtherQuotes();
  const warn = !column && warning && others.length > 0 ? warning : null;

  function done() {
    decline.reset();
    onDone();
  }

  function close() {
    if (!column) return done();
    accept.reset();
    onClose();
  }

  return (
    <BottomSheet
      visible={!!column || !!warn}
      onClose={close}
      locked={accept.isPending || decline.isPending}
      title={
        warn
          ? t('events.compare.warnTitle', { name: warn.bookedName })
          : t('events.compare.acceptTitle', { name: column?.entry.provider.displayName ?? '' })
      }
      closeLabel={t('events.compare.close')}
    >
      {column ? (
        <AcceptForm
          key={column.quote.id}
          column={column}
          ctx={ctx}
          accept={accept}
          onClose={close}
          onAccepted={() => onAccepted(column)}
        />
      ) : warn ? (
        <WarnOthers category={category} others={others} decline={decline} onDone={done} />
      ) : null}
    </BottomSheet>
  );
}

/** Ce que l'on paie, ce qui reste au budget, l'adresse et les conditions d'annulation en dates. */
function AcceptForm({
  column,
  ctx,
  accept,
  onClose,
  onAccepted,
}: {
  column: CompareColumn;
  ctx: CompareContext;
  accept: ReturnType<typeof useAcceptQuote>;
  onClose(): void;
  onAccepted(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { fieldError, apiError } = useErrorText();
  const { margin, refund } = useCompareText();
  const { entry, quote, request } = column;
  const profile = useProvider(entry.provider.slug);
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string>();
  // Figé à l'ouverture : une fois le devis accepté, le budget rechargé le compterait deux fois.
  const [{ postMargin, remaining }] = useState(() =>
    projectQuote(ctx.summary, ctx.post ?? { planned: null, committed: 0 }, quote.totalAmount),
  );
  const deadlines =
    profile.data &&
    cancellationDeadlines(profile.data.profile.cancellationPolicy, request.eventDate, ctx.today);
  const guests = request.guestCount ?? ctx.event.guestCount;

  function submit() {
    const parsed = acceptQuoteInputSchema.safeParse({ eventAddress: address });
    setError(parsed.success ? undefined : parsed.error.issues[0]?.message);
    if (parsed.success) accept.mutate(parsed.data, { onSuccess: onAccepted });
  }

  return (
    <>
      <Text size="sm" tone="muted">
        {`${longDay(request.eventDate, locale)}, ${t('events.guests', { count: guests })}`}
      </Text>
      <View className="gap-2 rounded-2xl bg-muted p-3.5">
        <Line
          label={t('events.compare.acceptTotal')}
          value={formatPrice(quote.totalAmount, locale)}
        />
        <Line
          label={t('events.compare.acceptDeposit')}
          value={formatPrice(computeDepositAmount(quote.totalAmount, quote.depositRate), locale)}
        />
        {ctx.postName && postMargin !== null ? (
          <Line
            label={t('events.compare.budgetPost', { name: ctx.postName })}
            value={margin(postMargin)}
            tone={postMargin < 0 ? 'destructive' : 'success'}
          />
        ) : null}
        {remaining !== null && remaining < 0 ? (
          <Line
            label={t('events.compare.acceptBudget')}
            value={margin(remaining)}
            tone="destructive"
          />
        ) : null}
      </View>
      <Input
        label={t('acceptQuote.address')}
        placeholder={t('acceptQuote.addressPlaceholder')}
        value={address}
        onChangeText={setAddress}
        autoComplete="street-address"
        textContentType="fullStreetAddress"
        hint={t('acceptQuote.addressHint')}
        error={fieldError(error)}
      />
      <View className="gap-0.5">
        <Heading level={3}>{t('events.compare.ifCancelled')}</Heading>
        <Text size="sm" tone="muted">
          {deadlines
            ? deadlines.length > 0
              ? t('events.compare.refundThenNothing', { refund: refund(deadlines) })
              : refund(deadlines)
            : t(profile.isError ? 'events.compare.policyError' : 'events.compare.policyLoading')}
        </Text>
      </View>
      {accept.isError ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {apiError(accept.error)}
        </Text>
      ) : null}
      <View className="gap-2">
        {/* On n'engage personne sans lui avoir montré les conditions d'annulation. */}
        <Button fullWidth disabled={!deadlines} loading={accept.isPending} onPress={submit}>
          {t('events.compare.confirm')}
        </Button>
        <Button variant="ghost" fullWidth disabled={accept.isPending} onPress={onClose}>
          {t('events.compare.cancel')}
        </Button>
      </View>
    </>
  );
}

/** Un prestataire vient d'être réservé : proposer de refuser les autres devis. Jamais automatique. */
function WarnOthers({
  category,
  others,
  decline,
  onDone,
}: {
  category: Category;
  others: CompareColumn[];
  decline: ReturnType<typeof useDeclineOtherQuotes>;
  onDone(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const { warnQuestion } = useCompareText();
  const firstName =
    useSessionStore((s) => s.user?.firstName) ?? t('events.compare.warnFallbackName');
  const count = others.length;

  return (
    <>
      <Text weight="bold">{warnQuestion(category, count)}</Text>
      {others.map(({ entry: { provider }, quote }) => (
        <View key={provider.id} accessible className="flex-row items-center gap-3">
          <Photo uri={provider.coverUrl} className="h-12 w-12 rounded-xl" />
          <View className="flex-1">
            <Text weight="bold">{provider.displayName}</Text>
            <Text size="sm" tone="muted">
              {t('events.compare.warnQuote', { amount: formatPrice(quote.totalAmount, locale) })}
            </Text>
          </View>
        </View>
      ))}
      <View className="rounded-2xl bg-muted p-3.5">
        <Text size="sm" tone="muted">
          {/* Le message part en français, quelle que soit la langue de l'app : on montre le vrai texte. */}
          {t('events.compare.warnMessage', {
            count,
            message: otherProviderChosenMessage(firstName),
          })}
        </Text>
      </View>
      {decline.isError ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {apiError(decline.error)}
        </Text>
      ) : null}
      <View className="gap-2">
        <Button
          fullWidth
          loading={decline.isPending}
          onPress={() =>
            decline.mutate(
              others.map((c) => c.quote.id),
              {
                onSuccess: () => {
                  toast({ title: t('events.compare.declinedMany', { count }) });
                  onDone();
                },
              },
            )
          }
        >
          {t('events.compare.warnConfirm', { count })}
        </Button>
        <Button variant="ghost" fullWidth disabled={decline.isPending} onPress={onDone}>
          {t('events.compare.warnLater')}
        </Button>
      </View>
    </>
  );
}

function Line({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'destructive';
}) {
  return (
    <View
      accessible
      accessibilityLabel={`${label} : ${value}`}
      className="flex-row justify-between gap-3"
    >
      <Text size="sm" className="flex-1">
        {label}
      </Text>
      <Text size="sm" weight="bold" tone={tone}>
        {value}
      </Text>
    </View>
  );
}
