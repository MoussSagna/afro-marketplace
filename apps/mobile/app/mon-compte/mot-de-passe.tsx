import { useTranslation } from 'react-i18next';
import { SignInRequired } from '@/features/auth/SignInRequired';
import { PasswordScreen } from '@/features/account/PasswordScreen';

export default function AccountPasswordRoute() {
  const { t } = useTranslation();
  return (
    <SignInRequired title={t('tabs.account')} reason={t('account.signIn')}>
      <PasswordScreen />
    </SignInRequired>
  );
}
