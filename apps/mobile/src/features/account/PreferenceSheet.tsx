import { Check } from 'lucide-react-native';
import { forwardRef, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { Button, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

export type PreferenceOption<T extends string> = {
  value: T;
  label: string;
  /** Une précision sous le libellé (« Suit le réglage de ton téléphone »). */
  hint?: string;
  /** L'icône à gauche (icône Lucide ou drapeau). */
  icon: ReactNode;
};

type PreferenceSheetProps<T extends string> = {
  title: string;
  subtitle: string;
  options: ReadonlyArray<PreferenceOption<T>>;
  /** Le réglage actuel (celui du store). */
  value: T;
  onApply(value: T): void;
  /**
   * true : le choix s'applique dès qu'on touche une option (aperçu en direct), le bouton dit « Terminé ».
   * false : on choisit, puis « Appliquer » enregistre et ferme ; fermer sans valider ne change rien.
   */
  applyOnSelect?: boolean;
  /** Libellé du bouton du bas (« Appliquer » ou « Terminé »). */
  buttonLabel: string;
  closeLabel: string;
};

/**
 * Le panneau du bas des réglages (Apparence, Langue), sur AppBottomSheet (@gorhom/bottom-sheet) :
 * titre et phrase à gauche, croix à droite, une option par ligne (icône, libellé, rond à cocher),
 * l'option choisie sur fond ocre clair, et le bouton en bas. Hauteur ajustée au contenu.
 * Ouverture par une ref : `sheet.current?.present()` (repart du réglage actuel).
 */
function PreferenceSheetInner<T extends string>(
  {
    title,
    subtitle,
    options,
    value,
    onApply,
    applyOnSelect = false,
    buttonLabel,
    closeLabel,
  }: PreferenceSheetProps<T>,
  ref: React.ForwardedRef<AppBottomSheetRef>,
) {
  const sheet = useRef<AppBottomSheetRef>(null);
  const [draft, setDraft] = useState<T>(value);
  const selected = applyOnSelect ? value : draft;

  useImperativeHandle(ref, () => ({
    present: () => {
      setDraft(value);
      sheet.current?.present();
    },
    dismiss: () => sheet.current?.dismiss(),
  }));

  const choose = (next: T) => {
    if (applyOnSelect) onApply(next);
    else setDraft(next);
  };

  return (
    <AppBottomSheet
      ref={sheet}
      variant="settings"
      fitContent
      title={title}
      subtitle={subtitle}
      closeLabel={closeLabel}
      footer={
        <Button
          fullWidth
          onPress={() => {
            if (!applyOnSelect && draft !== value) onApply(draft);
            sheet.current?.dismiss();
          }}
        >
          {buttonLabel}
        </Button>
      }
    >
      <View accessibilityRole="radiogroup" accessibilityLabel={title} className="px-4 pt-1">
        {options.map((option, index) => {
          const on = option.value === selected;
          const nextOn = options[index + 1]?.value === selected;
          return (
            <OptionRow
              key={option.value}
              option={option}
              on={on}
              // Pas de trait sous la dernière ligne, ni autour de la ligne choisie (fond ocre).
              divider={index < options.length - 1 && !on && !nextOn}
              onPress={() => choose(option.value)}
            />
          );
        })}
      </View>
    </AppBottomSheet>
  );
}

export const PreferenceSheet = forwardRef(PreferenceSheetInner) as <T extends string>(
  props: PreferenceSheetProps<T> & { ref?: React.Ref<AppBottomSheetRef> },
) => ReturnType<typeof PreferenceSheetInner>;

function OptionRow<T extends string>({
  option,
  on,
  divider,
  onPress,
}: {
  option: PreferenceOption<T>;
  on: boolean;
  divider: boolean;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={option.hint ? `${option.label}, ${option.hint}` : option.label}
      onPress={onPress}
      className={cn('rounded-2xl active:opacity-80', on && 'bg-cta/20')}
    >
      <View
        className={cn(
          'min-h-[60px] flex-row items-center gap-3.5 px-3 py-3',
          divider && 'border-b border-border',
        )}
      >
        <View className="w-7 items-center" importantForAccessibility="no-hide-descendants">
          {option.icon}
        </View>
        <View className="flex-1 gap-0.5">
          <Text size="sm" weight="bold" className="text-[16px]">
            {option.label}
          </Text>
          {option.hint ? (
            <Text size="xs" tone="muted">
              {option.hint}
            </Text>
          ) : null}
        </View>
        {/* Le rond : plein ocre avec une coche quand l'option est choisie. */}
        <View
          className={cn(
            'h-6 w-6 items-center justify-center rounded-full',
            on ? 'bg-ochre' : 'border-[1.5px] border-muted-foreground',
          )}
        >
          {on ? <Check size={15} color={colors.background} strokeWidth={3} /> : null}
        </View>
      </View>
    </Pressable>
  );
}
