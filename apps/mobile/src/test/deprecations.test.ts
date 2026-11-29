/**
 * Garde-fou : NativeWind (react-native-css-interop) ne doit plus lire
 * `ImageBackground`, déprécié depuis React Native 0.88. Le seul fait d'y accéder
 * affiche un avertissement dans Metro (corrigé par patches/react-native-css-interop@0.2.7.patch).
 */
describe('dépréciations React Native', () => {
  it("le runtime NativeWind n'accède pas à ImageBackground", () => {
    jest.isolateModules(() => {
      const rn = jest.requireActual<Record<string, unknown>>('react-native');
      const getter = jest.fn();
      const descriptor = Object.getOwnPropertyDescriptor(rn, 'ImageBackground');
      Object.defineProperty(rn, 'ImageBackground', {
        configurable: true,
        get: getter,
      });
      try {
        jest.requireActual('react-native-css-interop/dist/runtime/components');
      } finally {
        if (descriptor) Object.defineProperty(rn, 'ImageBackground', descriptor);
      }
      expect(getter).not.toHaveBeenCalled();
    });
  });
});
