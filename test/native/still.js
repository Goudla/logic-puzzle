/** Movement is not under test here. This stands in for its library and draws everything where it ends up. */
const { View } = require('react-native');
const same = (to) => to;
const step = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : () => step) });
module.exports = {
  __esModule: true,
  default: { View, createAnimatedComponent: same },
  useSharedValue: (value) => ({ value }),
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
  interpolateColor: (at, from, colours) => colours[from.findLastIndex((f) => f <= at)],
  ReduceMotion: { System: 'system', Never: 'never' },
  FadeIn: step,
  FadeInDown: step,
  FadeOut: step,
  ZoomIn: step,
  ZoomOut: step,
};
