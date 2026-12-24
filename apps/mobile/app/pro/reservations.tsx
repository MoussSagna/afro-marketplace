import { useTranslation } from 'react-i18next';
import { ProOnly } from '@/features/pro/ProOnly';
import { ProBookingsScreen } from '@/features/pro/bookings/ProBookingsScreen';

/** Les réservations du prestataire (M-24), ouvertes depuis « Mon profil » ou le tableau de bord. */
export default function ProBookingsRoute() {
  const { t } = useTranslation();
  return (
    <ProOnly title={t('proBookings.title')}>
      <ProBookingsScreen />
    </ProOnly>
  );
}
