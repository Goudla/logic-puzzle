import { act } from '@testing-library/react-native';
import { DeviceEventEmitter } from 'react-native';
import { State } from 'react-native-gesture-handler';
import { type Handler, handlers } from './phone';

type Spot = { x: number; y: number };
type Touch = { secondFinger?: boolean; interrupted?: boolean; stillDown?: boolean };

/**
 * Follows the rules of RNPanHandler.m, RNTapHandler.m and their Android twins (version 3.3):
 * a pan only looks at its distance when the finger moves, so lifting a still finger fails it,
 * and the first gesture to start cancels the others.
 */
export async function touch(path: readonly Spot[], { secondFinger = false, interrupted = false, stillDown = false }: Touch = {}) {
  const [start] = path;
  const end = path[path.length - 1];
  const all = [...handlers.values()].filter((h) => h.config.enabled !== false);
  const go = (h: Handler, state: number, at: Spot) => {
    const oldState = h.state;
    h.state = state;
    DeviceEventEmitter.emit('onGestureHandlerStateChange', { handlerTag: h.tag, state, oldState, ...at, absoluteX: at.x, absoluteY: at.y, numberOfPointers: 1 });
  };
  const fingers = (h: Handler, numberOfTouches: number) => DeviceEventEmitter.emit('onGestureHandlerEvent', { handlerTag: h.tag, state: h.state, eventType: 1, numberOfTouches, allTouches: [], changedTouches: [] });
  const waiting = (h: Handler) => h.state === State.BEGAN;
  const activate = (h: Handler, at: Spot) => {
    go(h, State.ACTIVE, at);
    for (const other of all) if (other !== h && waiting(other)) go(other, State.CANCELLED, at);
  };
  const isPan = (h: Handler) => h.name === 'PanGestureHandler';

  await act(async () => {
    for (const h of all) { h.state = State.UNDETERMINED; go(h, State.BEGAN, start); fingers(h, 1); }
    if (secondFinger) for (const h of all) fingers(h, 2);
    for (const at of path.slice(1)) {
      const moved = Math.hypot(at.x - start.x, at.y - start.y);
      for (const h of all) {
        if (isPan(h) && waiting(h) && moved >= (h.config.minDist ?? 10)) activate(h, at);
        else if (isPan(h) && h.state === State.ACTIVE) DeviceEventEmitter.emit('onGestureHandlerEvent', { handlerTag: h.tag, state: State.ACTIVE, ...at, absoluteX: at.x, absoluteY: at.y, numberOfPointers: 1 });
        else if (!isPan(h) && waiting(h) && moved > (h.config.maxDist ?? Infinity)) go(h, State.FAILED, at);
      }
    }
    if (stillDown) return;
    for (const h of all) {
      if (interrupted) { if (waiting(h) || h.state === State.ACTIVE) go(h, State.CANCELLED, end); }
      else if (h.state === State.ACTIVE) go(h, State.END, end);
      else if (waiting(h) && isPan(h)) go(h, State.FAILED, end);
    }
    for (const h of all) if (waiting(h) && !isPan(h)) { activate(h, end); go(h, State.END, end); }
  });
}
