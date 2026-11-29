import { useCategories, type Category } from '@afro/common';
import { Image } from 'expo-image';
import { ArrowRight } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { QueryState } from '@/components/QueryState';
import { Accent, Heading, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { mainCategories } from '@/lib/categories';
import { cn } from '@/lib/cn';
import { useColorSchemeName, useThemeColors } from '@/theme/useTheme';
import { CATEGORY_ICONS } from './categoryIcons';
import {
  ART_RATIO,
  LABEL_SIZE,
  sortForTiles,
  splitLabel,
  tileArt,
  tileColumns,
  TILE_GAP,
} from './categoryTiles';

/** L'illustration d'une tuile ; à défaut (catégorie sans illustration), son icône au trait. */
function TileIllustration({ slug }: { slug: string }) {
  const colors = useThemeColors();
  const art = tileArt(slug);
  const icon = CATEGORY_ICONS[slug];
  return (
    <View
      className="items-center justify-center"
      style={{ width: '88%', maxWidth: 104, aspectRatio: ART_RATIO }}
    >
      {art === 'dots' ? (
        <View className="h-8 w-8 flex-row items-center justify-center gap-[3px] rounded-full border-2 border-clay bg-background">
          {[0, 1, 2].map((dot) => (
            <View key={dot} className="h-[5px] w-[5px] rounded-full bg-primary" />
          ))}
        </View>
      ) : art ? (
        <Image
          source={art}
          contentFit="contain"
          accessible={false}
          style={{ width: '100%', height: '100%' }}
        />
      ) : icon ? (
        <SvgXml xml={icon} width={40} height={40} color={colors.primary} />
      ) : null}
    </View>
  );
}

/** Une tuile : l'illustration et, dessous, le nom entier sur une ou deux lignes. Toute la tuile se touche. */
function CategoryTile({ category, onPress }: { category: Category; onPress(): void }) {
  const { t } = useTranslation();
  const dark = useColorSchemeName() === 'dark';
  // Trois catégories ont sur la tuile le nom de la maquette ; les autres gardent le leur.
  const label = t(`home.categoryTiles.${category.slug}` as 'home.categoryTiles.beaute-soins', {
    defaultValue: useCategoryName()(category),
  });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={`category-tile-${category.slug}`}
      className={cn(
        'flex-1 items-center rounded-2xl pb-3 pt-1.5 active:opacity-70',
        // En sombre, le sable clair se confond presque avec le fond : le sable, plus clair, détache la tuile.
        dark ? 'bg-secondary' : 'bg-muted',
      )}
    >
      <TileIllustration slug={category.slug} />
      <View className="w-full grow justify-center">
        <Text
          weight="bold"
          className="text-center"
          style={{ fontSize: LABEL_SIZE, lineHeight: LABEL_SIZE + 3 }}
        >
          {splitLabel(label)}
        </Text>
      </View>
    </Pressable>
  );
}

/**
 * « Explore nos catégories », sur l'accueil de la Recherche : une grille de tuiles illustrées
 * (2 lignes de 4, ou 2 colonnes quand les noms ne tiendraient pas, voir `tileColumns`).
 * Toucher une tuile filtre la recherche sur sa catégorie ; « Tout voir » ouvre tous les résultats.
 */
export function CategoriesSection({
  onSelectCategory,
  onSeeAll,
}: {
  onSelectCategory(category: Category): void;
  onSeeAll(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const categories = useCategories();
  const { width, fontScale } = useWindowDimensions();
  const columns = tileColumns(width, fontScale);

  const tiles = sortForTiles(mainCategories(categories.data ?? []));
  const rows = Array.from({ length: Math.ceil(tiles.length / columns) }, (_, row) =>
    tiles.slice(row * columns, (row + 1) * columns),
  );
  const title = `${t('home.categoriesStart')} ${t('home.categoriesAccent')}`;

  return (
    <View className="mt-5 gap-4">
      <View className="flex-row items-center justify-between gap-3 px-5">
        <Heading level={2} className="shrink">
          {t('home.categoriesStart')} <Accent>{t('home.categoriesAccent')}</Accent>
        </Heading>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t('common.seeAllOf', { section: title })}
          hitSlop={12}
          onPress={onSeeAll}
          className="flex-row items-center gap-1.5 active:opacity-70"
        >
          <Text size="xs" weight="bold">
            {t('common.seeAll')}
          </Text>
          <ArrowRight size={16} color={colors.foreground} strokeWidth={2.25} />
        </Pressable>
      </View>

      <View className="px-5">
        <QueryState
          isPending={categories.isPending}
          isError={categories.isError}
          onRetry={() => void categories.refetch()}
          loadingLabel={t('home.loadingCategories')}
        >
          <View style={{ gap: TILE_GAP }} testID="category-grid">
            {rows.map((row) => (
              <View key={row[0]!.id} className="flex-row" style={{ gap: TILE_GAP }}>
                {row.map((category) => (
                  <CategoryTile
                    key={category.id}
                    category={category}
                    onPress={() => onSelectCategory(category)}
                  />
                ))}
                {/* Ligne incomplète : des cases vides gardent la largeur des tuiles. */}
                {Array.from({ length: columns - row.length }, (_, i) => (
                  <View key={`empty-${i}`} className="flex-1" />
                ))}
              </View>
            ))}
          </View>
        </QueryState>
      </View>
    </View>
  );
}
