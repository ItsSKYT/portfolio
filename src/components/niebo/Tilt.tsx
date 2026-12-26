"use client";

import { useEffect } from "react";

/** Cards marked with data-tilt lean towards the pointer. One listener serves them all. */
export function Tilt() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let card: HTMLElement | null = null, raf = 0, x = 0, y = 0;
    const flat = (el: HTMLElement | null) => el?.style.setProperty("--ta", "0deg");
    const lean = () => {
      raf = 0;
      if (!card) return;
      const b = card.getBoundingClientRect(), dx = ((x - b.left) / b.width - 0.5) * 2, dy = ((y - b.top) / b.height - 0.5) * 2, far = Math.hypot(dx, dy) || 1, most = Number(card.dataset.tilt) || 5;
      card.style.setProperty("--tx", (-dy / far).toFixed(3));
      card.style.setProperty("--ty", (dx / far).toFixed(3));
      card.style.setProperty("--ta", `${(Math.min(1, far) * most).toFixed(2)}deg`);
      card.style.setProperty("--gx", `${((dx + 1) * 50).toFixed(1)}%`);
      card.style.setProperty("--gy", `${((dy + 1) * 50).toFixed(1)}%`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const at = (e.target as Element).closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (at !== card) { flat(card); card = at; }
      x = e.clientX; y = e.clientY;
      if (card && !raf) raf = requestAnimationFrame(lean);
    };
    const leave = () => { flat(card); card = null; };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      leave();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return null;
}
