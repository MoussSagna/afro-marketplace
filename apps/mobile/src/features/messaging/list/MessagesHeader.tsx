import { useRouter } from 'expo-router';
import { Search, SquarePen } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { HeaderIconButton, SearchField } from '@/components/HeaderSearch';
import { Heading } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

type MessagesHeaderProps = {
  /** Le champ de recherche est ouvert. */
  searching: boolean;
  onToggleSearch(): void;
  query: string;
  onChangeQuery(query: string): void;
  /** « Nouvelle conversation » : côté client seulement (un prestataire ne démarre pas d'échange). */
  canCompose: boolean;
  placeholder: string;
  /** Le bouton « ⋮ » (« Choisir des discussions »), tout à droite. */
  options?: React.ReactNode;
};

/**
 * Le haut de l'onglet Messages : le titre, la loupe, « Nouvelle conversation » et « ⋮ ».
 * La loupe ouvre un champ sous le titre ; la liste se filtre à chaque lettre.
 * « Nouvelle conversation » reprend le parcours existant : on contacte un prestataire
 * depuis la Recherche (fiche → demande de devis), ce qui ouvre la conversation.
 */
export function MessagesHeader({
  searching,
  onToggleSearch,
  query,
  onChangeQuery,
  canCompose,
  placeholder,
  options,
}: MessagesHeaderProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();

  return (
    <View className="px-5 pt-2">
      <View className="flex-row items-center justify-between">
        <Heading>{t('messages.title')}</Heading>
        <View className="-mr-2 flex-row items-center gap-1">
          <HeaderIconButton
            label={t(searching ? 'messages.closeSearch' : 'messages.search')}
            active={searching}
            onPress={onToggleSearch}
          >
            <Search size={24} color={colors.foreground} strokeWidth={2} />
          </HeaderIconButton>
          {canCompose ? (
            <HeaderIconButton
              label={t('messages.newConversation')}
              hint={t('messages.newConversationHint')}
              onPress={() => router.navigate('/')}
            >
              <SquarePen size={24} color={colors.foreground} strokeWidth={2} />
            </HeaderIconButton>
          ) : null}
          {options}
        </View>
      </View>

      {searching ? (
        <SearchField
          value={query}
          onChange={onChangeQuery}
          placeholder={placeholder}
          clearLabel={t('messages.clearSearch')}
        />
      ) : null}
    </View>
  );
}
