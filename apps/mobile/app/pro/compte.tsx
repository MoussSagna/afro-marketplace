import { useTranslation } from 'react-i18next';
import { AccountScreen } from '@/features/account/AccountScreen';
import { ProOnly } from '@/features/pro/ProOnly';

/** « Mon compte » du prestataire, ouvert depuis l'onglet Profil (même adresse que le site). */
export default function ProAccountRoute() {
  const { t } = useTranslation();
  return (
    <ProOnly title={t('account.screenTitle')} needsProfile={false}>
      <AccountScreen />
    </ProOnly>
  );
}
