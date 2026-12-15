// app/about/roomScroll.ts
type Listener = () => void;
const listeners = new Set<Listener>();

export function onRoomScroll(fn: Listener) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function emitRoomScroll() {
  listeners.forEach((fn) => fn());
}