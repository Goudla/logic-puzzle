/** Tests of what a phone does, run as iPhone and as Android. Everything without a screen runs in Vitest. */
const platform = (name) => ({
  preset: `jest-expo/${name}`,
  displayName: name,
  testMatch: ['<rootDir>/test/native/**/*.test.tsx'],
  setupFiles: ['react-native-gesture-handler/jestSetup', '<rootDir>/test/native/setup.js'],
});
module.exports = { projects: [platform('ios'), platform('android')] };
