"use client";

import { useEffect, useRef } from "react";
import type { GlassScene, WordBox } from "@/scene/GlassScene";
import type { WordKey } from "@/scene/words";
import { HOLD } from "./track";

const BREAK_MS = 2600;
const ease = (t: number) => t * t * (3 - 2 * t);
const part = (a: number, b: number, t: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

/** A rose drop that breaks and sets into a beating heart once `whole` is true. Draws the [data-word] titles of its parent. */
export function HeartStage({ whole }: { whole: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const since = useRef(0);

  useEffect(() => {
    since.current = whole ? performance.now() : 0;
  }, [whole]);

  useEffect(() => {
    const html = document.documentElement, el = canvas.current, holder = box.current;
    if (!el || !holder || html.dataset.scene !== "on") return;
    const calm = html.dataset.calm !== undefined, words = [...holder.parentElement!.querySelectorAll<SVGElement>("[data-word]")];
    let alive = true, raf = 0, scene: GlassScene | null = null, seen = "";
    const off: (() => void)[] = [];
    window.dispatchEvent(new CustomEvent<boolean>(HOLD, { detail: true }));

    const fail = () => {
      cancelAnimationFrame(raf);
      scene?.dispose();
      scene = null;
      holder.classList.remove("is-ready");
      holder.classList.add("is-off");
    };

    import("@/scene/GlassScene")
      .then(({ GlassScene }) => {
        if (!alive) return;
        const s = (scene = new GlassScene(el, {
          markers: [{ form: "bud", place: "centre" }, { form: "heart", place: "centre" }],
          small: window.matchMedia("(max-width: 959px)").matches,
          single: true, calm,
          day: html.dataset.theme === "light" ? 1 : 0,
          onReady: () => holder.classList.add("is-ready"),
        }));
        const follow = () => {
          raf = requestAnimationFrame(follow);
          const t = since.current ? (calm ? 1 : Math.min(1, (performance.now() - since.current) / BREAK_MS)) : 0, frame = el.getBoundingClientRect();
          const boxes: WordBox[] = t < 0.5 ? [] : words.map((w, i) => {
            const r = w.getBoundingClientRect(), show = calm ? 1 : part(0.62 + i * 0.14, 0.86 + i * 0.14, t);
            return { key: w.dataset.word as WordKey, x: r.left - frame.left, y: r.top - frame.top + (1 - show) * r.height * 0.35, w: r.width, h: r.height, show };
          });
          const now = `${t}:${boxes.map((b) => [b.x, b.y, b.w, b.show]).join()}`;
          if (now === seen) return;
          seen = now;
          s.setWords(boxes);
          s.setPosition(ease(t));
        };
        follow();
        s.start();
        const point = (fn: (x: number, y: number) => void) => (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          fn(e.clientX - r.left, e.clientY - r.top);
        };
        const move = point((x, y) => s.setPointer(x, y)), press = point((x, y) => s.pulse(x, y));
        const down = (e: PointerEvent) => !(e.target as Element).closest?.("button") && press(e);
        const run = () => (document.hidden ? s.stop() : s.start());
        const size = new ResizeObserver(() => s.resize());
        const lost = (e: Event) => {
          e.preventDefault();
          fail();
        };
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerdown", down, { passive: true });
        document.addEventListener("visibilitychange", run);
        el.addEventListener("webglcontextlost", lost);
        size.observe(holder);
        off.push(() => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerdown", down);
          document.removeEventListener("visibilitychange", run);
          el.removeEventListener("webglcontextlost", lost);
          size.disconnect();
        });
      })
      .catch(fail);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      off.forEach((fn) => fn());
      scene?.dispose();
      window.dispatchEvent(new CustomEvent<boolean>(HOLD, { detail: false }));
    };
  }, []);

  return (
    <div ref={box} className="love__stage" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
