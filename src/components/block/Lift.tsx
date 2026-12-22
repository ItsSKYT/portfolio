"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { useUi } from "@/lib/locale";
import { FLOORS, type StopKey } from "@/scene/stops";
import { onPosition, position } from "./track";

export type LiftItem = { stop: StopKey; id: string; label: string };

const ICONS: Partial<Record<StopKey, string>> = {
  roof: "M3 17h14M10 17V6M6 9l4-3 4 3M5.5 5.5 10 3l4.5 2.5",
  block: "M5 17V3h10v14M8 6.5h1M11 6.5h1M8 10h1M11 10h1M8 13.5h1M11 13.5h1",
  yard: "M10 17v-6M10 11a4.5 4.5 0 1 0-4.4-5.5A3 3 0 0 0 6 11.4h8a2.8 2.8 0 0 0 .5-5.6",
  door: "M6 3h8v14H6zM8.5 6h3M8.5 8h3M10 13h.01",
};

function Glyph({ stop, short }: { stop: StopKey; short: (n: number) => string }) {
  const n = FLOORS[stop];
  if (n !== undefined) return <>{short(n)}</>;
  return (
    <svg viewBox="0 0 20 20" width="1.1em" height="1.1em" focusable="false">
      <path d={ICONS[stop]} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useStop() {
  const [state, setState] = useState({ index: 0, dir: 0 });
  const last = useRef(0);
  useEffect(() => {
    const read = () => {
      const { at } = position();
      const index = Math.round(at);
      const moving = Math.abs(at - Math.round(at)) > 0.03;
      const dir = moving ? Math.sign(at - last.current) : 0;
      last.current = at;
      setState((s) => (s.index === index && s.dir === dir ? s : { index, dir }));
    };
    read();
    return onPosition(read);
  }, []);
  return state;
}

/** The lift's control panel: section navigation on wide screens. */
export function LiftPanel({ items }: { items: LiftItem[] }) {
  const t = useUi().block;
  const { index, dir } = useStop();
  const now = items[index];
  return (
    <nav className="lift" aria-label={t.lift}>
      <p className="lift__display" aria-hidden="true">
        <span className={cx("lift__arrow", dir !== 0 && "is-on", dir < 0 && "is-up")}>▼</span>
        <b><Glyph stop={now.stop} short={t.short} /></b>
      </p>
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={cx("lift__btn", i === index && "is-on")} aria-current={i === index ? "true" : undefined}>
              <span aria-hidden="true"><Glyph stop={it.stop} short={t.short} /></span>
              <span className="lift__label">{it.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Phones: the storey the lift is on, in the header. */
export function LiftDisplay({ items }: { items: LiftItem[] }) {
  const t = useUi().block;
  const { index } = useStop();
  const it = items[index];
  return (
    <span className="liftmini" aria-hidden="true">
      <b key={it.id}><Glyph stop={it.stop} short={t.short} /></b>
      <span>{it.label}</span>
    </span>
  );
}
