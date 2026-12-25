"use client";

import { useEffect, useRef, useState } from "react";
import { useDiscord } from "@/components/discord/DiscordProvider";
import { cx } from "@/lib/cx";
import { subscribeTheme } from "@/lib/ui";
import type { FormKey } from "@/scene/forms";
import type { GlassScene, WordBox } from "@/scene/GlassScene";
import type { Marker, Place } from "@/scene/stops";
import type { WordKey } from "@/scene/words";
import { applyMoves } from "./ScrollMoves";
import { HOLD, measure, onFocusChange, publish } from "./track";

/** A Mac drops the graphics context when it sleeps or changes the graphics card: the scene comes back this many times. */
const LIVES = 4;
const isDay = () => (document.documentElement.dataset.theme === "light" ? 1 : 0);

/**
 * The glass behind the page. Without `form` it is fixed, follows the [data-at] elements and draws the [data-word] titles;
 * with one it fills its own box. If WebGL is missing or fails, html[data-scene="off"] shows still pictures instead.
 */
export function Stage({ form }: { form?: FormKey }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<GlassScene | null>(null);
  const [life, setLife] = useState(0);
  const listening = useDiscord().songs.length > 0;

  useEffect(() => {
    scene.current?.setListening(listening);
  }, [listening, life]);

  useEffect(() => {
    const html = document.documentElement, el = canvas.current, holder = box.current;
    if (!el || !holder || html.dataset.scene !== "on") return;
    const calm = html.dataset.calm !== undefined;
    const marks = form ? [] : [...document.querySelectorAll<HTMLElement>("[data-at]")];
    const titles = [...(form ? holder.parentElement! : document).querySelectorAll<SVGElement>("[data-word]")];
    const markers: Marker[] = form
      ? [{ form, place: "centre" }]
      : marks.map((m) => {
          const [f, place] = m.dataset.at!.split(":");
          return { form: f as FormKey, place: place as Place };
        });
    const phone = window.matchMedia("(max-width: 959px)");
    let alive = true, raf = 0, visible = true, held = false, shown = 0, fade = 0, again = 0;
    const off: (() => void)[] = [];

    const update = () => {
      raf = 0;
      applyMoves();
      const s = scene.current, at = form ? 0 : measure(marks, phone.matches);
      if (!form) publish(at);
      if (!s) return;
      const frame = el.getBoundingClientRect(), boxes: WordBox[] = [];
      for (const t of titles) {
        const r = t.getBoundingClientRect(), show = Number(t.parentElement!.style.opacity || 1);
        if (show > 0.01 && r.right > frame.left && r.left < frame.right && r.bottom > frame.top - 20 && r.top < frame.bottom + 20 && boxes.length < 2)
          boxes.push({ key: t.dataset.word as WordKey, x: r.left - frame.left, y: r.top - frame.top, w: r.width, h: r.height, show });
      }
      s.setWords(boxes);
      if (!calm) return s.setPosition(at);
      const next = Math.round(at);
      if (next === shown) return;
      shown = next;
      el.style.opacity = "0";
      window.clearTimeout(fade);
      fade = window.setTimeout(() => {
        s.setPosition(next);
        el.style.opacity = "";
      }, 220);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const listen = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(type, fn, o);
      off.push(() => window.removeEventListener(type, fn, o));
    };
    listen("scroll", queue, { passive: true });
    listen("resize", queue);
    update();

    const restart = () => {
      if (alive) setLife((n) => n + 1);
    };
    const fail = () => {
      html.dataset.scene = "off";
      holder.classList.remove("is-ready");
      scene.current?.dispose();
      scene.current = null;
    };
    phone.addEventListener("change", restart);
    off.push(() => phone.removeEventListener("change", restart));

    import("@/scene/GlassScene")
      .then(({ GlassScene }) => {
        if (!alive) return;
        const s = new GlassScene(el, { markers, small: phone.matches, single: Boolean(form), calm, day: isDay(), onReady: () => holder.classList.add("is-ready") });
        scene.current = s;
        update();
        off.push(subscribeTheme(() => s.setDay(isDay())));
        off.push(onFocusChange((i) => s.setFocus(i)));
        const local = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          return [e.clientX - r.left, e.clientY - r.top] as const;
        };
        listen("pointermove", (e) => e.pointerType !== "touch" && s.setPointer(...local(e)), { passive: true });
        listen("pointerdown", (e) => !(e.target as Element).closest?.("a, button, input") && s.pulse(...local(e)), { passive: true });
        const leave = () => s.leave();
        html.addEventListener("pointerleave", leave);
        off.push(() => html.removeEventListener("pointerleave", leave));
        const lost = (e: Event) => {
          e.preventDefault();
          fail();
          if (life >= LIVES) return;
          const back = () => {
            html.dataset.scene = "on";
            restart();
          };
          again = window.setTimeout(() => (document.hidden ? document.addEventListener("visibilitychange", back, { once: true }) : back()), 1200);
          off.push(() => document.removeEventListener("visibilitychange", back));
        };
        el.addEventListener("webglcontextlost", lost);
        off.push(() => el.removeEventListener("webglcontextlost", lost));
        const replay = () => s.replayIntro();
        window.addEventListener("glass:intro", replay);
        off.push(() => window.removeEventListener("glass:intro", replay));
        const run = () => (visible && !held && !document.hidden ? s.start() : s.stop());
        document.addEventListener("visibilitychange", run);
        off.push(() => document.removeEventListener("visibilitychange", run));
        const hold = (e: Event) => {
          held = (e as CustomEvent<boolean>).detail;
          run();
        };
        window.addEventListener(HOLD, hold);
        off.push(() => window.removeEventListener(HOLD, hold));
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          run();
        });
        io.observe(holder);
        const ro = new ResizeObserver(() => {
          s.resize();
          queue();
        });
        ro.observe(holder);
        off.push(() => {
          io.disconnect();
          ro.disconnect();
        });
      })
      .catch(fail);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(fade);
      window.clearTimeout(again);
      off.forEach((fn) => fn());
      scene.current?.dispose();
      scene.current = null;
    };
  }, [form, life]);

  return (
    <div ref={box} className={cx("stage", form && "stage--single")} aria-hidden="true">
      <canvas key={life} ref={canvas} />
    </div>
  );
}
