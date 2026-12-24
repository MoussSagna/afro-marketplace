import {
  MAX_GALLERY_PHOTOS,
  PROFILE_REQUIREMENTS,
  useAddMedia,
  useDeleteMedia,
  type Media,
  type MyProviderDetails,
} from '@afro/common';
import { ImagePlus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { ConfirmModal } from '@/components/ConfirmModal';
import { Badge, Button, Photo, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { photoUrl, pickPhotos } from '@/lib/pickPhotos';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';

/** Les photos du profil, deux par ligne, chacune avec sa corbeille. La couverture porte une étiquette. */
export function PhotoGrid({ details: { media, profile } }: { details: MyProviderDetails }) {
  const [toRemove, setToRemove] = useState<Media | null>(null);
  return (
    <>
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {media
          .filter((m) => m.type === 'image')
          .map((image, index) => (
            <GalleryPhoto
              key={image.id}
              url={image.url}
              position={index + 1}
              isCover={image.url === profile.coverUrl}
              onRemove={() => setToRemove(image)}
            />
          ))}
      </View>
      <RemovePhotoModal photo={toRemove} onClose={() => setToRemove(null)} />
    </>
  );
}

/** « Encore 2 photos pour atteindre le minimum de 3 », puis « 4 / 20 photos ». */
export function PhotoCount({ media }: { media: Media[] }) {
  const { t } = useTranslation();
  const count = media.filter((m) => m.type === 'image').length;
  const missing = PROFILE_REQUIREMENTS.minImages - count;
  return (
    <Text size="sm" tone="muted" className="text-center" accessibilityLiveRegion="polite">
      {missing > 0
        ? t('proPhotos.missing', { count: missing, min: PROFILE_REQUIREMENTS.minImages })
        : t('proPhotos.count', { count, max: MAX_GALLERY_PHOTOS })}
    </Text>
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

/** Le bouton d'ajout : choisir des photos, puis les envoyer une par une, dans l'ordre. */
export function AddPhotos({
  room,
  variant,
  onSendingChange,
}: {
  room: number;
  /** « outline » quand l'écran a déjà un bouton principal. */
  variant?: 'outline';
  /** Pour bloquer ce qui ferait quitter l'écran pendant l'envoi. */
  onSendingChange?(sending: boolean): void;
}) {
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
        onSendingChange?.(true);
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
      onSendingChange?.(false);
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
        variant={variant}
        fullWidth
        loading={sending !== null}
        icon={<ImagePlus size={18} color={variant ? colors.primary : colors['cta-foreground']} />}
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
