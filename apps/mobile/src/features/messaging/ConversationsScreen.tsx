import type { Side } from '@afro/common';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TabRootHeader, useTabRootHeader } from '@/components/dynamic-header';
import { useWaitsForNetwork } from '@/lib/network';
import { useThemeColors } from '@/theme/useTheme';
import { TAB_BAR_SPACE } from '../navigation/GlassTabBar';
import { useCollapseOnScroll } from '../navigation/useCollapseOnScroll';
import {
  conversationCounts,
  visibleConversations,
  type ConversationEntry,
  type ConversationFilter,
} from './conversationList';
import { ConversationItem } from './list/ConversationItem';
import { ConversationSkeleton } from './list/ConversationSkeleton';
import { MessagesEmptyState } from './list/MessagesEmptyState';
import { MessagesFilters } from './list/MessagesFilters';
import { MessagesHeader } from './list/MessagesHeader';
import { ProMessagesFilters } from './list/ProMessagesFilters';
import { ProMessagesHeader } from './list/ProMessagesHeader';
import {
  DeleteConversationsModal,
  MessagesOptionsMenu,
  SelectionActionBar,
  SelectionHeader,
} from './selection/SelectionControls';
import { useSelectionMode } from './selection/useSelectionMode';
import { useConversationList } from './useConversationList';

/** Ce qu'on lit quand une pastille ne contient aucune conversation (« Archivées » a son propre texte). */
const EMPTY_TEXTS = {
  unread: { title: 'messages.noUnreadTitle', hint: 'messages.noUnreadHint' },
  requests: { title: 'messages.noRequestsTitle', hint: 'messages.noRequestsHint' },
  quotes: { title: 'messages.noQuotesTitle', hint: 'messages.noQuotesHint' },
  bookings: { title: 'messages.noBookingsTitle', hint: 'messages.noBookingsHint' },
} as const;

/**
 * L'onglet Messages (C4, refonte du 28/11/2026) : une conversation par demande de devis,
 * la plus récente en haut, rafraîchie toutes les 7 s.
 * - En-tête : titre, loupe (recherche instantanée par nom ou catégorie), « Nouvelle conversation »,
 *   et « ⋮ » → « Choisir des discussions » (le mode sélection, aussi par un appui long sur une ligne).
 * - Pastilles : Tous, Non lus (n), Devis, Réservations, Archivées. Une conversation archivée ne se voit que dans
 *   « Archivées » ; elle en sort toute seule quand l'autre personne écrit.
 * - Lignes : avatar, nom (+ badge vérifié), catégorie, dernier message, date, non-lus.
 * - Mode sélection : cases rondes, « Annuler » / « N sélectionnées » / « Toutes », et la barre
 *   d'actions (Lu, Non lu, Archiver ou Désarchiver, Supprimer) à la place de la barre d'onglets.
 * Côté prestataire (S5), la même liste au nom des clients, sans « Nouvelle conversation » ; depuis le sprint T6,
 * comme le site : recherche toujours visible à la place du titre, pastille « Demandes », et
 * l'état de la demande sur chaque ligne.
 */
