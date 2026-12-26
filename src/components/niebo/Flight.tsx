"use client";

import { useEffect, useRef } from "react";
import { cx } from "@/lib/cx";
import { Pic } from "./Pic";

/** The paper plane follows a dashed line across the section while the page scrolls, and leaves a trail behind it. */
export function Flight({ d, box, className, pic = "plane-b", from = 0.95, to = 0.1 }: { d: string; box: [number, number]; className?: string; pic?: "plane-b" | "plane-c"; from?: number; to?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = el.current!, path = root.querySelector<SVGPathElement>(".flight__way")!, done = root.querySelector<SVGPathElement>(".flight__done")!, plane = root.querySelector<HTMLElement>(".flight__plane")!;
    if (!path.getTotalLength) return;
    const long = path.getTotalLength(), still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, at = NaN;
    const put = (p: number) => {
      const a = path.getPointAtLength(long * p), b = path.getPointAtLength(Math.min(long, long * p + 2)), c = path.getPointAtLength(Math.max(0, long * p - 2)), k = root.offsetWidth / box[0], v = root.offsetHeight / box[1];
      const turn = (Math.atan2((b.y - c.y) * v, (b.x - c.x) * k) * 180) / Math.PI;
      plane.style.transform = `translate3d(${(a.x * k).toFixed(1)}px, ${(a.y * v).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${(turn * 0.72).toFixed(1)}deg)`;
      done.style.strokeDashoffset = String(1 - p);
    };
    const frame = () => {
      raf = 0;
      const r = root.getBoundingClientRect(), vh = window.innerHeight, p = Math.min(1, Math.max(0, (vh * from - r.top) / (vh * (from - to) + r.height * 0.5)));
      if (p !== at) { at = p; put(p); }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const size = new ResizeObserver(() => { at = NaN; if (still) put(0.62); else queue(); });
    size.observe(root);
    if (still) put(0.62);
    else { frame(); window.addEventListener("scroll", queue, { passive: true }); }
    return () => { cancelAnimationFrame(raf); size.disconnect(); window.removeEventListener("scroll", queue); };
  }, [box, from, to]);
  return (
    <div ref={el} className={cx("flight", className)} aria-hidden="true">
      <svg viewBox={`0 0 ${box[0]} ${box[1]}`} preserveAspectRatio="none" focusable="false">
        <mask id={`flight-${pic}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width={box[0] + 40} height={box[1] + 40}>
          <path className="flight__done" d={d} pathLength={1} />
        </mask>
        <path className="flight__way" d={d} mask={`url(#flight-${pic})`} />
      </svg>
      <Pic name={pic} className="flight__plane" />
    </div>
  );
}
