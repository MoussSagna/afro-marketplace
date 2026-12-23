import { useCreateReport } from '@afro/common';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Input, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/** Les motifs proposés pour un profil (« Faux avis » sert aux avis, pas aux profils). */
const PROFILE_REPORT_REASONS = ['fraud', 'inappropriate', 'spam', 'other'] as const;
type Reason = (typeof PROFILE_REPORT_REASONS)[number];

type ReportSheetProps = {
  visible: boolean;
  providerId: string;
  onClose(): void;
  /** Appelé quand le signalement est bien parti. */
  onSent(): void;
};

/**
 * « Signaler ce profil » (P5) : un motif, des détails si on veut, puis « Envoyer ».
 * Le signalement arrive chez l'admin (A3, sur le site).
 */
export function ReportSheet({ visible, providerId, onClose, onSent }: ReportSheetProps) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const report = useCreateReport();
  const [reason, setReason] = useState<Reason | null>(null);
  const [details, setDetails] = useState('');
  // Le panneau repart à neuf à chaque ouverture.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setReason(null);
      setDetails('');
    }
  }

  const send = () => {
    if (!reason) return;
    report.mutate(
      {
        targetType: 'provider',
        targetId: providerId,
        reason,
        details: details.trim() || undefined,
      },
      { onSuccess: onSent },
    );
  };

  const close = () => {
    // Une erreur affichée ne doit pas revenir à la prochaine ouverture.
    report.reset();
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={close}
      title={t('profile.reportTitle')}
      closeLabel={t('common.close')}
      footer={
        <Button fullWidth disabled={!reason} loading={report.isPending} onPress={send}>
          {t('profile.reportSend')}
        </Button>
      }
    >
      <Text size="sm" tone="muted">
        {t('profile.reportHint')}
      </Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('profile.reportReason')}
        className="gap-2"
      >
        {PROFILE_REPORT_REASONS.map((value) => {
          const on = reason === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setReason(value)}
              className={cn(
                'flex-row items-center justify-between rounded-2xl border px-4 py-3.5',
                on ? 'border-primary bg-secondary' : 'border-border bg-card',
              )}
            >
              <Text size="sm" weight={on ? 'bold' : 'medium'}>
                {t(`profile.reportReasons.${value}`)}
              </Text>
              {on ? <Check size={18} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Input
        label={t('profile.reportDetails')}
        value={details}
        onChangeText={setDetails}
        multiline
        maxLength={1000}
      />
      {report.isError ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {apiError(report.error)}
        </Text>
      ) : null}
    </BottomSheet>
  );
}
