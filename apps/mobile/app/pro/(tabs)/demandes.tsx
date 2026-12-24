import { useTranslation } from 'react-i18next';
import { ProOnly } from '@/features/pro/ProOnly';
import { ProRequestsScreen } from '@/features/pro/requests/ProRequestsScreen';

export default function ProDemandesTab() {
  const { t } = useTranslation();
  return (
    <ProOnly title={t('tabs.requests')}>
      <ProRequestsScreen />
    </ProOnly>
  );
}