export function ConversationsScreen({ side = 'client' }: { side?: Side }) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const list = useConversationList(side);
  const waitsForNetwork = useWaitsForNetwork();
  const header = useTabRootHeader(useCollapseOnScroll());
  const [filter, setFilter] = useState<ConversationFilter>('all');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const counts = useMemo(() => conversationCounts(list.entries), [list.entries]);
  const shown = useMemo(
    () => visibleConversations(list.entries, filter, query),
    [list.entries, filter, query],
  );
  const shownIds = useMemo(() => shown.map((e) => e.summary.conversation.id), [shown]);
  const selection = useSelectionMode(shownIds);
  const { start: startSelection } = selection;
  const archivedView = filter === 'archived';

  // Le titre « Messages » revient en fondu après le mode sélection (pas à l'ouverture de l'onglet).
  const [selectedOnce, setSelectedOnce] = useState(false);
  // Entrer dans le mode sélection ferme la recherche (comme sur le site).
  const startSelecting = useCallback(
    (firstId?: string) => {
      setSelectedOnce(true);
      setSearching(false);
      setQuery('');
      startSelection(firstId);
    },
    [startSelection],
  );

  // La roue « tirer pour rafraîchir » ne tourne que si on a tiré : le rechargement automatique (toutes
  // les 7 s, et après une action du mode sélection) ne doit pas faire sauter la liste vers le bas.
  const [pulling, setPulling] = useState(false);
  const pullToRefresh = () => {
    setPulling(true);
    void list.refetch().finally(() => setPulling(false));
  };

  const toggleSearch = () => {
    setSearching((open) => !open);
    setQuery('');
  };

  const empty = () => {
    if (list.entries.length === 0) {
      return (
        <MessagesEmptyState
          kind="empty"
          title={t('messages.emptyTitle')}
          description={t(side === 'client' ? 'messages.emptyHint' : 'messages.emptyHintPro')}
          actionLabel={side === 'client' ? t('messages.findProvider') : undefined}
          onAction={() => router.navigate('/')}
        />
      );
    }
    if (query.trim()) {
      return (
        <MessagesEmptyState
          kind="search"
          title={t('messages.noResultTitle')}
          description={t('messages.noResultHint')}
          actionLabel={t('messages.clearSearch')}
          onAction={() => setQuery('')}
        />
      );
    }
    // Toutes archivées : « Tous » n'a rien à montrer, mais on ne dit pas « Pas encore de messages ».
    if (filter === 'all' && counts.all === 0) {
      return (
        <MessagesEmptyState
          kind="archived"
          title={t('messages.allArchivedTitle')}
          description={t('messages.allArchivedHint')}
          actionLabel={t('messages.showArchived')}
          onAction={() => setFilter('archived')}
        />
      );
    }
    if (archivedView) {
      return (
        <MessagesEmptyState
          kind="archived"
          title={t('messages.selection.emptyArchived')}
          actionLabel={t('messages.showAll')}
          onAction={() => setFilter('all')}
        />
      );
    }
    const kind = filter === 'all' ? 'unread' : filter;
    return (
      <MessagesEmptyState
        kind={kind}
        title={t(EMPTY_TEXTS[kind].title)}
        description={t(EMPTY_TEXTS[kind].hint)}
        actionLabel={t('messages.showAll')}
        onAction={() => setFilter('all')}
      />
    );
  };

  const Filters = side === 'client' ? MessagesFilters : ProMessagesFilters;
  const options =
    list.entries.length > 0 ? <MessagesOptionsMenu onChoose={() => startSelecting()} /> : null;

  // Client : le grand titre et les pastilles défilent avec la liste, puis la barre fine prend le relais. Pendant
  // un chargement ou une erreur (pas de liste), ils restent au-dessus. Prestataire : une recherche toujours
  // visible à la place du titre, donc tout reste en haut.
  const showsList = !list.isPending && !list.isError;
  const scrollsTitle = side === 'client' && showsList;
  const top = (
    <>
      {selection.active ? null : (
        <Animated.View
          {...header.titleProps}
          entering={selectedOnce ? FadeIn.duration(180) : undefined}
        >
          {side === 'client' ? (
            <MessagesHeader
              searching={searching}
              onToggleSearch={toggleSearch}
              query={query}
              onChangeQuery={setQuery}
              placeholder={t('messages.searchPlaceholder')}
              options={options}
            />
          ) : (
            <ProMessagesHeader query={query} onChangeQuery={setQuery} options={options} />
          )}
        </Animated.View>
      )}
      {list.entries.length > 0 ? (
        <Filters value={filter} onChange={setFilter} counts={counts} />
      ) : null}
    </>
  );

  const body = () => {
    if (list.isPending && waitsForNetwork) {
      return (
        <MessagesEmptyState
          kind="error"
          title={t('common.offline')}
          description={t('common.offlineHint')}
        />
      );
    }
    if (list.isPending) return <ConversationSkeleton />;
    if (list.isError) {
      return (
        <MessagesEmptyState
          kind="error"
          title={t('messages.loadErrorTitle')}
          description={t('messages.loadErrorHint')}
          actionLabel={t('common.retry')}
          onAction={() => void list.refetch()}
        />
      );
    }
    return (
      <FlatList
        data={shown}
        keyExtractor={(entry) => entry.summary.conversation.id}
        accessibilityLabel={t('messages.list')}
        extraData={selection.selected}
        renderItem={({ item }: { item: ConversationEntry }) => (
          <ConversationItem
            entry={item}
            side={side}
            selecting={selection.active}
            checked={selection.selected.includes(item.summary.conversation.id)}
            onToggle={selection.toggle}
            onLongPress={startSelecting}
          />
        )}
        ItemSeparatorComponent={Separator}
        {...header.scrollProps}
        testID="conversations-list"
        ListHeaderComponent={scrollsTitle ? top : undefined}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={pullToRefresh} tintColor={colors.ochre} />
        }
        ListEmptyComponent={empty()}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {selection.active ? (
        <SelectionHeader
          count={selection.selected.length}
          allSelected={selection.allSelected}
          canSelect={shown.length > 0}
          onCancel={selection.stop}
          onToggleAll={selection.toggleAll}
        />
      ) : null}
      {scrollsTitle ? null : top}
      <View className="flex-1 pt-1">{body()}</View>
      {scrollsTitle ? (
        <TabRootHeader
          {...header.barProps}
          title={t('messages.title')}
          enabled={!selection.active}
        />
      ) : null}

      {selection.active ? (
        <SelectionActionBar
          archivedView={archivedView}
          disabled={selection.selected.length === 0 || selection.pending}
          onAction={selection.onAction}
        />
      ) : null}
      <DeleteConversationsModal
        count={selection.selected.length}
        visible={selection.confirming}
        pending={selection.pending}
        onCancel={selection.cancelDelete}
        onConfirm={selection.confirmDelete}
      />
    </SafeAreaView>
  );
}

/** Le trait fin entre deux conversations, aligné sur le bord gauche de la liste. */
function Separator() {
  return <View className="ml-5 bg-border" style={{ height: StyleSheet.hairlineWidth * 2 }} />;
}
