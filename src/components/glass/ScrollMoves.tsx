"use client";

import { useEffect } from "react";
import { along, css, look, ownRange, share, spanRange, SPREAD, type Kind, type Range, type Span } from "./moves";

type Item = { el: HTMLElement; kind: Kind; units: HTMLElement[]; range: Range; seen: string; held: boolean; value?: { text: Text; to: number; tail: string } };

const UNITS: Partial<Record<Kind, string>> = { words: ".sk-split__unit", ink: ".ink > span" };
const PINNED = "(min-width: 960px) and (min-height: 700px)";
let items: Item[] = [];
let vw = 1, vh = 1;

/** Place in the page without transforms, which the offsets ignore. */
function placeOf(el: HTMLElement) {
  let top = 0;
  for (let at: HTMLElement | null = el; at; at = at.offsetParent as HTMLElement | null) top += at.offsetTop;
  return top;
}

function unitsOf(el: HTMLElement, kind: Kind) {
  const inner = UNITS[kind];
  if (inner) return [...el.querySelectorAll<HTMLElement>(inner)];
  return kind === "pop" && el.dataset.each !== undefined ? ([...el.children] as HTMLElement[]) : [el];
}

function numberOf(el: HTMLElement) {
  const text = el.querySelector("[aria-hidden]")?.firstChild, whole = el.querySelector(".sk-sr")?.textContent ?? "", m = whole.match(/^(\d+)(.*)$/);
  return text instanceof Text && m ? { text, to: Number(m[1]), tail: m[2] } : undefined;
}

function read() {
  vw = document.documentElement.clientWidth;
  vh = window.innerHeight;
  const last = Math.max(1, document.documentElement.scrollHeight - vh), pinned = window.matchMedia(PINNED).matches;
  const known = new Map(items.map((it) => [it.el, it])), order = new Map<Element, HTMLElement[]>();
  const all = [...document.querySelectorAll<HTMLElement>("[data-move]")];
  const spanOf = (el: HTMLElement) => {
    const box = el.closest<HTMLElement>("[data-span]");
    return box && (box.dataset.span !== "pin" || pinned) ? box : null;
  };
  for (const el of all) {
    const box = spanOf(el);
    if (box) order.set(box, [...(order.get(box) ?? []), el]);
  }
  items = all.map((el) => {
    const kind = el.dataset.move as Kind, box = spanOf(el), mates = box && order.get(box)!;
    const range = box && mates ? spanRange(box.dataset.span as Span, placeOf(box), box.offsetHeight, vh, mates.indexOf(el), mates.length) : ownRange(kind, placeOf(el), el.offsetHeight, vh, last);
    const old = known.get(el);
    return { el, kind, units: unitsOf(el, kind), range, seen: "", held: old?.held ?? false, value: kind === "count" ? (old?.value ?? numberOf(el)) : undefined };
  });
}

/** Puts everything where it belongs at this scroll position. The stage calls it first, so the glass draws the titles where they are now. */
export function applyMoves() {
  const y = window.scrollY;
  for (const it of items) {
    const { p, q } = it.held ? { p: 1, q: 0 } : along(it.range, y), seen = `${p.toFixed(4)}:${q.toFixed(4)}`;
    if (seen === it.seen) continue;
    it.seen = seen;
    const busy = (p > 0 && p < 1) || (q > 0 && q < 1), n = it.units.length, spread = SPREAD[it.kind] ?? 0;
    it.units.forEach((unit, i) => {
      const { transform, opacity } = css(look(it.kind, share(p, i, n, spread), share(q, i, n, spread), vw, vh));
      unit.style.transform = transform;
      unit.style.opacity = opacity;
      unit.style.willChange = busy && it.kind !== "ink" ? "transform, opacity" : "";
    });
    if (it.value) it.value.text.data = `${Math.round(it.value.to * (1 - (1 - p) ** 3))}${it.value.tail}`;
  }
}

function clear() {
  for (const it of items) {
    for (const u of it.units) u.style.transform = u.style.opacity = u.style.willChange = "";
    if (it.value) it.value.text.data = `${it.value.to}${it.value.tail}`;
  }
  items = [];
}

/** Moves every [data-move] element with the scroll. Without it, or when less motion is asked for, the content simply stands in place. */
export function ScrollMoves() {
  useEffect(() => {
    const less = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, stale = true;
    const frame = () => {
      raf = 0;
      if (less.matches) return clear();
      if (stale) { stale = false; read(); }
      applyMoves();
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const again = () => { stale = true; queue(); };
    const hold = (on: boolean) => (e: FocusEvent) => {
      const el = (e.target as Element).closest?.("[data-move]"), it = el && items.find((x) => x.el === el);
      if (!it) return;
      it.held = on && (e.target as Element).matches(":focus-visible");
      queue();
    };
    const focus = hold(true), blur = hold(false);
    const main = document.querySelector("main") ?? document.body;
    const size = new ResizeObserver(again), tree = new MutationObserver(again);
    frame();
    size.observe(main);
    tree.observe(main, { childList: true, subtree: true });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", again);
    window.addEventListener("load", again);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", blur);
    less.addEventListener("change", again);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      tree.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", again);
      window.removeEventListener("load", again);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", blur);
      less.removeEventListener("change", again);
      clear();
    };
  }, []);
  return null;
}
