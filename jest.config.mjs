import android from 'jest-expo/android/jest-preset.js';
import ios from 'jest-expo/ios/jest-preset.js';

/** Tests of what a phone does, run as iPhone and as Android. Everything without a screen runs in Vitest. */
const platform = (name, { transformIgnorePatterns }) => ({
  preset: `jest-expo/${name}`,
  // The phone's layout engine comes as a module that Jest has to translate.
  transformIgnorePatterns: transformIgnorePatterns.map((p) => p.replace('native-base|', 'native-base|yoga-layout|')),
  displayName: name,
  testMatch: ['<rootDir>/test/native/**/*.test.tsx'],
  setupFiles: ['react-native-gesture-handler/jestSetup', '<rootDir>/test/native/setup.js'],
});
// The first test of a file also loads the whole app, which takes a slow machine more than the usual five seconds.
export default { testTimeout: 30_000, projects: [platform('ios', ios), platform('android', android)] };
