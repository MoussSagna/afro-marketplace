import { useTranslation } from 'react-i18next';
import { ClientOnly } from '@/features/auth/ClientOnly';
import { ConversationScreen } from '@/features/messaging/ConversationScreen';

export default function ConversationRoute() {
  const { t } = useTranslation();
  return (
    <ClientOnly title={t('tabs.messages')} reason={t('messages.signIn')}>
      <ConversationScreen />
    </ClientOnly>
  );
}
