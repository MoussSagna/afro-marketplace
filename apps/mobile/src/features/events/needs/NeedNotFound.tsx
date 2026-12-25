import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, EmptyState } from '@/components/ui';

/** Besoin inconnu, événement d'un autre compte, ou besoin fermé qu'on voudrait modifier. */
export function NeedNotFound() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <EmptyState
      className="flex-1"
      title={t('events.needs.detail.notFound')}
      description={t('events.needs.detail.notFoundHint')}
      action={
        <Button variant="outline" size="md" onPress={() => router.dismissTo('/evenements')}>
          {t('events.detail.backToList')}
        </Button>
      }
    />
  );
}
