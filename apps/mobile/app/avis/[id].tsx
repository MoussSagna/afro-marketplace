import { useTranslation } from 'react-i18next';
import { ClientOnly } from '@/features/auth/ClientOnly';
import { LeaveReviewScreen } from '@/features/reviews/LeaveReviewScreen';

export default function ReviewRoute() {
  const { t } = useTranslation();
  return (
    <ClientOnly title={t('review.title')} reason={t('bookings.signIn')}>
      <LeaveReviewScreen />
    </ClientOnly>
  );
}
