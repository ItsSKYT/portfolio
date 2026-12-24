/**
 * How the content moves with the scroll. Everything is a function of the scroll position alone,
 * so it runs backwards on the way up and cannot get stuck, however fast the page moves.
 */
export type Kind = "words" | "ink" | "rise" | "left" | "right" | "pop" | "card" | "grow" | "count" | "slide-left" | "slide-right" | "zoom" | "near" | "lift" | "away-left" | "away-right" | "away-down" | "away-near";

/** What one element looks like at a moment: offsets in px, or in % of itself for `py`. */
export type Look = { x?: number; y?: number; py?: number; scale?: number; turn?: number; tilt?: number; opacity?: number };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const out = (p: number) => 1 - (1 - p) ** 3;
/** Lands a little too far and comes back: this is the jump. */
const spring = (p: number) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
const away = (q: number) => q * q;

/** The share of the way for unit i of n: the first one starts at once, the last one lands at the end. */
export const share = (p: number, i: number, n: number, spread: number) => (n < 2 ? p : clamp(p * (1 + spread) - (spread * i) / (n - 1)));

/** How far apart the units of one element start. */
export const SPREAD: Partial<Record<Kind, number>> = { words: 1.3, ink: 5, pop: 1.8 };

/** `p` goes from 0 to 1 on the way in, `q` from 0 to 1 on the way out. `w` and `h` are the size of the window. */
export function look(kind: Kind, p: number, q: number, w: number, h: number): Look {
  const e = out(p), s = spring(p), g = away(q), side = Math.min(280, w * 0.24), soft = 1 - (1 - p) ** 2;
  switch (kind) {
    case "words": return { py: (1 - e) * 112 - g * 112, turn: (1 - e) * 7 };
    case "ink": return { opacity: (0.13 + 0.87 * p) * (1 - 0.87 * q) };
    case "rise": return { y: (1 - s) * 90 - g * 70, scale: 0.94 + 0.06 * e, opacity: clamp(p * 1.7) * (1 - q) };
    case "left": return { x: -(1 - s) * side - g * side, turn: (1 - e) * -2.5, opacity: clamp(p * 1.7) * (1 - q) };
    case "right": return { x: (1 - s) * side + g * side, turn: (1 - e) * 2.5, opacity: clamp(p * 1.7) * (1 - q) };
    case "pop": return { y: (1 - e) * 44 - g * 30, scale: (0.35 + 0.65 * s) * (1 - 0.35 * g), opacity: clamp(p * 2) * (1 - q) };
    case "card": return { y: (1 - e) * 120 - g * 50, tilt: (1 - s) * 46 - g * 30, opacity: clamp(p * 1.8) * (1 - q) };
    case "grow": return { y: (1 - e) * 90, scale: (0.74 + 0.26 * e) * (1 - 0.08 * g), opacity: clamp(0.25 + p) * (1 - 0.7 * q) };
    case "count": return { y: (1 - s) * 40 - g * 40, opacity: clamp(p * 2) * (1 - q) };
    case "slide-left": return { x: (1 - soft) * w - g * w * 0.9, opacity: 1 - g };
    case "slide-right": return { x: -(1 - soft) * w + g * w * 0.9, opacity: 1 - g };
    case "zoom": return { scale: 1 + (1 - soft) * 1.4 - g * 0.55, opacity: clamp(p * 1.4) * (1 - q) };
    case "near": return { scale: 0.2 + 0.8 * soft + g * 0.9, opacity: clamp(p * 1.4) * (1 - q) };
    case "lift": return { y: (1 - s) * h * 0.55 - g * h * 0.45, scale: 1 - 0.3 * (1 - e), opacity: 1 - g };
    case "away-left": return { x: -g * w * 0.5, opacity: 1 - q };
    case "away-right": return { x: g * w * 0.5, opacity: 1 - q };
    case "away-down": return { y: g * 160, opacity: 1 - q };
    case "away-near": return { scale: 1 + g * 0.9, opacity: 1 - g };
  }
}

export function css({ x = 0, y = 0, py = 0, scale = 1, turn = 0, tilt = 0, opacity = 1 }: Look) {
  const r = (v: number) => Math.round(v * 1000) / 1000;
  const parts = [
    tilt && `perspective(900px)`,
    (x || y || py) && `translate3d(${r(x)}px, ${py ? `${r(py)}%` : `${r(y)}px`}, 0)`,
    tilt && `rotateX(${r(tilt)}deg)`,
    turn && `rotate(${r(turn)}deg)`,
    scale !== 1 && `scale(${r(scale)})`,
  ].filter(Boolean);
  return { transform: parts.join(" "), opacity: opacity >= 0.999 ? "" : String(r(Math.max(0, opacity))) };
}

/** When something comes and goes, as scroll positions in px. */
export type Range = { from: number; to: number; leave: number; gone: number };

/**
 * Sections with a [data-span] set the time for what is inside them, in window heights after their top reaches the top of the window.
 * pin: the text stands still while the section passes. moment: a project's name. hero: only leaves.
 */
export type Span = "pin" | "moment" | "hero";
const SPAN: Record<Span, (end: number) => [number, number, number, number]> = {
  pin: (end) => [-0.46, 0.2, end - 0.06, end + 0.46],
  moment: () => [-0.5, 0, 0.26, 0.8],
  hero: () => [-2, -1, 0.1, 0.76],
};

/** Item j of m in a section: they come one after another and leave the same way. */
export function spanRange(span: Span, top: number, height: number, vh: number, j: number, m: number): Range {
  const [a, b, c, d] = SPAN[span](height / vh - 1).map((v) => top + v * vh);
  const step = m > 1 ? j / (m - 1) : 0;
  if (span !== "pin") return { from: a, to: b, leave: c, gone: d };
  const long = (b - a) * 0.52, short = (d - c) * 0.6, from = a + (b - a - long) * step, leave = c + (d - c - short) * step;
  return { from, to: from + long, leave, gone: leave + short };
}

/** An element on its own: in once its top is a third up the window, out when its bottom nears the top edge. */
export function ownRange(kind: Kind, top: number, height: number, vh: number, last: number): Range {
  const reading = kind === "ink" ? Math.min(height, vh * 0.4) : 0;
  let from = top - vh * 0.99, to = top + reading - vh * (kind === "ink" ? 0.66 : 0.7);
  const leave = Math.max(top + height - vh * 0.2, to + vh * 0.2);
  if (to > last) { from -= to - last; to = last; }
  return { from, to, leave, gone: leave + vh * 0.2 };
}

/** What stands in the first window is there at once, whatever its range says. */
export const along = ({ from, to, leave, gone }: Range, y: number) => ({
  p: from <= 0 ? 1 : clamp((y - from) / (to - from)),
  q: clamp((y - leave) / (gone - leave)),
});
