"use client";

import { useEffect } from "react";

/**
 * Everything that moves with the scroll, in both directions:
 * data-in      jumps in on its way up the window: up, left, right, pop, grow or stand
 * data-late    waits its turn, for things that stand next to each other
 * data-ink     lights up word by word, out of a blur
 * data-rise    a title whose words climb out from behind an edge
 * data-num     a number that counts up
 * data-drift   moves slower (or faster) than the page
 * data-slide   a long line that travels sideways
 * data-leave   steps back when the page moves on
 * Without scripts, or when less motion is asked for, it all simply stands in place.
 */
type Way = "up" | "left" | "right" | "pop" | "grow" | "stand";
type Kind = "in" | "ink" | "rise" | "num" | "drift" | "slide" | "leave";
type Item = { el: HTMLElement; kind: Kind; way: Way; from: number; to: number; rate: number; words: HTMLElement[]; seen: number };

const LOOKS: Record<Way, (r: number) => string> = {
  up: (r) => `translate3d(0, ${(56 * r).toFixed(1)}px, 0)`,
  left: (r) => `translate3d(${(-64 * r).toFixed(1)}px, ${(18 * r).toFixed(1)}px, 0) rotate(${(-2 * r).toFixed(2)}deg)`,
  right: (r) => `translate3d(${(64 * r).toFixed(1)}px, ${(18 * r).toFixed(1)}px, 0) rotate(${(2 * r).toFixed(2)}deg)`,
  pop: (r) => `translate3d(0, ${(40 * r).toFixed(1)}px, 0) scale(${(1 - 0.22 * r).toFixed(3)})`,
  grow: (r) => `scale(${(1 - 0.12 * r).toFixed(3)})`,
  stand: (r) => `perspective(1400px) translate3d(0, ${(90 * r).toFixed(1)}px, 0) rotateX(${(34 * r).toFixed(2)}deg) scale(${(1 - 0.08 * r).toFixed(3)})`,
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const settle = (p: number) => 1 - (1 - p) ** 3;
const KINDS: Kind[] = ["in", "ink", "rise", "num", "drift", "slide", "leave"];

/** The number inside a text such as "~120 MB", written with the same spaces and digits. */
function count(text: string, p: number) {
  return text.replace(/\d+/, (n) => String(Math.round(Number(n) * p)));
}

/** Place in the page without transforms, which the offsets ignore. */
function topOf(el: HTMLElement) {
  let top = 0;
  for (let at: HTMLElement | null = el; at; at = at.offsetParent as HTMLElement | null) top += at.offsetTop;
  return top;
}

function read(): Item[] {
  const vh = window.innerHeight, last = Math.max(1, document.documentElement.scrollHeight - vh), small = window.innerWidth < 720;
  const all = [...document.querySelectorAll<HTMLElement>(KINDS.map((k) => `[data-${k}]`).join())];
  return all.flatMap((el) => KINDS.filter((k) => k in el.dataset).map((kind): Item => {
    const { in: way, late = 0 } = el.dataset;
    const box = kind === "drift" || kind === "slide" ? (el.closest<HTMLElement>("[data-scene]") ?? el) : el;
    const top = topOf(box), height = box.offsetHeight, wait = Number(late) * vh * (small ? 0.03 : 0.055);
    let from = top - vh * 0.98 + wait, to = top - vh * 0.7 + wait;
    if (kind === "ink") { from = top - vh * 0.86; to = top + height - vh * (small ? 0.62 : 0.58); }
    if (kind === "rise") { from = top - vh * 0.96; to = top - vh * 0.6; }
    if (kind === "num") { from = top - vh * 0.94 + wait; to = top - vh * 0.6 + wait; el.dataset.num ||= el.textContent ?? ""; }
    if (kind === "leave") { from = top + height * 0.12; to = top + height * 0.98; }
    else if (kind === "drift" || kind === "slide") { from = top <= vh * 0.3 ? 0 : top + height / 2 - vh / 2; to = from + 1; }
    else if (to > last) { from -= to - last; to = last; }
    return { el, kind, way: (way as Way) ?? "up", from, to, rate: Number(el.dataset[kind] ?? 0) * (small ? 0.6 : 1), words: kind === "ink" || kind === "rise" ? [...el.querySelectorAll<HTMLElement>("[data-w]")] : [], seen: NaN };
  }));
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
    if (it.kind === "slide") {
      const v = Math.max(-2400, Math.min(2400, y - it.from)) * it.rate;
      if (v !== it.seen) it.el.style.transform = `translate3d(${v.toFixed(1)}px, 0, 0)`;
      it.seen = v;
      continue;
    }
    if (it.kind === "leave") {
      const p = clamp((y - it.from) / (it.to - it.from));
      if (p === it.seen) continue;
      it.seen = p;
      it.el.style.setProperty("--leave", p.toFixed(4));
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
    if (it.kind === "num") {
      it.el.textContent = count(it.el.dataset.num!, settle(p));
      continue;
    }
    if (it.kind === "rise") {
      const n = it.words.length;
      it.words.forEach((w, i) => {
        const q = settle(clamp((p * (n + 2.6) - i) / 2.6));
        w.style.transform = q === 1 ? "" : `translate3d(0, ${((1 - q) * 112).toFixed(1)}%, 0) rotate(${((1 - q) * 7).toFixed(2)}deg)`;
      });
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
    it.el.style.removeProperty("--leave");
    if (it.kind === "num") it.el.textContent = it.el.dataset.num!;
    for (const w of it.words) w.style.opacity = w.style.filter = w.style.transform = "";
  }
}

export function Scroll() {
  useEffect(() => {
    const less = window.matchMedia("(prefers-reduced-motion: reduce)"), root = document.documentElement;
    const climb = document.querySelector<HTMLElement>(".climb");
    let items: Item[] = [], far = 1, raf = 0, stale = true, before = window.scrollY, width = window.innerWidth;
    const frame = () => {
      raf = 0;
      if (less.matches) { clear(items); items = []; return; }
      if (stale) { stale = false; items = read(); far = Math.max(1, root.scrollHeight - window.innerHeight); }
      place(items);
      climb?.style.setProperty("--page", clamp(window.scrollY / far).toFixed(4));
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
    const size = new ResizeObserver(again), tree = new MutationObserver((all) => { if (all.some((m) => !(m.target as Element).closest?.("[data-num]"))) again(); });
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
