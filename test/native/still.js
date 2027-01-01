/** Movement is not under test here. This stands in for its library and draws everything where it ends up. */
const { useState } = require('react');
const { View } = require('react-native');
const same = (to) => to;
const step = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : () => step) });
module.exports = {
  __esModule: true,
  default: { View, createAnimatedComponent: same },
  // The same one on every render, as the library promises. Effects depend on it.
  useSharedValue: (value) => useState(() => ({ value }))[0],
  useAnimatedStyle: () => ({}),
  useReducedMotion: () => true,
  useEvent: () => () => undefined,
  isSharedValue: () => false,
  withTiming: same,
  withDelay: (_, to) => to,
  withRepeat: same,
  withSequence: same,
  Easing: { quad: same, cubic: same, bezier: () => same, in: same, out: same, inOut: same, linear: same, back: () => same },
  cancelAnimation: () => undefined,
  ReduceMotion: { System: 'system', Never: 'never' },
  FadeIn: step,
  FadeInDown: step,
  FadeOut: step,
  ZoomIn: step,
  ZoomOut: step,
};
