"use client";

import { useEffect, useRef, useState } from "react";
import { PICS } from "@/content/pics";
import { cx } from "@/lib/cx";

const FRAMES = 7;

/** The German Shepherd turns to the pointer, or on a phone to where the page is going, and tilts its head when touched. */
export function Dog({ label }: { label: string }) {
  const el = useRef<HTMLButtonElement>(null);
  const [tilts, setTilts] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dog = el.current!, sheet = dog.querySelector<HTMLElement>(".dog__sheet")!;
    let raf = 0, want = 0, at = 0;
    const turn = () => {
      raf = 0;
      at += (want - at) * 0.16;
      if (Math.abs(want - at) < 0.004) at = want;
      const frame = Math.round(((at + 1) / 2) * (FRAMES - 1));
      sheet.style.transform = `translate3d(${(-100 * frame) / FRAMES}%, 0, 0)`;
      dog.style.setProperty("--turn", at.toFixed(3));
      if (at !== want) raf = requestAnimationFrame(turn);
    };
    const go = (to: number) => { want = Math.max(-1, Math.min(1, to)); if (!raf) raf = requestAnimationFrame(turn); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") { const b = dog.getBoundingClientRect(); go((e.clientX - b.left - b.width / 2) / (window.innerWidth * 0.36)); } };
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const scroll = () => { const b = dog.getBoundingClientRect(); go(((b.top + b.height / 2) / window.innerHeight - 0.5) * 2.4); };
    window.addEventListener("pointermove", move, { passive: true });
    if (coarse) window.addEventListener("scroll", scroll, { passive: true });
    go(0.001);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  const [w, h] = PICS.dog;
  return (
    <button ref={el} type="button" className="dog" aria-label={label} onClick={() => setTilts(tilts + 1)}>
      <span key={tilts} className={cx("dog__view", tilts > 0 && (tilts % 2 ? "is-left" : "is-right"))} style={{ aspectRatio: `${w / FRAMES} / ${h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a strip of seven views */}
        <img className="dog__sheet" src="/niebo/dog.webp" width={w} height={h} alt="" loading="lazy" decoding="async" draggable={false} />
      </span>
    </button>
  );
}
