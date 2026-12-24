import { selectionActions, TAB_BAR_SIZE, type ConversationAction } from '@afro/common';
import {
  Archive,
  ArchiveRestore,
  Check,
  EllipsisVertical,
  Mail,
  MailOpen,
  SquareCheckBig,
  Trash2,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOutDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmModal } from '@/components/ConfirmModal';
import { Heading, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/*
 * Animations légères (Reanimated, qui suit le réglage « Réduire les animations » du téléphone) : l'en-tête
 * apparaît en fondu, les cases rondes en petit zoom, la barre d'actions monte du bas (et y redescend).
 */
const HEADER_IN = FadeIn.duration(180);
const CIRCLE_IN = ZoomIn.duration(160);
const BAR_IN = FadeInDown.duration(220);
const BAR_OUT = FadeOutDown.duration(160);

/*
 * Les morceaux du mode sélection de l'onglet Messages, les mêmes que sur le site
 * (`apps/web/.../selection/SelectionControls.tsx`) et avec les mêmes textes (`messages.selection`,
 * dans `@afro/common`).
 */

const ACTION_ICONS: Record<ConversationAction, LucideIcon> = {
  read: MailOpen,
  unread: Mail,
  archive: Archive,
  unarchive: ArchiveRestore,
  delete: Trash2,
};

/**
 * Le bouton « ⋮ » de l'en-tête et son petit menu, ancré en haut à droite : « Choisir des discussions ».
 * Le fond et le bouton « retour » d'Android ferment le menu.
 */
export function MessagesOptionsMenu({ onChoose }: { onChoose(): void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('messages.selection.options')}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-muted"
      >
        <EllipsisVertical size={24} color={colors.foreground} strokeWidth={2} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        {open ? (
          <View className="flex-1">
            <Pressable
              className="absolute inset-0"
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              onPress={() => setOpen(false)}
            />
            <View
              accessibilityRole="menu"
              accessibilityLabel={t('messages.selection.menu')}
              accessibilityViewIsModal
              className="absolute right-4 min-w-[230px] rounded-2xl border border-border bg-card py-1.5"
              style={{ top: insets.top + 52, boxShadow: '0 12px 32px rgba(43, 26, 18, 0.22)' }}
            >
              <Pressable
                accessibilityRole="menuitem"
                accessibilityLabel={t('messages.selection.choose')}
                onPress={() => {
                  setOpen(false);
                  onChoose();
                }}
                className="min-h-touch flex-row items-center gap-3 px-4 py-3 active:bg-muted"
              >
                <SquareCheckBig size={20} color={colors.foreground} strokeWidth={2} />
                <Text weight="semibold">{t('messages.selection.choose')}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </Modal>
    </>
  );
}

/**
 * L'en-tête du mode sélection, à la place du titre « Messages » : « Annuler » à gauche, le nombre de
 * discussions cochées au milieu (« Choisir des discussions » tant qu'aucune ne l'est), « Toutes » /
 * « Aucune » à droite.
 */
export function SelectionHeader({
  count,
  allSelected,
  canSelect,
  onCancel,
  onToggleAll,
}: {
  count: number;
  allSelected: boolean;
  canSelect: boolean;
  onCancel(): void;
  onToggleAll(): void;
}) {
  const { t } = useTranslation();
  return (
    <Animated.View
      entering={HEADER_IN}
      className="h-[52px] flex-row items-center justify-between gap-2 px-3 pt-2"
    >
      <HeaderTextButton label={t('messages.selection.cancel')} onPress={onCancel} />
      <Heading level={3} numberOfLines={1} className="flex-1 text-center">
        {count === 0 ? t('messages.selection.choose') : t('messages.selection.selected', { count })}
      </Heading>
      <HeaderTextButton
        label={t(allSelected ? 'messages.selection.none' : 'messages.selection.all')}
        onPress={onToggleAll}
        disabled={!canSelect}
        bold
      />
    </Animated.View>
  );
}

function HeaderTextButton({
  label,
  onPress,
  disabled = false,
  bold = false,
}: {
  label: string;
  onPress(): void;
  disabled?: boolean;
  bold?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      className={cn(
        'min-h-touch min-w-[72px] justify-center rounded-full px-2 active:bg-muted',
        disabled && 'opacity-40',
      )}
    >
      <Text weight={bold ? 'bold' : 'semibold'} tone="primary" className="text-center">
        {label}
      </Text>
    </Pressable>
  );
}

/** La case ronde devant chaque conversation : un rond vide, ou plein (couleur principale) avec une coche. */
export function SelectCircle({ checked }: { checked: boolean }) {
  const colors = useThemeColors();
  return (
    <Animated.View
      entering={CIRCLE_IN}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      className={cn(
        'h-6 w-6 items-center justify-center rounded-full border-2',
        checked ? 'border-primary bg-primary' : 'border-clay',
      )}
    >
      {checked ? <Check size={15} color={colors['primary-foreground']} strokeWidth={3} /> : null}
    </Animated.View>
  );
}

/**
 * La barre d'actions du bas, à la place de la barre d'onglets (même place, même forme) : Lu, Non lu,
 * Archiver (Désarchiver dans « Archivées »), Supprimer. Grisée tant que rien n'est coché.
 */
export function SelectionActionBar({
  archivedView,
  disabled,
  onAction,
}: {
  archivedView: boolean;
  disabled: boolean;
  onAction(action: ConversationAction): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={BAR_IN}
      exiting={BAR_OUT}
      accessibilityRole="toolbar"
      accessibilityLabel={t('messages.selection.actions')}
      testID="selection-action-bar"
      className="absolute flex-row items-center rounded-3xl border border-border bg-card px-1"
      style={{
        left: TAB_BAR_SIZE.sideMargin,
        right: TAB_BAR_SIZE.sideMargin,
        bottom: insets.bottom + TAB_BAR_SIZE.bottomGap,
        height: TAB_BAR_SIZE.barHeight,
        boxShadow: '0 10px 30px rgba(43, 26, 18, 0.18)',
      }}
    >
      {selectionActions(archivedView).map((action) => {
        const Icon = ACTION_ICONS[action];
        const danger = action === 'delete';
        const color = danger ? colors.destructive : colors.foreground;
        const label = t(`messages.selection.${action}`);
        return (
          <Pressable
            key={action}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => onAction(action)}
            className={cn(
              'h-full flex-1 items-center justify-center gap-1 rounded-2xl active:bg-muted',
              disabled && 'opacity-40',
            )}
          >
            <Icon size={22} color={color} strokeWidth={2} />
            <Text size="xs" weight="semibold" tone={danger ? 'destructive' : 'default'}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

/** « Supprimer 2 discussions ? » : la même confirmation que les autres suppressions de l'app. */
export function DeleteConversationsModal({
  count,
  visible,
  pending,
  onCancel,
  onConfirm,
}: {
  count: number;
  visible: boolean;
  pending: boolean;
  onCancel(): void;
  onConfirm(): void;
}) {
  const { t } = useTranslation();
  return (
    <ConfirmModal
      visible={visible}
      onCancel={onCancel}
      onConfirm={onConfirm}
      icon={Trash2}
      title={t('messages.selection.deleteTitle', { count })}
      message={t('messages.selection.deleteHint', { count })}
      confirmLabel={t('messages.selection.deleteConfirm')}
      pending={pending}
    />
  );
}
