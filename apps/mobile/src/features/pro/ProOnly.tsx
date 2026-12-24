import { ApiError, useMyProviderProfile, useStartProviderOnboarding } from '@afro/common';
import { Redirect, usePathname, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, EmptyState, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useSessionStore } from '@/stores/session';
import { homeFor, PRO_HOME } from '../auth/accountArea';
import { HOME } from '../auth/authFlowStore';
import { SignInRequired } from '../auth/SignInRequired';

type ProOnlyProps = {
  title: string;
  children: ReactNode;
  /** false : l'écran marche aussi sans profil prestataire (« Mon compte »). */
  needsProfile?: boolean;
};

/**
 * La garde de l'espace prestataire (V2-1a) : connecté, avec un compte prestataire. Un client qui ouvre /pro
 * revient à la Recherche. Un prestataire tout juste inscrit n'a pas encore de profil : on lui
 * propose de le créer.
 */
export function ProOnly({ title, children, needsProfile = true }: ProOnlyProps) {
  const { t } = useTranslation();
  const user = useSessionStore((s) => s.user);
  if (user && homeFor(user) !== PRO_HOME) return <Redirect href={HOME} />;
  return (
    <SignInRequired title={title} reason={t('pro.signIn')}>
      {needsProfile ? <WithProfile>{children}</WithProfile> : children}
    </SignInRequired>
  );
}

function WithProfile({ children }: { children: ReactNode }) {
  const profile = useMyProviderProfile();
  const missing = profile.error instanceof ApiError && profile.error.status === 404;
  return missing ? <CreateProfile /> : children;
}

/** Crée le brouillon du profil, puis ouvre l'inscription à sa première étape. */
function CreateProfile() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const { apiError } = useErrorText();
  const start = useStartProviderOnboarding();

  async function create() {
    try {
      // `mutateAsync` : le profil créé, cet écran disparaît, et `mutate` n'appellerait plus son `onSuccess`.
      await start.mutateAsync();
    } catch {
      return; // L'erreur est affichée sous le texte.
    }
    if (pathname !== '/pro/inscription') router.push('/pro/inscription');
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmptyState
        className="flex-1"
        title={t('pro.finishTitle')}
        description={t('pro.finishHint')}
        action={
          <View className="gap-3">
            {start.isError ? (
              <Text size="sm" tone="destructive" accessibilityRole="alert">
                {apiError(start.error)}
              </Text>
            ) : null}
            <Button loading={start.isPending} onPress={() => void create()}>
              {t('pro.createProfile')}
            </Button>
            <Button variant="ghost" onPress={() => router.push('/pro/compte')}>
              {t('account.screenTitle')}
            </Button>
          </View>
        }
      />
    </SafeAreaView>
  );
}
