import { useAcknowledgeWarning, useMyWarnings } from '@afro/common';
import { TriangleAlert } from 'lucide-react-native';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { dayAndTime } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { useThemeColors } from '@/theme/useTheme';

/**
 * Un avertissement de l'équipe, comme `TeamWarningDialog` du site : sur n'importe quel écran, il reste affiché
 * tant que la personne n'a pas touché « J'ai compris ». S'il y en a plusieurs, ils passent l'un après l'autre,
 * du plus ancien au plus récent. Monté une fois, à la racine (app/_layout.tsx).
 */
export function TeamWarning() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const user = useSessionStore((s) => s.user);
  // Un admin n'est jamais averti : on ne lui pose pas la question.
  const enabled = user !== null && !user.isAdmin;
  const { data, refetch } = useMyWarnings(enabled);
  const acknowledge = useAcknowledgeWarning();
  const warning = enabled ? data?.[0] : undefined;

  // Une app reste souvent ouverte des jours en arrière-plan : on redemande quand elle revient à l'écran.
  useEffect(() => {
    if (!enabled) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refetch();
    });
    return () => subscription.remove();
  }, [enabled, refetch]);

  return (
    <BottomSheet visible={warning !== undefined} locked title={t('teamWarning.title')}>
      {warning ? (
        <>
          <View className="flex-row gap-3 rounded-2xl bg-warning-muted p-4">
            <TriangleAlert size={22} color={colors.warning} />
            <View className="flex-1 gap-2">
              <Text>{warning.message}</Text>
              <Text size="sm" tone="muted">
                {dayAndTime(warning.createdAt, locale)}
              </Text>
            </View>
          </View>
          {acknowledge.isError ? (
            <Text size="sm" tone="destructive" accessibilityRole="alert">
              {t('teamWarning.error')}
            </Text>
          ) : null}
          <Button
            fullWidth
            loading={acknowledge.isPending}
            onPress={() => acknowledge.mutate(warning.id)}
          >
            {t('teamWarning.acknowledge')}
          </Button>
        </>
      ) : null}
    </BottomSheet>
  );
}
