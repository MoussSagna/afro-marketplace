import type { RequestStep } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { dayMonthYear } from '@/lib/dates';

const DOTS: Record<RequestStep['state'], string> = {
  done: 'bg-cta',
  current: 'bg-cta',
  todo: 'bg-muted-foreground/40',
  stopped: 'bg-destructive',
};

/** « Suivi » : la demande étape par étape (reçue, devis, réponse du client, réservation). */
export function RequestSteps({ steps }: { steps: RequestStep[] }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (
    <Card className="gap-3 p-4">
      <Heading level={3}>{t('proRequests.followUp')}</Heading>
      {steps.map(({ id, version, at, state }) => {
        const name = t(`proRequests.steps.${id}`);
        const label = version ? t('proRequests.quoteVersion', { label: name, version }) : name;
        const text = at ? `${dayMonthYear(at, locale)} · ${label}` : label;
        return (
          <View
            key={id}
            accessible
            accessibilityLabel={
              state === 'current' ? t('proRequests.currentStep', { label: text }) : text
            }
            className="flex-row items-center gap-2"
          >
            {/* Le halo de l'étape en cours. */}
            <View
              className={cn(
                'h-[18px] w-[18px] items-center justify-center rounded-full',
                state === 'current' && 'bg-accent/40',
              )}
            >
              <View className={cn('h-2.5 w-2.5 rounded-full', DOTS[state])} />
            </View>
            <Text
              size="sm"
              weight={state === 'todo' ? 'regular' : 'semibold'}
              tone={state === 'todo' ? 'muted' : state === 'stopped' ? 'destructive' : 'default'}
              className="flex-1"
            >
              {text}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}
