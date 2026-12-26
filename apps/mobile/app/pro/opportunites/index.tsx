import { useTranslation } from 'react-i18next';
import { ProOnly } from '@/features/pro/ProOnly';
import { OpportunitiesScreen } from '@/features/pro/opportunities/OpportunitiesScreen';

/** « Opportunités » (M-26), ouvertes depuis le tableau de bord ou « Mon profil ». */
export default function OpportunitiesRoute() {
  const { t } = useTranslation();
  return (
    <ProOnly title={t('opportunities.title')}>
      <OpportunitiesScreen />
    </ProOnly>
  );
}
