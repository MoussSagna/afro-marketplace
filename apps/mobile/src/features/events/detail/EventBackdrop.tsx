import { StyleSheet, View } from 'react-native';
import { Circle, Defs, G, RadialGradient, Rect, Stop, Svg } from 'react-native-svg';
import { palettes } from '@/theme/palette';

/** Le fond reste brun dans les deux thèmes : son texte garde le crème du thème clair. */
export const CREAM = palettes.light['primary-foreground'];

/** Le fond brun d'un événement et ses anneaux (« Mon événement », demande de devis). Décoratif. */
export function EventBackdrop() {
  return (
    <View
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="event-banner" cx="85%" cy="30%" r="100%">
            <Stop offset="0" stopColor="#E7A64A" />
            <Stop offset="0.3" stopColor="#B8641F" />
            <Stop offset="0.7" stopColor="#5A2410" />
            <Stop offset="1" stopColor="#3D180B" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#event-banner)" />
      </Svg>
      <View style={styles.rings}>
        <Svg width={190} height={190} viewBox="0 0 100 100">
          <G fill="none" stroke={CREAM} strokeWidth={1.4}>
            <Circle cx={40} cy={55} r={22} />
            <Circle cx={62} cy={55} r={22} />
            <Circle cx={51} cy={55} r={36} />
          </G>
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rings: { position: 'absolute', top: 32, right: -32, opacity: 0.2 },
});
