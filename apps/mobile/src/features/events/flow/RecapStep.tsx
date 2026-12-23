import type { Category, EventDraft } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Input, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { STEP_KEYS, useStepSummary, type PatchDraft } from './eventFlow';
import { CARD_SHADOW, StepTitle } from './FlowParts';

/** Le récapitulatif : une ligne par étape avec « Modifier » ; la description, en modification. */
export function RecapStep({
  draft,
  groups,
  editing,
  onEdit,
  patch,
}: {
  draft: EventDraft;
  groups: Category[];
  editing: boolean;
  onEdit(step: number): void;
  patch: PatchDraft;
}) {
  const { t } = useTranslation();
  const summary = useStepSummary();
  return (
    <View>
      <StepTitle
        title={t('events.form.recapQuestion')}
        intro={editing ? t('events.form.recapEditIntro') : t('events.form.recapIntro')}
      />
      <View className="rounded-[20px] bg-card" style={CARD_SHADOW}>
        {STEP_KEYS.map((key, index) => {
          const label = t(`events.form.steps.${key}`);
          return (
            <View
              key={key}
              className={cn(
                'flex-row items-center gap-3 px-4 py-3',
                index > 0 && 'border-t border-border',
              )}
            >
              <View accessible className="flex-1 gap-0.5">
                <Text size="xs" tone="muted">
                  {key === 'groups'
                    ? t('events.form.groupsCount', { count: draft.desiredGroups?.length ?? 0 })
                    : label}
                </Text>
                <Text weight="bold">{summary(index + 1, draft, groups) || '—'}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('events.form.editLabel', { label })}
                onPress={() => onEdit(index + 1)}
                className="min-h-touch justify-center px-1 active:opacity-60"
              >
                <Text size="sm" weight="bold" tone="primary">
                  {t('events.form.edit')}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      {editing ? (
        <Input
          containerClassName="mt-5"
          label={t('events.form.description')}
          value={draft.description}
          onChangeText={(description) => patch({ description })}
          placeholder={t('events.form.descriptionPlaceholder')}
          hint={t('events.form.descriptionHint')}
          multiline
          maxLength={600}
          className="min-h-[120px]"
          textAlignVertical="top"
        />
      ) : (
        <Text size="xs" tone="muted" className="mx-1 mt-3.5">
          {t('events.form.recapNote')}
        </Text>
      )}
    </View>
  );
}
