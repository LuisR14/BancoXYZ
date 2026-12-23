// The provider renders nothing until native insets arrive, which never happens in Jest.
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
