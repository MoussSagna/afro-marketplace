import {
  useMyProviderProfile,
  useUpdateMyProviderProfile,
  type MyProviderDetails,
  type UpdateProviderProfileInput,
} from '@afro/common';
import { useIsFocused, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlowHeader } from '@/components/FlowHeader';
import { QueryState } from '@/components/QueryState';
import { Button, EmptyState, Text } from '@/components/ui';
import { useHardwareBack } from '@/lib/useHardwareBack';
import { ONBOARDING_STEPS, resumeStep, SUMMARY_STEP } from './onboardingSteps';
import { OnboardingStepForm } from './OnboardingStepForm';
import { SummaryStep } from './SummaryStep';

/**
 * L'inscription d'un prestataire, en 7 étapes et un récapitulatif, comme `OnboardingPage` du site. Chaque étape
 * est enregistrée : on peut quitter et reprendre plus tard, ici ou sur le site.
 */
export function OnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const details = useMyProviderProfile();
  const status = details.data?.profile.status;
  const open = status === 'draft' || status === 'changes_requested';
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <QueryState
        isPending={details.isPending}
        isError={details.isError}
        onRetry={() => void details.refetch()}
        loadingLabel={t('proProfile.loading')}
      >
        {details.data && open ? (
          <Wizard details={details.data} />
        ) : (
          // Vient d'être envoyé, ou déjà passé par là (lien direct).
          <EmptyState
            className="flex-1"
            title={t(
              status === 'pending_review' ? 'proOnboarding.sentTitle' : 'proOnboarding.closedTitle',
            )}
            description={t(
              status === 'pending_review' ? 'proOnboarding.sentHint' : 'proOnboarding.closedHint',
            )}
            action={
              <Button onPress={() => router.dismissTo('/pro/profil')}>
                {t('pro.banner.pending_reviewCta')}
              </Button>
            }
          />
        )}
      </QueryState>
    </SafeAreaView>
  );
}

function Wizard({ details }: { details: MyProviderDetails }) {
  const { profile } = details;
  const { t } = useTranslation();
  const router = useRouter();
  const update = useUpdateMyProviderProfile();
  const [step, setStep] = useState(() => resumeStep(profile.onboardingStep));
  const goTo = (next: number) => {
    update.reset();
    setStep(next);
  };

  // « Retour » d'Android recule d'une étape, sauf si l'écran d'une formule est ouvert par-dessus.
  const focused = useIsFocused();
  const previous = useCallback(() => setStep((s) => Math.max(s - 1, 1)), []);
  useHardwareBack(focused && step > 1, previous);

  const save = (input: UpdateProviderProfileInput) => {
    const next = step + 1;
    update.mutate(
      { ...input, onboardingStep: Math.max(profile.onboardingStep, next) },
      { onSuccess: () => setStep(next) },
    );
  };

  const current = ONBOARDING_STEPS[step - 1];
  return (
    <>
      <FlowHeader
        step={step}
        lastStep={SUMMARY_STEP}
        text={t('events.form.progress', { step, total: SUMMARY_STEP })}
        onBack={() => goTo(step - 1)}
        onQuit={() => router.dismissTo('/pro')}
      />
      {profile.status === 'changes_requested' && profile.rejectionReason ? (
        <View className="mx-5 mt-3 rounded-2xl bg-warning-muted p-3">
          <Text size="sm">
            {t('proProfile.changesRequested', { reason: profile.rejectionReason })}
          </Text>
        </View>
      ) : null}
      {/* La clé change à chaque étape : le formulaire repart des valeurs enregistrées, en haut de page. */}
      <Animated.View key={step} entering={FadeIn.duration(220)} className="flex-1">
        {current ? (
          <OnboardingStepForm
            step={current}
            details={details}
            onSave={save}
            saving={update.isPending}
            error={update.isError ? update.error : undefined}
          />
        ) : (
          <SummaryStep details={details} onGoToStep={goTo} />
        )}
      </Animated.View>
    </>
  );
}
