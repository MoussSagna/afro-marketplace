import type { BudgetPost, Category } from '@afro/common';
import { Ellipsis, Tag } from 'lucide-react-native';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useThemeColors } from '@/theme/useTheme';
import { CATEGORY_ICONS } from '../../search/categoryIcons';

/** L'icône d'un poste : celle de sa famille, une étiquette pour un poste du client, « … » pour « Autre ». */
export function BudgetPostIcon({
  post,
  categories,
}: {
  post: Pick<BudgetPost, 'kind' | 'groupId'>;
  categories: readonly Category[];
}) {
  const colors = useThemeColors();
  const xml = CATEGORY_ICONS[categories.find((c) => c.id === post.groupId)?.slug ?? ''];
  const Icon = post.kind === 'other' ? Ellipsis : Tag;
  return (
    <View className="h-11 w-11 items-center justify-center rounded-xl bg-muted">
      {xml ? (
        <SvgXml xml={xml} width={26} height={26} color={colors.primary} />
      ) : (
        <Icon size={20} color={colors.primary} />
      )}
    </View>
  );
}
