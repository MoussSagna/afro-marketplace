import { useCategories, useMyProviderProfile } from '@afro/common';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';

/** Pourquoi ces besoins-là : ses catégories, sa zone, ses dates. Profil pas en ligne : il ne voit rien. */
export function MatchingNote() {
  const { t } = useTranslation();
  const router = useRouter();
  const categoryName = useCategoryName();
  const profile = useMyProviderProfile().data?.profile;
  const categories = useCategories().data;
  if (!profile) return null;
  if (profile.status !== 'published') {
    return (
      <View className="gap-3 rounded-2xl bg-warning-muted p-4">
        <Text size="sm">{t('opportunities.notPublished')}</Text>
        <Button variant="outline" size="md" onPress={() => router.navigate('/pro/profil')}>
          {t('opportunities.seeProfile')}
        </Button>
      </View>
    );
  }
  if (!categories) return null;
  return (
    <View className="gap-3 rounded-2xl bg-muted p-4">
      <Text size="sm" tone="muted">
        {t('opportunities.matching', {
          categories: categories
            .filter((c) => profile.categoryIds.includes(c.id))
            .map(categoryName)
            .join(', '),
          km: profile.travelRadiusKm,
          city: profile.city,
        })}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        <Button
          variant="outline"
          size="md"
          onPress={() =>
            router.push({ pathname: '/pro/modifier/[section]', params: { section: 'zone' } })
          }
        >
          {t('opportunities.matchingProfile')}
        </Button>
        <Button variant="outline" size="md" onPress={() => router.navigate('/pro/agenda')}>
          {t('opportunities.agenda')}
        </Button>
      </View>
    </View>
  );
}
