import { useTranslation } from 'react-i18next';
import { ProOnly } from '@/features/pro/ProOnly';
import { OpportunityScreen } from '@/features/pro/opportunities/OpportunityScreen';

export default function OpportunityRoute() {
  const { t } = useTranslation();
  return (
    <ProOnly title={t('opportunities.detail.header')}>
      <OpportunityScreen />
    </ProOnly>
  );
}
