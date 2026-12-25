/** Where the page is, in markers: 2.4 is on the way from the third [data-at] to the fourth. */
const listeners = new Set<(at: number) => void>();
let current = 0;

export const position = () => current;

export function publish(at: number) {
  if (at === current) return;
  current = at;
  listeners.forEach((fn) => fn(at));
}

export function onPosition(fn: (at: number) => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Event with true while something covers the page, so that only one scene draws at a time. */
export const HOLD = "glass:hold";

const FOCUS = "glass:focus";
export const focusOn = (i: number) => void window.dispatchEvent(new CustomEvent<number>(FOCUS, { detail: i }));
export function onFocusChange(fn: (i: number) => void) {
  const h = (e: Event) => fn((e as CustomEvent<number>).detail);
  window.addEventListener(FOCUS, h);
  return () => window.removeEventListener(FOCUS, h);
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Reads the scroll against the [data-at] elements. A form holds while its element is around the middle of the window. */
export function measure(marks: HTMLElement[], small: boolean) {
  const vh = window.innerHeight, rest = small ? 0.1 : 0.14;
  const boxes = marks.map((el) => el.getBoundingClientRect());
  const from = (i: number) => boxes[i].top + Math.min(boxes[i].height, vh) / 2 - vh / 2 - vh * rest;
  const to = (i: number) => boxes[i].bottom - Math.min(boxes[i].height, vh) / 2 - vh / 2 + vh * rest;
  let i = 0;
  while (i < marks.length - 1 && from(i + 1) <= 0) i++;
  if (i === marks.length - 1) return i;
  const end = to(i), gap = from(i + 1) - end;
  return end > 0 ? i : i + clamp(gap > 0 ? -end / gap : 1);
}
