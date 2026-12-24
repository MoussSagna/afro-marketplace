import {
  getMissingProfileRequirements,
  useSubmitMyProviderProfile,
  type MyProviderDetails,
} from '@afro/common';
import { ChevronRight, Circle, CircleCheck } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Heading, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { SectionForm } from '../profile-edit/SectionForm';
import { REQUIREMENT_STEPS, stepNumber } from './onboardingSteps';

/** La fin de l'inscription : ce qu'il faut pour publier (règle n° 2), puis l'envoi en validation. */
export function SummaryStep({
  details,
  onGoToStep,
}: {
  details: MyProviderDetails;
  onGoToStep(step: number): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const submit = useSubmitMyProviderProfile();
  const missing = getMissingProfileRequirements(details.profile, details.media, details.offerings);

  return (
    <SectionForm
      submitLabel={t('proOnboarding.send')}
      onSubmit={() => submit.mutate()}
      saving={submit.isPending}
      disabled={missing.length > 0}
      error={submit.isError ? submit.error : undefined}
    >
      <View className="gap-1.5 pt-4">
        <Heading level={1}>{t('proOnboarding.summaryTitle')}</Heading>
        <Text size="sm" tone="muted">
          {t('proOnboarding.summaryIntro')}
        </Text>
      </View>
      <View className="gap-2.5">
        {REQUIREMENT_STEPS.map(({ requirement, step }) => {
          const label = t(`proOnboarding.requirements.${requirement}`);
          const done = !missing.some((m) => m.requirement === requirement);
          return (
            <Pressable
              key={requirement}
              accessibilityRole="button"
              accessibilityLabel={t(done ? 'proOnboarding.done' : 'proOnboarding.todo', { label })}
              onPress={() => onGoToStep(stepNumber(step))}
              className="min-h-touch flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3.5 active:opacity-80"
            >
              {done ? (
                <CircleCheck size={22} color={colors.success} />
              ) : (
                <Circle size={22} color={colors['muted-foreground']} />
              )}
              <Text size="sm" weight="semibold" className="flex-1">
                {label}
              </Text>
              {done ? null : (
                <Text size="sm" weight="bold" tone="primary">
                  {t('proOnboarding.complete')}
                </Text>
              )}
              <ChevronRight size={18} color={colors['muted-foreground']} />
            </Pressable>
          );
        })}
      </View>
      <Text size="sm" tone="muted">
        {t('proOnboarding.reviewHint')}
      </Text>
    </SectionForm>
  );
}
