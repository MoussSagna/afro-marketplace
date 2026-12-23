import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';

/** Un onglet en pastille avec son nombre (« À traiter 3 ») : demandes reçues, réservations du prestataire. */
export function CountPill({
  name,
  count,
  label,
  highlight = false,
  selected,
  onPress,
}: {
  name: string;
  /** Pas affiché à 0. */
  count: number;
  /** Lu par VoiceOver : « À traiter, 3 demandes ». */
  label: string;
  /** Le nombre en jaune : l'onglet qui attend quelque chose. */
  highlight?: boolean;
  selected: boolean;
  onPress(): void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        'h-11 flex-row items-center gap-1.5 rounded-full border px-4 active:opacity-80',
        selected ? 'border-sidebar bg-sidebar' : 'border-border bg-card',
      )}
    >
      <Text size="sm" weight="bold" className={selected ? 'text-sidebar-foreground' : undefined}>
        {name}
      </Text>
      {count > 0 ? (
        <View
          className={cn(
            'min-w-5 items-center rounded-full px-1.5',
            highlight ? 'bg-accent' : 'bg-muted',
          )}
        >
          <Text
            size="caption"
            weight="bold"
            className={highlight ? 'text-accent-foreground' : 'text-muted-foreground'}
          >
            {count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
