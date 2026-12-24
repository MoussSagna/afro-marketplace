import { MAX_GALLERY_PHOTOS, useMyProviderProfile, type MyProviderDetails } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryState } from '@/components/QueryState';
import { BackHeader, EmptyState, Text } from '@/components/ui';
import { AddPhotos, PhotoCount, PhotoGrid } from './PhotoGallery';

/** Les photos du profil prestataire (comme `GalleryEditor` du site) : en ajouter plusieurs d'un coup, en supprimer. */
export function PhotosScreen() {
  const { t } = useTranslation();
  const details = useMyProviderProfile();
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <BackHeader title={t('proProfile.photos')} />
      <QueryState
        isPending={details.isPending}
        isError={details.isError}
        onRetry={() => void details.refetch()}
        loadingLabel={t('proProfile.loading')}
      >
        {details.data ? <Gallery details={details.data} /> : null}
      </QueryState>
    </SafeAreaView>
  );
}

function Gallery({ details }: { details: MyProviderDetails }) {
  const { t } = useTranslation();
  const { media } = details;
  return (
    <>
      {media.length === 0 ? (
        <EmptyState
          className="flex-1"
          title={t('proPhotos.empty')}
          description={t('proPhotos.emptyHint')}
        />
      ) : (
        <ScrollView contentContainerClassName="gap-3 px-5 pb-6 pt-1">
          <Text size="sm" tone="muted">
            {t('proPhotos.coverHint')}
          </Text>
          <PhotoGrid details={details} />
        </ScrollView>
      )}
      <View className="gap-2 border-t border-border bg-background px-5 pb-2 pt-3">
        <PhotoCount media={media} />
        <AddPhotos room={MAX_GALLERY_PHOTOS - media.length} />
      </View>
    </>
  );
}
