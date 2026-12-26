import { formatPrice, type Category, type EventFinancesSummary } from '@afro/common';
import { useRouter } from 'expo-router';
import { TriangleAlert } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { useThemeColors } from '@/theme/useTheme';
import { useBudgetPostName } from './useBudgetPostName';

/** L'engagé dépasse le budget total : de combien, quels postes, et le moyen d'augmenter le budget. */
export function OverBudgetAlert({
  summary,
  eventId,
  categories,
}: {
  summary: EventFinancesSummary;
  eventId: string;
  categories: Category[];
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const postName = useBudgetPostName(categories);
  if (summary.remaining === null || summary.remaining >= 0) return null;
  const names = summary.posts.filter((p) => p.over).map(postName);
  return (
    <View className="gap-3 rounded-2xl bg-destructive/10 p-4">
      <View accessible accessibilityRole="alert" className="flex-row gap-3">
        <TriangleAlert size={20} color={colors.destructive} />
        <View className="flex-1 gap-0.5">
          <Text weight="bold" tone="destructive">
            {t('events.budgetTab.overAlert', { amount: formatPrice(-summary.remaining, locale) })}
          </Text>
          {names.length > 0 ? (
            <Text size="sm" tone="destructive">
              {t('events.budgetTab.overPosts', { count: names.length, names: names.join(', ') })}
            </Text>
          ) : null}
        </View>
      </View>
      <Button
        variant="outline"
        size="md"
        fullWidth
        onPress={() =>
          router.push({
            pathname: '/evenements/[eventId]/modifier',
            params: { eventId, etape: '4' },
          })
        }
      >
        {t('events.budgetTab.raiseBudget')}
      </Button>
    </View>
  );
}
