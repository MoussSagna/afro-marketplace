import { useTranslation } from 'react-i18next';
import { ClientOnly } from '@/features/auth/ClientOnly';
import { RequestDetailScreen } from '@/features/requests/RequestDetailScreen';

export default function RequestRoute() {
  const { t } = useTranslation();
  return (
    <ClientOnly title={t('tabs.requests')} reason={t('requests.signIn')}>
      <RequestDetailScreen />
    </ClientOnly>
  );
}
