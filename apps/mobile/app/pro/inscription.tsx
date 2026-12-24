import { useTranslation } from 'react-i18next';
import { ProOnly } from '@/features/pro/ProOnly';
import { OnboardingScreen } from '@/features/pro/onboarding/OnboardingScreen';

/** L'inscription d'un prestataire, étape par étape, jusqu'à l'envoi de son profil en validation. */
export default function ProOnboardingRoute() {
  const { t } = useTranslation();
  return (
    <ProOnly title={t('proProfile.title')}>
      <OnboardingScreen />
    </ProOnly>
  );
}
