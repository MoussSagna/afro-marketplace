import {
  MAX_GALLERY_PHOTOS,
  PROFILE_REQUIREMENTS,
  useAddMedia,
  useDeleteMedia,
  useMyProviderProfile,
  type Media,
  type MyProviderDetails,
} from '@afro/common';
import { ImagePlus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmModal } from '@/components/ConfirmModal';
import { QueryState } from '@/components/QueryState';
import { BackHeader, Badge, Button, EmptyState, Photo, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { photoUrl, pickPhotos } from '@/lib/pickPhotos';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';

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

function Gallery({ details: { media, profile } }: { details: MyProviderDetails }) {
  const { t } = useTranslation();
  const [toRemove, setToRemove] = useState<Media | null>(null);
  const images = media.filter((m) => m.type === 'image');
  const missing = PROFILE_REQUIREMENTS.minImages - images.length;

  return (
    <>
      {images.length === 0 ? (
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
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {images.map((image, index) => (
              <GalleryPhoto
                key={image.id}
                url={image.url}
                position={index + 1}
                isCover={image.url === profile.coverUrl}
                onRemove={() => setToRemove(image)}
              />
            ))}
          </View>
        </ScrollView>
      )}
      <View className="gap-2 border-t border-border bg-background px-5 pb-2 pt-3">
        <Text size="sm" tone="muted" className="text-center" accessibilityLiveRegion="polite">
          {missing > 0
            ? t('proPhotos.missing', { count: missing, min: PROFILE_REQUIREMENTS.minImages })
            : t('proPhotos.count', { count: images.length, max: MAX_GALLERY_PHOTOS })}
        </Text>
        <AddPhotos room={MAX_GALLERY_PHOTOS - media.length} />
      </View>
      <RemovePhotoModal photo={toRemove} onClose={() => setToRemove(null)} />
    </>
  );
}

function GalleryPhoto({
  url,
  position,
  isCover,
  onRemove,
}: {
  url: string;
  position: number;
  isCover: boolean;
  onRemove(): void;
}) {
  const { t } = useTranslation();
  return (
    <View className="w-[48.5%] overflow-hidden rounded-2xl">
      <Photo
        uri={url}
        alt={t(isCover ? 'proPhotos.coverPhoto' : 'proPhotos.photo', { index: position })}
        className="aspect-[3/2] w-full"
      />
      {isCover ? (
        <Badge variant="sun" className="absolute bottom-2 left-2">
          {t('proPhotos.cover')}
        </Badge>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('proPhotos.remove', { index: position })}
        onPress={onRemove}
        className="absolute right-1 top-1 h-11 w-11 items-center justify-center active:opacity-70"
      >
        <View className="h-9 w-9 items-center justify-center rounded-full bg-black/60">
          <Trash2 size={18} color={palettes.light.card} />
        </View>
      </Pressable>
    </View>
  );
}

/** Le bouton du bas : choisir des photos, puis les envoyer une par une, dans l'ordre. */
function AddPhotos({ room }: { room: number }) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const add = useAddMedia();
  const [sending, setSending] = useState<{ index: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose() {
    setError(null);
    try {
      const photos = await pickPhotos(room);
      for (const [i, photo] of photos.entries()) {
        setSending({ index: i + 1, total: photos.length });
        let url: string;
        try {
          url = await photoUrl(photo);
        } catch {
          setError(t('account.photoError'));
          return;
        }
        await add.mutateAsync({ type: 'image', url });
      }
    } catch (e) {
      // Les photos déjà envoyées restent : la grille et le compteur montrent où on en est.
      setError(apiError(e));
    } finally {
      setSending(null);
    }
  }

  if (room <= 0) {
    return (
      <Text size="sm" className="text-center">
        {t('proPhotos.full')}
      </Text>
    );
  }
  return (
    <>
      {sending ? (
        <Text size="sm" className="text-center" accessibilityLiveRegion="polite">
          {t('proPhotos.sending', sending)}
        </Text>
      ) : null}
      {error ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert" className="text-center">
          {error}
        </Text>
      ) : null}
      <Button
        fullWidth
        loading={sending !== null}
        icon={<ImagePlus size={18} color={colors['cta-foreground']} />}
        onPress={() => void choose()}
      >
        {t('proPhotos.add')}
      </Button>
    </>
  );
}

function RemovePhotoModal({ photo, onClose }: { photo: Media | null; onClose(): void }) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const remove = useDeleteMedia();
  const close = () => {
    remove.reset();
    onClose();
  };
  return (
    <ConfirmModal
      visible={photo !== null}
      onCancel={close}
      onConfirm={() => photo && remove.mutate(photo.id, { onSuccess: close })}
      icon={Trash2}
      title={t('proPhotos.removeTitle')}
      message={t('proPhotos.removeMessage')}
      confirmLabel={t('proPhotos.removeYes')}
      pending={remove.isPending}
      error={remove.isError ? apiError(remove.error) : null}
    />
  );
}
