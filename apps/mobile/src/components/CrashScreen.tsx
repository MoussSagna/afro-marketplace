import type { ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Logo } from '@/components/brand/Logo';
import { Button, EmptyState } from '@/components/ui';
import { captureError } from '@/lib/errorMonitoring';
import { ThemeRoot } from '@/theme/ThemeRoot';
import { useColorSchemeName } from '@/theme/useTheme';

/**
 * Ce que voit la personne quand un écran plante, au lieu d'une app qui se ferme (Expo Router l'affiche à la
 * place de toute l'app). L'erreur est signalée au suivi des erreurs.
 * Il pose lui-même le thème : les providers de l'app ne sont plus là, ce sont peut-être eux qui sont en panne.
 */
export function CrashScreen({ error, retry }: ErrorBoundaryProps) {
  const { t } = useTranslation();
  const scheme = useColorSchemeName();
  useEffect(() => captureError(error), [error]);
  return (
    <ThemeRoot>
      <View className="flex-1 items-center justify-center bg-background" accessibilityRole="alert">
        <Logo variant={scheme === 'dark' ? 'light' : 'default'} height={36} />
        <EmptyState
          title={t('crash.title')}
          description={t('crash.text')}
          action={<Button onPress={() => void retry()}>{t('crash.retry')}</Button>}
        />
      </View>
    </ThemeRoot>
  );
}
