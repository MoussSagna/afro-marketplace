// En premier : ce qui manque au moteur JavaScript du téléphone (URL, crypto.randomUUID…).
import '@/lib/polyfills';
// Le suivi des erreurs, tôt : il voit aussi celles du démarrage.
import '@/lib/startErrorMonitoring';
// Puis les textes de l'app, en français ou en anglais selon le téléphone.
import '@/i18n';
import '../global.css';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Toaster } from '@/components/Toaster';
import { PushNotifications } from '@/features/notifications/PushNotifications';
import { TeamWarning } from '@/features/notifications/TeamWarning';
import { SplashGate } from '@/features/splash/SplashGate';
import { useAppReady } from '@/features/splash/useAppReady';
import { TutorialSlot } from '@/features/tutorial/TutorialSlot';
import { AppProviders } from '@/providers/AppProviders';
import { NetworkWatcher } from '@/providers/NetworkWatcher';
import { useThemeColors } from '@/theme/useTheme';

/** L'écran affiché quand l'app plante (Expo Router cherche ce nom dans le fichier de la racine). */
export { CrashScreen as ErrorBoundary } from '@/components/CrashScreen';

/**
 * La racine de la navigation (Expo Router : un fichier dans app/ = un écran).
 * - Au démarrage : polices + données de démo (useAppReady), puis le splash animé (SplashGate).
 * - Ensuite : les onglets du client ou du prestataire (app/(tabs)/) et, par-dessus, les écrans
 *   de travail (catalogue, données de démo).
 */
export default function RootLayout() {
  const ready = useAppReady();
  const colors = useThemeColors();
  return (
    // Les gestes (glisser un panneau du bas…) : GestureHandlerRootView, tout autour de l'app.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SplashGate ready={ready}>
        <AppProviders>
          {/* Les panneaux du bas (@gorhom/bottom-sheet) : à l'intérieur des providers (données, thème). */}
          <BottomSheetModalProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
              }}
            />
            {/* Les toasts de toute l'app (« Événement supprimé », « Prestataire ajouté »…). */}
            <Toaster />
            {/* « Tu es hors ligne » / « Connexion rétablie ». */}
            <NetworkWatcher />
            {/* Enregistre le téléphone et ouvre le bon écran quand on touche une notification. */}
            <PushNotifications />
            {/* Un avertissement de l'équipe, à lire avant de continuer. */}
            <TeamWarning />
            {/* Le tutoriel de bienvenue d'un compte neuf, ou « Revoir le tutoriel ». */}
            <TutorialSlot />
          </BottomSheetModalProvider>
        </AppProviders>
      </SplashGate>
    </GestureHandlerRootView>
  );
}
