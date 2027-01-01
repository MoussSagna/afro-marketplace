import { categoryGroups, groupOfCategory, type Category } from '@afro/common';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Chip, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useThemeColors } from '@/theme/useTheme';
import { CATEGORY_ICONS } from '../../search/categoryIcons';

/**
 * « Que cherches-tu ? » : la famille d'abord (sauf si on arrive de « À trouver »), puis la prestation précise.
 * Seule la prestation (une sous-catégorie) est enregistrée : c'est elle qui choisit les prestataires prévenus.
 */
export function NeedCategoryField({
  categories,
  value,
  onChange,
  initialGroupId,
  locked,
  error,
}: {
  categories: Category[];
  value: string;
  onChange(categoryId: string): void;
  initialGroupId?: string;
  /** Des prestataires ont déjà répondu : la prestation ne change plus. */
  locked: boolean;
  error?: string;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const [groupId, setGroupId] = useState(
    () => groupOfCategory(value, categories)?.id ?? initialGroupId,
  );
  const group = categories.find((c) => c.id === groupId);

  if (locked) {
    const chosen = categories.find((c) => c.id === value);
    return (
      <View className="gap-1">
        <Text size="xs" weight="semibold">
          {t('events.needs.form.lockedCategory')}
        </Text>
        {chosen ? <Text weight="bold">{categoryName(chosen)}</Text> : null}
        <Text size="sm" tone="muted">
          {t('events.needs.form.lockedCategoryHint')}
        </Text>
      </View>
    );
  }

  const choices = group
    ? categories.filter((c) => c.parentId === group.id).sort((a, b) => a.order - b.order)
    : categoryGroups(categories);
  return (
    <View className="gap-2">
      <View className="min-h-8 flex-row items-center justify-between gap-3">
        <Text size="xs" weight="semibold">
          {t('events.needs.form.category')}
        </Text>
        {group ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={10}
            onPress={() => {
              setGroupId(undefined);
              onChange('');
            }}
            className="active:opacity-70"
          >
            <Text size="sm" weight="bold" tone="primary">
              {t('events.needs.form.otherCategory')}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <View className="flex-row flex-wrap gap-2">
        {choices.map((choice) => {
          const xml = group ? undefined : CATEGORY_ICONS[choice.slug];
          return (
            <Chip
              key={choice.id}
              className="min-h-touch"
              selected={choice.id === value}
              icon={
                xml ? <SvgXml xml={xml} width={18} height={18} color={colors.primary} /> : undefined
              }
              onPress={() => (group ? onChange(choice.id) : setGroupId(choice.id))}
            >
              {categoryName(choice)}
            </Chip>
          );
        })}
      </View>
      {error ? (
        <Text size="caption" weight="medium" tone="destructive" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
