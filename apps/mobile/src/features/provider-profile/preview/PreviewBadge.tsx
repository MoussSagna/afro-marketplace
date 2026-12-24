import { Eye } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { palettes } from '@/theme/palette';

/** « Aperçu · vue client », posé sur la photo : le prestataire regarde sa propre page. Sombre dans les deux thèmes. */
export function PreviewBadge() {
  const { t } = useTranslation();
  return (
    <View
      className="flex-row items-center gap-1.5 rounded-full px-3.5 py-2"
      style={{ backgroundColor: 'rgba(43, 26, 18, 0.72)' }}
    >
      <Eye size={16} color={palettes.light.accent} />
      <Text size="xs" weight="bold" className="text-white">
        {t('profile.previewBadge')}
      </Text>
    </View>
  );
}
