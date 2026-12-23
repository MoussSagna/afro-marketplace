import { EVENT_GUEST_IMPORT_MAX, eventGuestCsvTemplate, type GuestCsvFile } from '@afro/common';
import { Download, FileSpreadsheet, FolderOpen } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { ShareCsvButton } from './ShareCsvButton';
import { pickGuestCsv } from './pickGuestCsv';

/** Étape 1 de l'import : choisir le fichier, ou prendre le modèle à remplir. */
export function FileStep({ onFile }: { onFile(file: GuestCsvFile): void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose() {
    setReading(true);
    setError(null);
    try {
      const result = await pickGuestCsv();
      if (!result) return;
      if ('file' in result) onFile(result.file);
      else {
        setError(
          t(`events.guestImport.errors.${result.error}`, {
            lines: result.lines,
            max: EVENT_GUEST_IMPORT_MAX,
          }),
        );
      }
    } catch {
      setError(t('events.guestImport.errors.unreadable'));
    } finally {
      setReading(false);
    }
  }

  return (
    <ScrollView
      contentContainerClassName="gap-4 px-5 pt-2"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      <Card className="items-center gap-3 px-5 py-6">
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <FileSpreadsheet size={30} color={colors.primary} />
        </View>
        <Text className="text-center">{t('events.guestImport.intro')}</Text>
        <Button
          fullWidth
          loading={reading}
          onPress={() => void choose()}
          icon={<FolderOpen size={20} color={colors['cta-foreground']} />}
        >
          {t('events.guestImport.choose')}
        </Button>
        <Text size="xs" tone="muted" className="text-center">
          {t('events.guestImport.limits', { max: EVENT_GUEST_IMPORT_MAX })}
        </Text>
        {error ? (
          <Text size="sm" tone="destructive" accessibilityRole="alert" className="text-center">
            {error}
          </Text>
        ) : null}
      </Card>
      <Card className="gap-1.5 p-4">
        <Text weight="bold">{t('events.guestImport.needTitle')}</Text>
        <Text size="sm" tone="muted">
          {t('events.guestImport.needHint')}
        </Text>
      </Card>
      <Card className="gap-1.5 p-4">
        <Text weight="bold">{t('events.guestImport.templateTitle')}</Text>
        <Text size="sm" tone="muted">
          {t('events.guestImport.templateHint')}
        </Text>
        <ShareCsvButton
          fileName={t('events.guestImport.templateFile')}
          content={eventGuestCsvTemplate()}
          icon={<Download size={18} color={colors.primary} />}
        >
          {t('events.guestImport.template')}
        </ShareCsvButton>
      </Card>
    </ScrollView>
  );
}
