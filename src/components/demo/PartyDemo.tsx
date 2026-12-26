"use client";

import { useEffect, useRef, useState } from "react";
import { Pic, SkyPic } from "@/components/niebo/Pic";
import type { Play } from "@/content/play";
import { cx, vars } from "@/lib/cx";
import { useSeen } from "./useSeen";

const LENGTH = 24 * 60;
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const ICONS = { play: "M8 5.5v13l11-6.5z", pause: "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z", back: "M12 6v12l-8-6zM20 6v12l-8-6z", skip: "M12 6v12l8-6zM4 6v12l8-6z" };
type Act = keyof typeof ICONS;

/** anime.surf: two windows of one watch party. Whatever happens in one, the other repeats a moment later. */
export function PartyDemo({ t }: { t: Play["anime-surf"] }) {
  const [el, seen] = useSeen<HTMLDivElement>();
  const [windows, setWindows] = useState([{ at: 724, on: true }, { at: 724, on: true }]);
  const [said, setSaid] = useState<{ who: number; act: Act } | null>(null);
  const late = useRef(0);

  useEffect(() => {
    if (!seen) return;
    const id = window.setInterval(() => setWindows((w) => w.map((x) => (x.on ? { ...x, at: (x.at + 0.25) % LENGTH } : x))), 250);
    return () => window.clearInterval(id);
  }, [seen]);
  useEffect(() => () => window.clearTimeout(late.current), []);

  const act = (who: number, what: Act) => {
    const from = windows[who];
    const next = { on: what === "play" || (what !== "pause" && from.on), at: what === "skip" ? Math.min(LENGTH - 1, from.at + 10) : what === "back" ? Math.max(0, from.at - 10) : from.at };
    setWindows((w) => w.map((x, i) => (i === who ? next : x)));
    setSaid({ who, act: what });
    window.clearTimeout(late.current);
    late.current = window.setTimeout(() => setWindows((w) => [w[who], w[who]]), 260);
  };

  return (
    <div ref={el} className="pd">
      {[t.you, t.friend].map((name, i) => {
        const { at, on } = windows[i];
        return (
          <div key={name} className={cx("pd__win", !on && "is-still")} role="group" aria-label={name}>
            <div className="pd__scene" aria-hidden="true" style={vars({ "--t": (at % 40) / 40 })}>
              <span className="pd__sun" />
              <Pic name="board" className="pd__board" />
              <SkyPic name="dock" className="pd__wave" />
              <SkyPic name="dock" className="pd__wave pd__wave--2" />
              {!on && <span className="pd__still" />}
            </div>
            <div className="pd__bar">
              <span className="pd__who">{name}</span>
              {(["back", on ? "pause" : "play", "skip"] as Act[]).map((k) => (
                <button key={k === "back" || k === "skip" ? k : "toggle"} type="button" aria-label={`${name}: ${t[k]}`} onClick={() => act(i, k)}>
                  <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" focusable="false">
                    <path d={ICONS[k]} />
                  </svg>
                </button>
              ))}
              <time>{clock(at)}</time>
              <span className="pd__line" style={vars({ "--at": at / LENGTH })} />
            </div>
          </div>
        );
      })}
      <p className="demo__say" aria-live="polite">
        {said ? `${[t.you, t.friend][said.who]}: ${t.said[said.act]}` : t.idle}
      </p>
    </div>
  );
}
