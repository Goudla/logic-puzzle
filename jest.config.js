/** Tests of what a phone does, run as iPhone and as Android. Everything without a screen runs in Vitest. */
const platform = (name) => ({
  preset: `jest-expo/${name}`,
  // The phone's layout engine comes as a module that Jest has to translate.
  transformIgnorePatterns: require(`jest-expo/${name}/jest-preset`).transformIgnorePatterns.map((p) => p.replace('native-base|', 'native-base|yoga-layout|')),
  displayName: name,
  testMatch: ['<rootDir>/test/native/**/*.test.tsx'],
  setupFiles: ['react-native-gesture-handler/jestSetup', '<rootDir>/test/native/setup.js'],
});
// The first test of a file also loads the whole app, which takes a slow machine more than the usual five seconds.
module.exports = { testTimeout: 30_000, projects: [platform('ios'), platform('android')] };
