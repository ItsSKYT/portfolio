"use client";

import { useEffect } from "react";

/**
 * Everything that moves with the scroll, in both directions:
 * data-in      jumps in on its way up the window: up, left, right, pop or grow
 * data-ink     lights up word by word, out of a blur
 * data-drift   moves slower (or faster) than the page
 * Without scripts, or when less motion is asked for, it all simply stands in place.
 */
type Way = "up" | "left" | "right" | "pop" | "grow";
type Item = { el: HTMLElement; kind: "in" | "ink" | "drift"; way: Way; from: number; to: number; rate: number; words: HTMLElement[]; seen: number };

const LOOKS: Record<Way, (r: number) => string> = {
  up: (r) => `translate3d(0, ${(56 * r).toFixed(1)}px, 0)`,
  left: (r) => `translate3d(${(-64 * r).toFixed(1)}px, ${(18 * r).toFixed(1)}px, 0) rotate(${(-2 * r).toFixed(2)}deg)`,
  right: (r) => `translate3d(${(64 * r).toFixed(1)}px, ${(18 * r).toFixed(1)}px, 0) rotate(${(2 * r).toFixed(2)}deg)`,
  pop: (r) => `translate3d(0, ${(40 * r).toFixed(1)}px, 0) scale(${(1 - 0.22 * r).toFixed(3)})`,
  grow: (r) => `scale(${(1 - 0.12 * r).toFixed(3)})`,
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const settle = (p: number) => 1 - (1 - p) ** 3;

/** Place in the page without transforms, which the offsets ignore. */
function topOf(el: HTMLElement) {
  let top = 0;
  for (let at: HTMLElement | null = el; at; at = at.offsetParent as HTMLElement | null) top += at.offsetTop;
  return top;
}

function read(): Item[] {
  const vh = window.innerHeight, last = Math.max(1, document.documentElement.scrollHeight - vh), small = window.innerWidth < 720;
  return [...document.querySelectorAll<HTMLElement>("[data-in], [data-ink], [data-drift]")].map((el) => {
    const { in: way, ink, drift } = el.dataset;
    const kind = way ? "in" : ink !== undefined ? "ink" : "drift";
    const box = kind === "drift" ? (el.closest<HTMLElement>("[data-scene]") ?? el) : el;
    const top = topOf(box), height = box.offsetHeight;
    let from = top - vh * 0.98, to = top - vh * 0.7;
    if (kind === "ink") { from = top - vh * 0.86; to = top + height - vh * (small ? 0.62 : 0.58); }
    if (kind === "drift") { from = top <= vh * 0.3 ? 0 : top + height / 2 - vh / 2; to = from + 1; }
    else if (to > last) { from -= to - last; to = last; }
    return { el, kind, way: (way as Way) ?? "up", from, to, rate: Number(drift ?? 0) * (small ? 0.6 : 1), words: kind === "ink" ? [...el.querySelectorAll<HTMLElement>("[data-w]")] : [], seen: NaN };
  });
}

function place(items: Item[]) {
  const y = window.scrollY;
  for (const it of items) {
    if (it.kind === "drift") {
      const v = Math.max(-900, Math.min(900, y - it.from)) * it.rate;
      if (v !== it.seen) it.el.style.translate = `0 ${v.toFixed(1)}px`;
      it.seen = v;
      continue;
    }
    // What is on the screen when the page opens does not wait for a scroll.
    const p = it.from <= 0 ? 1 : clamp((y - it.from) / (it.to - it.from));
    if (p === it.seen) continue;
    it.seen = p;
    if (it.kind === "in") {
      const r = 1 - settle(p);
      it.el.style.transform = r ? LOOKS[it.way](r) : "";
      it.el.style.opacity = r ? String(clamp(p * 1.8).toFixed(3)) : "";
      it.el.style.willChange = p > 0 && p < 1 ? "transform, opacity" : "";
      continue;
    }
    const n = it.words.length, spread = 7;
    it.words.forEach((w, i) => {
      const q = clamp((p * (n + spread) - i) / spread);
      w.style.opacity = q === 1 ? "" : (0.06 + 0.94 * q).toFixed(3);
      w.style.filter = q === 1 ? "" : `blur(${((1 - q) * 7).toFixed(1)}px)`;
    });
  }
}

function clear(items: Item[]) {
  for (const it of items) {
    it.el.style.transform = it.el.style.opacity = it.el.style.willChange = it.el.style.translate = "";
    for (const w of it.words) w.style.opacity = w.style.filter = "";
  }
}

export function Scroll() {
  useEffect(() => {
    const less = window.matchMedia("(prefers-reduced-motion: reduce)"), root = document.documentElement;
    let items: Item[] = [], raf = 0, stale = true, before = window.scrollY, width = window.innerWidth;
    const frame = () => {
      raf = 0;
      if (less.matches) { clear(items); items = []; return; }
      if (stale) { stale = false; items = read(); }
      place(items);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const again = () => { stale = true; queue(); };
    // The address bar of a phone changes the height all the time: only a new width counts.
    const resize = () => { if (window.innerWidth !== width || !window.matchMedia("(pointer: coarse)").matches) { width = window.innerWidth; again(); } };
    const scroll = () => {
      const y = window.scrollY;
      if (y < 80 || y < before - 4) root.dataset.bar = "on";
      else if (y > before + 4) root.dataset.bar = "off";
      if (Math.abs(y - before) > 4) before = y;
      root.toggleAttribute("data-away", y > 24);
      queue();
    };
    const main = document.querySelector("main") ?? document.body;
    const size = new ResizeObserver(again), tree = new MutationObserver(again);
    frame();
    scroll();
    size.observe(main);
    tree.observe(main, { childList: true, subtree: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("load", again);
    less.addEventListener("change", again);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      tree.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("load", again);
      less.removeEventListener("change", again);
      clear(items);
    };
  }, []);
  return null;
}
