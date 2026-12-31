/** The parts of a phone that Jest has no stand-in for. */
jest.mock('react-native-gesture-handler/src/RNGestureHandlerModule', () => ({ __esModule: true, default: require('./phone').phone }));
jest.mock('react-native-gesture-handler/lib/module/RNGestureHandlerModule', () => ({ __esModule: true, default: require('./phone').phone }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-audio', () => ({ setAudioModeAsync: async () => undefined, createAudioPlayer: () => ({ currentTime: 0, seekTo: async () => undefined, play() {}, addListener() {} }) }));
jest.mock('react-native-reanimated', () => require('./still'));
// The router's test kit swaps in this one.
jest.mock('react-native-reanimated/mock', () => require('./still'));
