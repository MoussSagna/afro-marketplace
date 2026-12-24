import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { SearchField } from '@/components/HeaderSearch';

/** Le haut des Messages du prestataire, comme « Demandes reçues » : pas de titre, la recherche toujours là, et « ⋮ ». */
export function ProMessagesHeader({
  query,
  onChangeQuery,
  options,
}: {
  query: string;
  onChangeQuery(query: string): void;
  /** Le bouton « ⋮ » (« Choisir des discussions »). */
  options?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <View className="flex-row items-center gap-1 px-5 pt-2">
      <SearchField
        value={query}
        onChange={onChangeQuery}
        placeholder={t('messages.searchPlaceholderPro')}
        clearLabel={t('messages.clearSearch')}
        autoFocus={false}
        className="h-11 flex-1"
      />
      {options ? <View className="-mr-2">{options}</View> : null}
    </View>
  );
}
