import { ApiError, useMyProviderProfile } from '@afro/common';
import { Redirect, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, EmptyState } from '@/components/ui';
import { SITE_PAGES, siteUrl } from '@/lib/site';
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
 * revient à la Recherche. Un prestataire tout juste inscrit n'a pas encore de profil : on l'envoie le
 * créer sur le site.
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
  const { t } = useTranslation();
  const router = useRouter();
  const profile = useMyProviderProfile();
  const missing = profile.error instanceof ApiError && profile.error.status === 404;
  if (!missing) return children;
  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmptyState
        className="flex-1"
        title={t('pro.finishTitle')}
        description={t('pro.finishHint')}
        action={
          <View className="gap-3">
            <Button onPress={() => void Linking.openURL(siteUrl(SITE_PAGES.providerOnboarding))}>
              {t('pro.finishOnSite')}
            </Button>
            <Button
              variant="outline"
              loading={profile.isRefetching}
              onPress={() => void profile.refetch()}
            >
              {t('pro.finishDone')}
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
