"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { useUi } from "@/lib/locale";
import { copyText, isMac, setSmoothScroller, useWarsawTime } from "@/lib/ui";

/** "Polska 14:32" for the footer; blank until mounted so the server HTML never shows a wrong time. */
export function LocalTime() {
  const time = useWarsawTime();
  const t = useUi();
  return <span className="foot-time">{t.country} {time?.text ?? "--:--"}</span>;
}

/** A number that counts up with the scroll. The real one is always there for screen readers and without scripts. */
export function Counter({ value }: { value: string }) {
  return (
    <>
      <span className="sk-sr">{value}</span>
      <span aria-hidden="true">{value}</span>
    </>
  );
}

/** Lenis smooth scrolling on fine pointers; off for touch and reduced motion. A Mac trackpad glides by itself, so there it only follows closely. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: isMac() ? 0.2 : 0.09, anchors: true });
    setSmoothScroller(lenis);
    return () => {
      lenis.destroy();
      setSmoothScroller(null);
    };
  }, []);
  return null;
}

/** Shows the address with a copy button; "Skopiowano" confirms for two seconds. */
export function CopyEmail({ email }: { email: string }) {
  const t = useUi();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    if (!(await copyText(email))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="sk-copy">
      <a className="sk-link" href={`mailto:${email}`}>
        {email}
      </a>
      <button type="button" className={`sk-copy__btn${copied ? " is-copied" : ""}`} onClick={copy}>
        <span className="sk-copy__label">{t.copy.button}</span>
        <span className="sk-copy__done">{t.copy.done}</span>
      </button>
      <span className="sk-sr" aria-live="polite">
        {copied ? t.copy.live : ""}
      </span>
    </div>
  );
}
