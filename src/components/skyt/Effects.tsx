"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { useUi } from "@/lib/locale";
import { useInView, useReducedMotion } from "@/lib/motion";
import { copyText, setSmoothScroller, useWarsawTime } from "@/lib/ui";

/** "Polska 14:32" for the footer; blank until mounted so the server HTML never shows a wrong time. */
export function LocalTime() {
  const time = useWarsawTime();
  const t = useUi();
  return <span className="foot-time">{t.country} {time?.text ?? "--:--"}</span>;
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
/** Counts "1000+" up from 0 when scrolled into view, keeping the suffix. Non-numeric values show as is. */
export function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const match = value.match(/^(\d+)(.*)$/);

  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^(\d+)(.*)$/);
    if (!inView || !m || !el) return;
    if (reduced) {
      el.textContent = value;
      return;
    }
    const target = parseInt(m[1], 10);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1800);
      el.textContent = `${Math.round(easeOutExpo(p) * target)}${m[2]}`;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, value]);

  return (
    <>
      <span className="sk-sr">{value}</span>
      <span ref={ref} aria-hidden="true">
        {match ? `0${match[2]}` : value}
      </span>
    </>
  );
}

/** Lenis smooth scrolling on fine pointers; off for touch and reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });
    setSmoothScroller(lenis);
    return () => {
      lenis.destroy();
      setSmoothScroller(null);
    };
  }, []);
  return null;
}

/** Keeps the sky in step with the sun in Warsaw while the page is open. */
export function SkyClock() {
  useEffect(() => {
    const id = window.setInterval(() => window.skytSky?.(), 60_000);
    return () => window.clearInterval(id);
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
