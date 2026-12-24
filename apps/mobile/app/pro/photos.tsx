import { useTranslation } from 'react-i18next';
import { ProOnly } from '@/features/pro/ProOnly';
import { PhotosScreen } from '@/features/pro/profile-edit/PhotosScreen';

/** Les photos du profil, ouvertes depuis « Mon profil ». */
export default function ProPhotosRoute() {
  const { t } = useTranslation();
  return (
    <ProOnly title={t('proProfile.photos')}>
      <PhotosScreen />
    </ProOnly>
  );
}
