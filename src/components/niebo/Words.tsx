"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cx, vars } from "@/lib/cx";
import { useReducedMotion } from "@/lib/motion";

/** Words that come out of a blur one after another, once, when they appear. */
export function Arrive({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      {(text.match(/\S+\s*/g) ?? []).map((w, i) => (
        <span key={i} className="arrive" style={vars({ "--i": i + delay })}>
          {w}
        </span>
      ))}
    </>
  );
}

/** A text whose words light up with the scroll. */
export function Ink({ text, className, as: Tag = "p" }: { text: string; className?: string; as?: "p" | "h2" | "h3" }) {
  return (
    <Tag className={cx("ink", className)} data-ink="">
      {(text.match(/\S+\s*/g) ?? []).map((w, i) => (
        <span key={i} data-w="">
          {w}
        </span>
      ))}
    </Tag>
  );
}

/** One line at a time; the next one comes out of a blur. Screen readers get `label` instead. */
export function Turns({ lines, every = 2600, label, className, render }: { lines: string[]; every?: number; label?: string; className?: string; render?: (line: string) => ReactNode }) {
  const still = useReducedMotion();
  const [tick, setTick] = useState(0);
  const n = lines.length;
  useEffect(() => {
    if (still || n < 2) return;
    const id = window.setInterval(() => !document.hidden && setTick((i) => i + 1), every);
    return () => window.clearInterval(id);
  }, [still, n, every]);
  const on = still ? 0 : tick % n;
  return (
    <span className={cx("turns", className)}>
      {label && <span className="sk-sr">{label}</span>}
      {lines.map((line, i) => (
        <span key={line} aria-hidden="true" className={cx("turns__line", i === on && "is-on", tick > 0 && i === (on + n - 1) % n && "is-off")}>
          {render ? render(line) : line}
        </span>
      ))}
    </span>
  );
}
