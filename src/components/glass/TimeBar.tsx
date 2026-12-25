"use client";

import { useEffect, useRef } from "react";
import { onPosition, position } from "./track";

/** The time from the first date to the last one, to scale. It fills as the glass goes from one date to the next. */
export function TimeBar({ first, dates, at }: { first: number; dates: string[]; at: number[] }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const read = () => {
      const p = Math.min(at.length - 1, Math.max(0, position() - first)), i = Math.min(at.length - 2, Math.floor(p));
      el.style.setProperty("--done", String(at[i] + (at[i + 1] - at[i]) * (p - i)));
      [...el.children].forEach((tick, k) => tick.classList.toggle("is-on", p > k - 0.5));
    };
    read();
    return onPosition(read);
  }, [first, at]);
  return (
    <div ref={bar} className="eras__bar" aria-hidden="true">
      {dates.map((d, i) => (
        <span key={d} style={{ left: `${at[i] * 100}%` }}>
          {d}
        </span>
      ))}
    </div>
  );
}
