import {
  groupOfCategory,
  sortNeeds,
  useEventNeeds,
  type Category,
  type PlannedEvent,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { QueryState } from '@/components/QueryState';
import { Badge, Card, Heading, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { CATEGORY_ICONS } from '../../search/categoryIcons';
import { needHref } from './needHref';
import { useNeedLabels } from './useNeedLabels';

/** « Mes besoins publiés » (« Mon événement ») : chaque besoin, sa date limite et ses propositions. */
export function EventNeedsSection({
  event,
  categories,
}: {
  event: PlannedEvent;
  categories: readonly Category[];
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const labelsOf = useNeedLabels();
  const needs = useEventNeeds(event.id);
  // Rien pendant le chargement : la plupart des événements n'ont pas de besoin publié.
  if (needs.isPending || needs.data?.length === 0) return null;
  return (
    <QueryState
      isPending={false}
      isError={needs.isError}
      onRetry={() => void needs.refetch()}
      loadingLabel={t('events.needs.loading')}
    >
      <View className="gap-2.5">
        <Heading level={2}>{t('events.needs.title', { count: needs.data?.length ?? 0 })}</Heading>
        <Card className="overflow-hidden">
          {sortNeeds(needs.data ?? [], event, todayIso()).map((need, index) => {
            const { state, deadline, proposals } = labelsOf(need, event);
            const xml = CATEGORY_ICONS[groupOfCategory(need.categoryId, categories)?.slug ?? ''];
            return (
              <Pressable
                key={need.id}
                accessibilityRole="link"
                accessibilityLabel={[need.title, deadline, proposals].join(', ')}
                onPress={() => router.push(needHref(event.id, need.id))}
                className={cn(
                  'flex-row items-center gap-3 px-4 py-3.5 active:bg-muted',
                  index > 0 && 'border-t border-border',
                )}
              >
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-muted">
                  {xml ? <SvgXml xml={xml} width={22} height={22} color={colors.primary} /> : null}
                </View>
                <View className="flex-1 gap-1">
                  <Text weight="bold">{need.title}</Text>
                  <Text size="sm" tone={state === 'filled' ? 'success' : 'muted'}>
                    {deadline}
                  </Text>
                  <Badge
                    variant={need.proposalCount > 0 && state !== 'filled' ? 'sun' : 'muted'}
                    className="mt-0.5"
                  >
                    {proposals}
                  </Badge>
                </View>
                <ChevronRight size={20} color={colors['muted-foreground']} />
              </Pressable>
            );
          })}
        </Card>
      </View>
    </QueryState>
  );
}
