import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { cssInterop } from 'nativewind';
import { useContext, type ComponentProps } from 'react';
import { TextInput } from 'react-native';
import { InBottomSheetContext } from './inBottomSheet';

// NativeWind ne connaît pas ce composant : on lui dit que `className` devient `style`.
cssInterop(BottomSheetTextInput, { className: 'style' });
// Mêmes propriétés que le champ de React Native ; seul le type de la ref diffère.
const SheetTextInput = BottomSheetTextInput as unknown as typeof TextInput;

/**
 * Un champ de texte qui sait où il est : dans un panneau du bas, c'est celui de @gorhom/bottom-sheet, pour que le
 * panneau remonte avec le clavier ; ailleurs, celui de React Native.
 */
export function SheetAwareTextInput(props: ComponentProps<typeof TextInput>) {
  return useContext(InBottomSheetContext) ? (
    <SheetTextInput {...props} />
  ) : (
    <TextInput {...props} />
  );
}
