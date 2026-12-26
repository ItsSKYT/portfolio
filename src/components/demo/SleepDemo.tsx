"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/skyt";
import type { Play } from "@/content/play";
import { cx, vars } from "@/lib/cx";
import { useSeen } from "./useSeen";

const REST = 30;

/** Riffle: the hidden player works only as long as there is something to play. */
export function SleepDemo({ t }: { t: Play["riffle"] }) {
  const [el, seen] = useSeen<HTMLDivElement>();
  const [on, setOn] = useState(true);
  const [left, setLeft] = useState(REST);
  const asleep = !on && left <= 0;

  useEffect(() => {
    if (!seen || on || asleep) return;
    const id = window.setInterval(() => setLeft((s) => s - 1), 150);
    return () => window.clearInterval(id);
  }, [seen, on, asleep]);

  return (
    <div ref={el} className={cx("sd", on ? "is-on" : asleep ? "is-asleep" : "is-idle")}>
      <div className="sd__player" aria-hidden="true">
        <span className="sd__cover">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <i key={i} style={vars({ "--i": i })} />
          ))}
        </span>
        <span className="sd__lines">
          <i /> <i />
          <span />
        </span>
      </div>
      <div className="sd__engine" aria-hidden="true">
        <svg viewBox="0 0 120 120" focusable="false">
          <circle cx="60" cy="60" r="54" />
          <circle className="sd__ring" cx="60" cy="60" r="54" pathLength={100} style={vars({ "--left": on ? 1 : Math.max(0, left) / REST })} />
        </svg>
        <b>{on ? "♪" : asleep ? "" : left}</b>
        {asleep && (
          <span className="sd__zzz">
            <i>z</i>
            <i>z</i>
            <i>z</i>
          </span>
        )}
      </div>
      <div className="sd__text">
        <p className="heading" aria-live="polite">
          {on ? t.on : asleep ? t.asleep : `${t.idle} ${REST} ${t.seconds}`}
        </p>
        <p>
          {asleep ? (
            t.wake
          ) : (
            <>
              <b>~146 MB</b> {t.memory}
            </>
          )}
        </p>
      </div>
      <div className="demo__keys">
        <Button onClick={() => { setOn(!on); setLeft(REST); }}>{on ? t.pause : t.play}</Button>
      </div>
    </div>
  );
}
