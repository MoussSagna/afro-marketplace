import { View } from 'react-native';
import { Badge, Text } from '@/components/ui';

/** Un bout de texte d'une cellule, avec son rôle. */
export type CellLine = {
  text: string;
  kind?: 'strong' | 'plain' | 'muted' | 'good' | 'bad' | 'expired' | 'soon';
};

const TEXT = {
  strong: { weight: 'bold' },
  plain: {},
  muted: { tone: 'muted' },
  good: { weight: 'bold', tone: 'success' },
  bad: { weight: 'bold', tone: 'destructive' },
} as const;

/**
 * La cellule d'un devis dans une ligne du comparateur : des groupes de lignes (une prestation et son prix…).
 * VoiceOver la lit d'un trait, en commençant par le nom du prestataire : les deux colonnes ne se confondent pas.
 */
export function CompareCell({ name, groups }: { name: string; groups: CellLine[][] }) {
  return (
    <View
      accessible
      accessibilityLabel={`${name} : ${groups
        .flat()
        .map((l) => l.text)
        .join(', ')}`}
      className="gap-2.5"
    >
      {groups.map((lines, index) => (
        <View key={index} className="gap-0.5">
          {lines.map(({ text, kind = 'plain' }) =>
            kind === 'expired' || kind === 'soon' ? (
              <Badge key={text} variant={kind === 'soon' ? 'warning' : 'muted'}>
                {text}
              </Badge>
            ) : (
              <Text key={text} size="sm" {...TEXT[kind]}>
                {text}
              </Text>
            ),
          )}
        </View>
      ))}
    </View>
  );
}
