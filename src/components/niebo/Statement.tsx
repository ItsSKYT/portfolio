"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { toggleTheme } from "@/lib/ui";
import { LogoMark } from "../skyt/LogoMark";

type Thing = "eye" | "switch" | "base" | "pulse";

/** The eye of the logo. It looks where the pointer is and blinks when pressed. */
function Eye({ label }: { label: string }) {
  const el = useRef<HTMLButtonElement>(null);
  const [blinks, setBlinks] = useState(0);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let raf = 0, x = 0, y = 0;
    const look = () => {
      raf = 0;
      const b = el.current?.getBoundingClientRect();
      if (!b || b.bottom < 0 || b.top > window.innerHeight) return;
      const dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2, far = Math.hypot(dx, dy) || 1, k = Math.min(1, far / 260) * 9;
      el.current!.style.setProperty("--x", `${((dx / far) * k).toFixed(1)}`);
      el.current!.style.setProperty("--y", `${((dy / far) * k).toFixed(1)}`);
    };
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(look); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <button ref={el} type="button" className="thg thg--eye" aria-label={label} onClick={() => setBlinks(blinks + 1)}>
      <span key={blinks} className={cx(blinks > 0 && "is-blink")}>
        <LogoMark />
      </span>
    </button>
  );
}

const Switch = ({ label }: { label: string }) => (
  <button type="button" className="thg thg--switch" aria-label={label} title={label} onClick={toggleTheme}>
    <span />
  </button>
);

/** Three discs of a database. A press drops them one after another. */
function Base({ label }: { label: string }) {
  const [n, setN] = useState(0);
  return (
    <button type="button" className="thg thg--base" aria-label={label} onClick={() => setN(n + 1)}>
      <svg key={n} className={cx(n > 0 && "is-drop")} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        {[29, 20, 11].map((y, i) => (
          <g key={y} className={`d${i}`}>
            <path d={`M8 ${y}v7c0 3.6 7.2 6.4 16 6.4s16-2.8 16-6.4v-7z`} />
            <ellipse cx="24" cy={y} rx="16" ry="6.4" />
          </g>
        ))}
      </svg>
    </button>
  );
}

function Pulse({ label }: { label: string }) {
  const [n, setN] = useState(0);
  return (
    <button type="button" className="thg thg--pulse" aria-label={label} onClick={() => setN(n + 1)}>
      <svg key={n} className={cx(n > 0 && "is-fast")} viewBox="0 0 84 48" aria-hidden="true" focusable="false">
        <path d="M12 25h14l5-11 9 23 7-17 4 5h21" pathLength={100} />
      </svg>
    </button>
  );
}

/** The long sentence: words light up with the scroll, and between them stand small things that can be pressed. */
export function Statement({ text, things }: { text: string; things: Record<Thing, string> }) {
  const parts: Record<Thing, ReactNode> = { eye: <Eye label={things.eye} />, switch: <Switch label={things.switch} />, base: <Base label={things.base} />, pulse: <Pulse label={things.pulse} /> };
  const words = text.split(" ");
  return (
    <div className="statement" data-ink="">
      <h2 className="sk-sr">{text.replace(/ ?\{\w+\}/g, "")}</h2>
      {words.map((w, i) => {
        const thing = w.match(/^\{(\w+)\}$/)?.[1] as Thing | undefined;
        return (
          <Fragment key={i}>
            {thing ? (
              <span data-w="">{parts[thing]}</span>
            ) : (
              <span data-w="" aria-hidden="true">
                {w}
              </span>
            )}{" "}
          </Fragment>
        );
      })}
    </div>
  );
}
