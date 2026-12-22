import type { Focus } from "@/scene/BlockScene";

/** Where the page is, in stops: 2.4 is on the way from the third stop to the fourth. */
export type Position = { at: number; pan: number };

const listeners = new Set<(p: Position) => void>();
let current: Position = { at: 0, pan: 0 };

export const position = () => current;

export function publish(p: Position) {
  if (p.at === current.at && p.pan === current.pan) return;
  current = p;
  listeners.forEach((fn) => fn(p));
}

export function onPosition(fn: (p: Position) => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

const FOCUS = "block:focus";
export const focusOn = (f: Focus) => window.dispatchEvent(new CustomEvent<Focus>(FOCUS, { detail: f }));
export function onFocusChange(fn: (f: Focus) => void) {
  const h = (e: Event) => fn((e as CustomEvent<Focus>).detail);
  window.addEventListener(FOCUS, h);
  return () => window.removeEventListener(FOCUS, h);
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Reads the scroll position against the [data-stop] sections. Wide screens hold a stop while its text is centred; phones while its window is open. */
export function measure(stops: HTMLElement[], small: boolean): Position {
  const vh = window.innerHeight;
  const boxes = stops.map((el) => el.getBoundingClientRect());
  const start = (i: number) => (small ? boxes[i].top - vh * 0.12 : boxes[i].top + Math.min(boxes[i].height / 2, vh * 0.55) - vh / 2);
  const end = (i: number) => (small ? boxes[i].bottom - vh * 0.92 : boxes[i].bottom - Math.min(boxes[i].height / 2, vh * 0.55) - vh / 2);
  let i = 0;
  while (i < stops.length - 1 && start(i + 1) <= 0) i++;
  const s = start(i), e = end(i);
  if (i === stops.length - 1 || e > 0) {
    const pan = small ? clamp(-s / (vh * 0.62)) : clamp(s >= 0 ? 0 : -s / Math.max(e - s, 1));
    return { at: i, pan };
  }
  const gap = start(i + 1) - e;
  return { at: i + clamp(gap > 0 ? -e / gap : 1), pan: 1 };
}
