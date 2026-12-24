import * as Clipboard from 'expo-clipboard';
import { Check, Copy, Link2, Share } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Text } from '@/components/ui';
import { providerPageUrl } from '@/lib/site';
import { useThemeColors } from '@/theme/useTheme';
import { shareProvider } from '../shareProvider';

type SharePageSheetProps = {
  profile: { slug: string; displayName: string };
  visible: boolean;
  onClose(): void;
};

/** « Partager ma page » : le lien public, « Copier le lien » et le panneau de partage du téléphone. */
export function SharePageSheet({ profile, visible, onClose }: SharePageSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('profile.shareMine')}
      closeLabel={t('common.close')}
    >
      <ShareOptions
        url={providerPageUrl(profile.slug)}
        onShareWith={() => {
          // On ferme d'abord : le panneau du téléphone s'ouvre par-dessus la page, pas derrière le nôtre.
          onClose();
          void shareProvider(profile);
        }}
      />
    </BottomSheet>
  );
}

function ShareOptions({ url, onShareWith }: { url: string; onShareWith(): void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle');
  const copied = copy === 'done';
  const CopyIcon = copied ? Check : Copy;

  const copyLink = async () => {
    try {
      setCopy((await Clipboard.setStringAsync(url)) ? 'done' : 'failed');
    } catch {
      setCopy('failed');
    }
  };

  return (
    <>
      <Text size="sm" tone="muted">
        {t('profile.shareMineHint')}
      </Text>
      <View className="flex-row items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3">
        <Link2 size={18} color={colors['muted-foreground']} />
        <Text size="sm" weight="semibold" numberOfLines={1} selectable className="flex-1">
          {url.replace(/^https?:\/\//, '')}
        </Text>
      </View>
      <Button
        fullWidth
        icon={<CopyIcon size={18} color={colors['cta-foreground']} />}
        onPress={() => void copyLink()}
      >
        {t(copied ? 'profile.linkCopied' : 'profile.copyLink')}
      </Button>
      {copy === 'failed' ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {t('profile.copyFailed')}
        </Text>
      ) : null}
      <Button
        variant="outline"
        fullWidth
        icon={<Share size={18} color={colors.primary} />}
        onPress={onShareWith}
      >
        {t('profile.shareWith')}
      </Button>
    </>
  );
}
