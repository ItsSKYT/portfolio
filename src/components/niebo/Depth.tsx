"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Layers of a sky that shift a little with the pointer: the further `--z` of a layer, the more it moves. */
export function Depth({ className, children }: { className?: string; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = el.current!, sky = box.closest<HTMLElement>(".sky");
    if (!sky || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0, x = 0, y = 0;
    const put = () => { raf = 0; box.style.setProperty("--mx", x.toFixed(3)); box.style.setProperty("--my", y.toFixed(3)); };
    const to = (nx: number, ny: number) => { x = nx; y = ny; if (!raf) raf = requestAnimationFrame(put); };
    const move = (e: PointerEvent) => { const b = sky.getBoundingClientRect(); to(((e.clientX - b.left) / b.width - 0.5) * 2, ((e.clientY - b.top) / b.height - 0.5) * 2); };
    const leave = () => to(0, 0);
    sky.addEventListener("pointermove", move);
    sky.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      sky.removeEventListener("pointermove", move);
      sky.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div ref={el} className={cx("depth", className)} aria-hidden="true">
      {children}
    </div>
  );
}
