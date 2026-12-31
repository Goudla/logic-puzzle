type Config = { enabled?: boolean; minDist?: number; maxDist?: number; maxDurationMs?: number; maxPointers?: number };
export type Handler = { tag: number; name: string; config: Config; state: number };

export const handlers = new Map<number, Handler>();

/** Stands in for the phone's side of the gesture library, and remembers which gestures the app asked for. */
export const phone = {
  createGestureHandler: (name: string, tag: number, config: Config) => void handlers.set(tag, { name, tag, config, state: 0 }),
  setGestureHandlerConfig: (tag: number, config: Config) => { const h = handlers.get(tag); if (h) h.config = config; },
  updateGestureHandlerConfig: (tag: number, config: Config) => { const h = handlers.get(tag); if (h) Object.assign(h.config, config); },
  dropGestureHandler: (tag: number) => void handlers.delete(tag),
  attachGestureHandler: () => undefined,
  configureRelations: () => undefined,
  installUIRuntimeBindings: () => true,
  flushOperations: () => undefined,
  install: () => undefined,
};
