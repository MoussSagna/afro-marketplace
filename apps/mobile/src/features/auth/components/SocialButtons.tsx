import {
  ApiError,
  useCompleteGoogleSignIn,
  useStartGoogleSignIn,
  type AccountType,
} from '@afro/common';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useFinishAuth } from '../useFinishAuth';
import { FormAlert } from './FormAlert';

const PROVIDERS = ['Google', 'Apple'] as const;
type Provider = (typeof PROVIDERS)[number];

/** L'adresse où Google renvoie l'app (`wenzee://connexion/google`, `exp://…` dans Expo Go). */
const googleRedirectUrl = () => Linking.createURL('connexion/google');

/**
 * « Continuer avec Google / Apple ».
 * - Google (S12) : la page Google s'ouvre dans un navigateur intégré ; au retour, le code de
 *   l'adresse est échangé contre une session. Sur les données de démo, le faux serveur revient
 *   tout de suite (pas de navigateur) avec un compte Google de démo.
 * - `accountType` : le type choisi à l'inscription ; il ne sert que si le compte Google est nouveau (client sinon).
 * - Apple : pas encore (lot M16), un appui explique que ça arrive bientôt.
 */
export function SocialButtons({ accountType }: { accountType?: AccountType } = {}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const [tapped, setTapped] = useState<Provider | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const start = useStartGoogleSignIn();
  const complete = useCompleteGoogleSignIn();
  const { openSession, leaveAuth } = useFinishAuth();

  async function signInWithGoogle() {
    setTapped(null);
    setError(null);
    setBusy(true);
    try {
      const redirectTo = googleRedirectUrl();
      const { url } = await start.mutateAsync({ redirectTo });
      let backUrl = url;
      if (!url.startsWith(redirectTo)) {
        const result = await WebBrowser.openAuthSessionAsync(url, redirectTo);
        // Fermé ou annulé par la personne : on ne dit rien, elle peut réessayer.
        if (result.type !== 'success') return;
        backUrl = result.url;
      }
      // `URL` (polyfill de lib/polyfills) lit aussi les adresses wenzee:// et exp://.
      const code = new URL(backUrl).searchParams.get('code');
      if (!code) {
        throw new ApiError(400, 'La connexion avec Google a échoué.', 'google_sign_in_failed');
      }
      openSession(await complete.mutateAsync({ code, accountType }));
      leaveAuth();
    } catch (caught) {
      setError(caught);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="gap-3">
      <FormAlert message={error ? apiError(error) : null} />
      {PROVIDERS.map((provider) => (
        <Button
          key={provider}
          variant="outline"
          fullWidth
          loading={provider === 'Google' && busy}
          onPress={() => (provider === 'Google' ? void signInWithGoogle() : setTapped(provider))}
        >
          {t('auth.continueWith', { provider })}
        </Button>
      ))}
      {tapped ? (
        <Text size="sm" tone="muted" className="text-center" accessibilityLiveRegion="polite">
          {t('auth.comingSoonProvider', { provider: tapped })}
        </Text>
      ) : null}
    </View>
  );
}
