import type { Category } from '@afro/common';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Card, Heading, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { CATEGORY_ICONS } from '../../search/categoryIcons';

/** « À trouver » : les prestations souhaitées qui n'ont encore aucun prestataire dans l'événement. */
export function GroupsToFind({ eventId, groups }: { eventId: string; groups: Category[] }) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  if (!groups.length) return null;
  return (
    <View className="gap-2.5">
      <Heading level={2}>{t('events.detail.toFind')}</Heading>
      <Card className="overflow-hidden">
        {groups.map((group, index) => {
          const xml = CATEGORY_ICONS[group.slug];
          return (
            <Pressable
              key={group.id}
              accessibilityRole="link"
              accessibilityLabel={t('events.detail.findLabel', { group: categoryName(group) })}
              onPress={() =>
                router.push({
                  pathname: '/evenements/[eventId]/ajouter',
                  params: { eventId, categorie: group.slug },
                })
              }
              className={cn(
                'flex-row items-center gap-3 px-4 py-3 active:bg-muted',
                index > 0 && 'border-t border-border',
              )}
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl border border-dashed border-title-accent">
                {xml ? (
                  <SvgXml xml={xml} width={22} height={22} color={colors['title-accent']} />
                ) : null}
              </View>
              <Text weight="semibold" className="flex-1">
                {categoryName(group)}
              </Text>
              <Text size="sm" weight="bold" tone="primary">
                {t('events.detail.find')}
              </Text>
            </Pressable>
          );
        })}
      </Card>
    </View>
  );
}
