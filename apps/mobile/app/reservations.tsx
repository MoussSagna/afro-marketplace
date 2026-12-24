import { useTranslation } from 'react-i18next';
import { ClientOnly } from '@/features/auth/ClientOnly';
import { BookingsScreen } from '@/features/bookings/BookingsScreen';

export default function BookingsRoute() {
  const { t } = useTranslation();
  return (
    <ClientOnly title={t('bookings.title')} reason={t('bookings.signIn')}>
      <BookingsScreen />
    </ClientOnly>
  );
}
