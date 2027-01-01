import type { Category } from '@afro/common';
import { useRouter } from 'expo-router';
import { Megaphone, Search } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Button, Card, Heading, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { CATEGORY_ICONS } from '../../search/categoryIcons';
import { publishNeedHref } from '../needs/needHref';

/**
 * « À trouver » : les prestations souhaitées qui n'ont encore aucun prestataire dans l'événement. Pour chacune,
 * chercher dans les fiches ou publier un besoin.
 */
export function GroupsToFind({
  eventId,
  groups,
  canPublish,
}: {
  eventId: string;
  groups: Category[];
  /** Faux pour un événement passé : seulement « Trouver ». */
  canPublish: boolean;
}) {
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
          const name = categoryName(group);
          return (
            <View
              key={group.id}
              className={cn('gap-3 px-4 py-3.5', index > 0 && 'border-t border-border')}
            >
              <View className="flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-xl border border-dashed border-title-accent">
                  {xml ? (
                    <SvgXml xml={xml} width={22} height={22} color={colors['title-accent']} />
                  ) : null}
                </View>
                <Text weight="semibold" className="flex-1">
                  {name}
                </Text>
              </View>
              <View className="flex-row gap-2">
                <Button
                  variant="outline"
                  size="md"
                  accessibilityRole="link"
                  accessibilityLabel={t('events.detail.findLabel', { group: name })}
                  className={canPublish ? 'px-4' : undefined}
                  icon={<Search size={17} color={colors.primary} />}
                  onPress={() =>
                    router.push({
                      pathname: '/evenements/[eventId]/ajouter',
                      params: { eventId, categorie: group.slug },
                    })
                  }
                >
                  {t('events.detail.find')}
                </Button>
                {canPublish ? (
                  <Button
                    variant="primary"
                    size="md"
                    accessibilityRole="link"
                    accessibilityLabel={t('events.needs.publishLabel', { group: name })}
                    className="flex-1 px-3"
                    icon={<Megaphone size={17} color={colors['primary-foreground']} />}
                    onPress={() => router.push(publishNeedHref(eventId, group.slug))}
                  >
                    {t('events.needs.publish')}
                  </Button>
                ) : null}
              </View>
            </View>
          );
        })}
        {canPublish ? (
          <View className="gap-1 border-t border-border px-4 py-3.5">
            <Text size="sm" tone="muted">
              {t('events.needs.explainSearch')}
            </Text>
            <Text size="sm" tone="muted">
              {t('events.needs.explainPublish')}
            </Text>
          </View>
        ) : null}
      </Card>
    </View>
  );
}
