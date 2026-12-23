import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Badge, Card, Heading, Text } from '@/components/ui';

/** Une partie du tableau de bord : le titre au-dessus, son lien ou son étiquette à droite, puis la carte. */
export function DashboardSection({
  title,
  link,
  badge,
  children,
}: {
  title: string;
  link?: { label: string; onPress(): void };
  badge?: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-2.5">
      <View className="flex-row items-center justify-between gap-3">
        <Heading level={3} className="shrink">
          {title}
        </Heading>
        {badge ? <Badge className="self-center">{badge}</Badge> : null}
        {link ? (
          <Text
            size="sm"
            weight="semibold"
            tone="primary"
            accessibilityRole="link"
            onPress={link.onPress}
            className="py-2 pl-3"
          >
            {link.label}
          </Text>
        ) : null}
      </View>
      <Card className="p-3.5">{children}</Card>
    </View>
  );
}
