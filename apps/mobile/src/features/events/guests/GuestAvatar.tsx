import { guestInitials, type EventGuest } from '@afro/common';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';

/** Les couleurs des initiales, tirées de la palette. */
const TONES = [
  { box: 'bg-muted', text: 'text-primary' },
  { box: 'bg-warning-muted', text: 'text-warning' },
  { box: 'bg-success-muted', text: 'text-success' },
  { box: 'bg-secondary', text: 'text-secondary-foreground' },
] as const;

/** Une couleur par invité, toujours la même : elle dépend de son id. */
const toneOf = (id: string) =>
  TONES[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % TONES.length]!;

/** Les initiales de l'invité dans un rond coloré. Décoratif : le nom est toujours écrit à côté. */
export function GuestAvatar({ guest }: { guest: EventGuest }) {
  const tone = toneOf(guest.id);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn('h-11 w-11 items-center justify-center rounded-full', tone.box)}
    >
      <Text size="sm" weight="bold" className={tone.text}>
        {guestInitials(guest)}
      </Text>
    </View>
  );
}
