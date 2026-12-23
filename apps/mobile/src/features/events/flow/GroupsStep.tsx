import type { Category, PlannedEventType } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { QueryState } from '@/components/QueryState';
import { Badge, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { cn } from '@/lib/cn';
import { CARD_SHADOW } from './eventFlow';
import { GroupIcon, StepError, StepTitle, Tick } from './FlowParts';

/** Étape 5 · Prestations : les 8 familles, pré-cochées selon le type d'événement. */
export function GroupsStep({
  groups,
  isError,
  onRetry,
  selected,
  suggested,
  type,
  onToggle,
  error,
}: {
  /** Les familles du catalogue (undefined pendant le chargement). */
  groups: Category[] | undefined;
  isError: boolean;
  onRetry(): void;
  selected: string[];
  suggested: string[];
  type: PlannedEventType;
  onToggle(groupId: string): void;
  error?: string;
}) {
  const { t } = useTranslation();
  const categoryName = useCategoryName();
  return (
    <View>
      <StepTitle
        title={t('events.form.groupsQuestion')}
        intro={t('events.form.groupsIntro', { type: t(`events.form.groupsIntroTypes.${type}`) })}
      />
      <QueryState
        isPending={!groups}
        isError={isError}
        onRetry={onRetry}
        loadingLabel={t('events.form.groupsLoading')}
      >
        <View className="gap-2.5">
          {groups?.map((group) => {
            const checked = selected.includes(group.id);
            const isSuggested = suggested.includes(group.id);
            const name = categoryName(group);
            const examples = t(
              `events.groupExamples.${group.slug}` as 'events.groupExamples.photo-video',
              {
                defaultValue: '',
              },
            );
            return (
              <Pressable
                key={group.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={name}
                accessibilityHint={[examples, isSuggested && t('events.form.suggested')]
                  .filter(Boolean)
                  .join(', ')}
                onPress={() => onToggle(group.id)}
                style={CARD_SHADOW}
                className={cn(
                  'min-h-[68px] flex-row items-center gap-3 rounded-2xl border-2 bg-card px-3.5 py-3 active:opacity-80',
                  checked ? 'border-primary' : 'border-transparent',
                )}
              >
                <GroupIcon slug={group.slug} active={checked} />
                <View className="flex-1">
                  <Text weight="bold">{name}</Text>
                  {examples ? (
                    <Text size="xs" tone="muted">
                      {examples}
                    </Text>
                  ) : null}
                </View>
                {isSuggested ? <Badge variant="warning">{t('events.form.suggested')}</Badge> : null}
                <Tick checked={checked} square />
              </Pressable>
            );
          })}
        </View>
      </QueryState>
      <StepError message={error} />
    </View>
  );
}
