import type { ProviderStatus } from '@afro/common';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';

/** Où en est la fiche tant qu'elle n'est pas en ligne. La suite se passe dans l'inscription
 * tant qu'elle n'est pas envoyée, sinon dans l'onglet Profil. */
export function ProfileStatusBanner({ status }: { status: ProviderStatus }) {
  const { t } = useTranslation();
  const router = useRouter();
  if (status === 'published') return null;
  const inOnboarding = status === 'draft' || status === 'changes_requested';
  return (
    <View className="gap-3 rounded-2xl bg-warning-muted p-4">
      <Text size="sm">{t(`pro.banner.${status}`)}</Text>
      <Button
        size="sm"
        onPress={() =>
          inOnboarding ? router.push('/pro/inscription') : router.navigate('/pro/profil')
        }
      >
        {t(`pro.banner.${status}Cta`)}
      </Button>
    </View>
  );
}
