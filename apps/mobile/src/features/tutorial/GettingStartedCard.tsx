import { nextStep, type GettingStartedStep } from '@afro/common';
import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';
import { STEP_VIEWS } from './gettingStarted';

/**
 * La carte « Premiers pas » d'un compte neuf, comme sur le site : 4 étapes cochées toutes seules, et la
 * prochaine chose à faire mise en avant.
 */
export function GettingStartedCard({
  title,
  steps,
  onDismiss,
}: {
  title: string;
  /** `undefined` pendant le chargement. */
  steps: GettingStartedStep[] | undefined;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!steps) {
    return (
      <Card className="h-80 items-center justify-center rounded-3xl">
        <ActivityIndicator
          color={colors.primary}
          accessibilityLabel={t('gettingStarted.loading')}
        />
      </Card>
    );
  }
  const progress = { done: steps.filter((step) => step.done).length, total: steps.length };
  const next = nextStep(steps);

  return (
    <Card testID="getting-started" className="rounded-3xl px-4 pb-1 pt-3.5">
      <View className="flex-row items-center justify-between gap-3">
        <View className="min-w-0 flex-1 gap-2">
          <Text weight="bold" accessibilityRole="header">
            {title}
          </Text>
          <View
            accessible
            accessibilityLabel={t('gettingStarted.progressLabel', progress)}
            className="flex-row items-center gap-2.5"
          >
            <View className="h-2 w-[110px] overflow-hidden rounded-full bg-secondary">
              <View
                className="h-full rounded-full bg-success"
                style={{ width: `${(progress.done / progress.total) * 100}%` }}
              />
            </View>
            <Text size="sm" weight="bold" tone="muted">
              {t('gettingStarted.progress', progress)}
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('gettingStarted.hideLabel')}
          onPress={onDismiss}
          className="min-h-touch min-w-touch justify-center px-1 active:opacity-80"
        >
          <Text size="sm" weight="bold" tone="primary">
            {t('gettingStarted.hide')}
          </Text>
        </Pressable>
      </View>
      <View className="mt-1.5">
        {steps.map((step, index) => (
          <Step key={step.id} step={step} isNext={step === next} isFirst={index === 0} />
        ))}
      </View>
    </Card>
  );
}

function Step({
  step: { id, done, canAct },
  isNext,
  isFirst,
}: {
  step: GettingStartedStep;
  isNext: boolean;
  isFirst: boolean;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const view = STEP_VIEWS[id];
  const title = t(view.title);
  const text = 'text' in view ? t(view.text) : undefined;
  const action = !done && canAct && 'action' in view ? view.action : undefined;
  const Icon = done ? Check : view.icon;
  // L'ocre est clair dans les deux thèmes : son encre reste foncée.
  const ink = done ? colors.card : isNext ? palettes.light.foreground : colors.primary;

  return (
    <View
      className={cn('flex-row items-center gap-3 py-3', !isFirst && 'border-t border-border')}
      testID={`step-${id}`}
    >
      <View
        accessible
        accessibilityLabel={
          done ? t('gettingStarted.done', { title }) : [title, text].filter(Boolean).join('. ')
        }
        className="min-w-0 flex-1 flex-row items-center gap-3"
      >
        <View
          className={cn(
            'h-[34px] w-[34px] items-center justify-center rounded-full',
            done ? 'bg-success' : isNext ? 'bg-ochre' : 'bg-muted',
          )}
        >
          <Icon size={18} color={ink} />
        </View>
        <View className="min-w-0 flex-1">
          <Text
            size="sm"
            weight="bold"
            tone={done ? 'muted' : 'default'}
            className={cn(done && 'line-through')}
          >
            {title}
          </Text>
          {!done && text ? (
            <Text size="xs" tone="muted">
              {text}
            </Text>
          ) : null}
        </View>
      </View>
      {action ? (
        <Button
          variant={isNext ? 'cta' : 'outline'}
          size="md"
          className="self-center"
          accessibilityLabel={`${t(action.label)} : ${title}`}
          onPress={() => router.navigate(action.href)}
        >
          {t(action.label)}
        </Button>
      ) : null}
    </View>
  );
}
