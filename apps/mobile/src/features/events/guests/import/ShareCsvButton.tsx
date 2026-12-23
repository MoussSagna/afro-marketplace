import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Text } from '@/components/ui';
import { shareCsv } from '@/lib/shareCsv';

/** Un bouton qui donne un fichier CSV (modèle, lignes rejetées) par le panneau de partage du téléphone. */
export function ShareCsvButton({
  fileName,
  content,
  icon,
  children,
}: {
  fileName: string;
  content: string;
  icon: ReactNode;
  children: string;
}) {
  const { t } = useTranslation();
  const [sharing, setSharing] = useState(false);
  const [failed, setFailed] = useState(false);

  async function share() {
    setSharing(true);
    setFailed(false);
    try {
      await shareCsv(fileName, content);
    } catch {
      setFailed(true);
    } finally {
      setSharing(false);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="md"
        fullWidth
        className="mt-1.5"
        loading={sharing}
        onPress={() => void share()}
        icon={icon}
      >
        {children}
      </Button>
      {failed ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {t('events.guestList.exportFailedHint')}
        </Text>
      ) : null}
    </>
  );
}
