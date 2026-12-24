import { CircleAlert, CircleCheck, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { useToastStore } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { TAB_BAR_SPACE } from '@/features/navigation/GlassTabBar';

/**
 * Affiche le toast en cours, au-dessus de la barre d'onglets (maquette : « Événement supprimé »).
 * Monté une fois, à la racine (app/_layout.tsx). Lu par les lecteurs d'écran : TalkBack grâce à la région
 * « polite » (Android seulement), VoiceOver par une annonce.
 */
export function Toaster() {
  const toast = useToastStore((s) => s.toasts[0]);
  const dismiss = useToastStore((s) => s.dismiss);
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { t } = useTranslation();
  const spoken = toast ? [toast.title, toast.description].filter(Boolean).join('. ') : '';
  const id = toast?.id;
  useEffect(() => {
    // `queue` : après ce que VoiceOver est en train de lire (le bouton touché), sans le couper.
    if (spoken && Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibilityWithOptions(spoken, { queue: true });
    }
  }, [id, spoken]);
  if (!toast) return null;
  const Icon = toast.tone === 'info' ? CircleAlert : CircleCheck;
  return (
    <Animated.View
      // Un toast qui en suit un autre arrive à son tour, au lieu de changer de texte sur place.
      key={toast.id}
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(160)}
      pointerEvents="box-none"
      className="absolute inset-x-4"
      style={{ bottom: insets.bottom + TAB_BAR_SPACE - 30 }}
    >
      <View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        testID="toast"
        className="flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3"
        style={{ boxShadow: '0 10px 30px rgba(43, 26, 18, 0.18)' }}
      >
        <View
          className={
            toast.tone === 'info'
              ? 'h-9 w-9 items-center justify-center rounded-full bg-warning-muted'
              : 'h-9 w-9 items-center justify-center rounded-full bg-success'
          }
        >
          <Icon size={20} color={toast.tone === 'info' ? colors.warning : '#FFFFFF'} />
        </View>
        <View className="flex-1">
          <Text weight="bold">{toast.title}</Text>
          {toast.description ? (
            <Text size="sm" tone="muted">
              {toast.description}
            </Text>
          ) : null}
        </View>
        {toast.action ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              toast.action?.onPress();
              dismiss(toast.id);
            }}
            hitSlop={8}
            className="min-h-touch justify-center px-1"
          >
            <Text weight="bold" tone="primary">
              {toast.action.label}
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          onPress={() => dismiss(toast.id)}
          hitSlop={8}
          className="min-h-touch min-w-touch items-center justify-center"
        >
          <X size={18} color={colors['muted-foreground']} />
        </Pressable>
      </View>
    </Animated.View>
  );
}
