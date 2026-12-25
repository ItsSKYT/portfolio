"use client";

import { uiNow, type Ui } from "@/content/ui";
import { useEffect, useState, useSyncExternalStore } from "react";

/* ---------- Toasts: fire-and-forget messages shown by <Toaster /> ---------- */

export const TOAST_EVENT = "skyt:toast";

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: message }));
}

/** Copies text (Clipboard API, then the legacy selection fallback) and always tells the visitor what happened. */
export async function copyText(text: string, label = text): Promise<boolean> {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.appendChild(area);
    area.select();
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
  }
  const t = uiNow().copy;
  toast(`${ok ? t.ok : t.fail} ${label}`);
  return ok;
}

/* ---------- Theme: Night by default, Day when the visitor picks it ---------- */

export type Theme = "dark" | "light";

export function subscribeTheme(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, readTheme, () => "dark");
}

export function toggleTheme() {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
  return next;
}

/* ---------- Scrolling: through Lenis when it runs, natively otherwise ---------- */

type SmoothScroller = { scrollTo: (target: number | HTMLElement, options?: { offset?: number }) => void };

let scroller: SmoothScroller | null = null;

/** SmoothScroll registers its Lenis instance here (window.lenis is Lenis's own metadata). */
export function setSmoothScroller(s: SmoothScroller | null) {
  scroller = s;
}

export function scrollToId(id: string) {
  const el = id === "top" ? document.body : document.getElementById(id);
  if (!el) return;
  if (scroller) {
    scroller.scrollTo(id === "top" ? 0 : el, { offset: 0 });
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (id === "top") window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

/* ---------- Local time in Poland ---------- */

const warsaw = new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", hour: "2-digit", minute: "2-digit", hour12: false });

/** "14:32" in Europe/Warsaw, refreshed every 15 s; null until mounted (no hydration mismatch). */
export function useWarsawTime() {
  const [time, setTime] = useState<{ text: string; hour: number } | null>(null);
  useEffect(() => {
    const tick = () => {
      const text = warsaw.format(new Date());
      setTime({ text, hour: parseInt(text.slice(0, 2), 10) });
    };
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 15_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  return time;
}

/** A short, honest note about what the hour means. */
export function dayNote(hour: number, t: Ui["day"]) {
  if (hour < 6) return t.night;
  if (hour < 10) return t.morning;
  if (hour < 18) return t.day;
  if (hour < 23) return t.evening;
  return t.late;
}

/* ---------- Platform ---------- */

function noop() {
  return () => {};
}

export const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
/** Safari and no other browser, which all have "Safari" in their names too. */
export const isSafari = () => /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);

/** True on Apple platforms, for showing ⌘ instead of Ctrl. False during SSR. */
export function useIsMac() {
  return useSyncExternalStore(noop, isMac, () => false);
}
