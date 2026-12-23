import { useTranslation } from 'react-i18next';
import { ClientOnly } from '@/features/auth/ClientOnly';
import { MyReviewsScreen } from '@/features/reviews/MyReviewsScreen';

/** « Mes avis », ouvert depuis « Mon compte » ; `/avis/[id]` ouvre le formulaire d'une réservation. */
export default function MyReviewsRoute() {
  const { t } = useTranslation();
  return (
    <ClientOnly title={t('myReviews.title')} reason={t('myReviews.signIn')}>
      <MyReviewsScreen />
    </ClientOnly>
  );
}
