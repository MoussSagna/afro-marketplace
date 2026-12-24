import { formatPrice, type QuoteRequest } from '@afro/common';
import {
  CalendarCheck,
  ChevronRight,
  FileText,
  ReceiptText,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { requestStatus } from '../requestStatus';

/**
 * Le bandeau sous l'en-tête du fil, côté prestataire : où en est la demande, et l'action utile (« Faire un devis »
 * si elle est à traiter, sinon « Voir la demande »).
 */
export function RequestStatusStrip({
  request,
  quoteAmount,
  onMakeQuote,
  onSeeRequest,
}: {
  request: QuoteRequest;
  /** Le montant du dernier devis, en centimes. */
  quoteAmount?: number;
  onMakeQuote(): void;
  onSeeRequest(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const price = quoteAmount === undefined ? undefined : formatPrice(quoteAmount, locale);
  const details = [
    t(`eventTypes.${request.eventType}`),
    request.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  const strip = (): {
    title: string;
    detail: string;
    icon: LucideIcon;
    background: string;
    color: string;
  } => {
    const neutral = { detail: details, icon: FileText };
    switch (request.status) {
      case 'pending':
        return {
          ...neutral,
          title: t('messages.strip.pending'),
          background: 'bg-warning-muted',
          color: colors.warning,
        };
      case 'quoted':
        return {
          title: price ? t('messages.strip.quoted', { price }) : t('requestStatus.quoteSent'),
          detail: details,
          icon: ReceiptText,
          background: 'bg-accent',
          color: colors['accent-foreground'],
        };
      case 'accepted':
        return {
          title: t('messages.strip.accepted'),
          detail: price ? t('messages.strip.quote', { price }) : details,
          icon: CalendarCheck,
          background: 'bg-success-muted',
          color: colors.success,
        };
      default:
        return {
          ...neutral,
          title: requestStatus(request, 'provider').label,
          background: 'bg-muted',
          color: colors['muted-foreground'],
        };
    }
  };
  const { title, detail, icon: Icon, background, color } = strip();

  return (
    <View
      testID="request-status-strip"
      className="mx-3 mt-2.5 flex-row items-center gap-2.5 rounded-2xl border border-border bg-card px-2.5 py-2"
    >
      <View className={cn('h-9 w-9 items-center justify-center rounded-xl', background)}>
        <Icon size={18} color={color} />
      </View>
      <View className="min-w-0 flex-1">
        <Text size="sm" weight="bold" numberOfLines={1}>
          {title}
        </Text>
        <Text size="xs" tone="muted" numberOfLines={1}>
          {detail}
        </Text>
      </View>
      {request.status === 'pending' ? (
        <Button variant="primary" size="md" className="px-4" onPress={onMakeQuote}>
          {t('proRequests.makeQuote')}
        </Button>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={onSeeRequest}
          className="min-h-touch flex-row items-center gap-0.5 active:opacity-70"
        >
          <Text size="sm" weight="bold" tone="primary">
            {t('messages.seeRequest')}
          </Text>
          <ChevronRight size={16} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}
