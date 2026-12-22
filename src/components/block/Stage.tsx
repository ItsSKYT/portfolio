"use client";

import { useEffect, useRef } from "react";
import { useDiscord } from "@/components/discord/DiscordProvider";
import { cx } from "@/lib/cx";
import { nightNow } from "@/lib/sky";
import { onSky } from "@/lib/ui";
import type { BlockScene } from "@/scene/BlockScene";
import type { StopKey } from "@/scene/stops";
import type { SceneCopy } from "@/scene/textures";
import { measure, onFocusChange, publish } from "./track";

declare global {
  interface Window {
    skytBlock?: BlockScene;
  }
}

/**
 * The 3D block behind the page. With several stops it is fixed and follows the scroll; with one it sits in its box.
 * If WebGL is missing, fails, or the visitor prefers less motion, html[data-scene="off"] shows still pictures instead.
 */
export function Stage({ stops, copy, links = [] }: { stops: StopKey[]; copy: SceneCopy; links?: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BlockScene | null>(null);
  const single = stops.length === 1;
  const { presence } = useDiscord();
  const listening = Boolean(presence?.listening_to_spotify);

  useEffect(() => {
    scene.current?.setListening(listening);
  }, [listening]);

  useEffect(() => {
    const html = document.documentElement;
    const el = canvas.current;
    const holder = box.current;
    if (!el || !holder) return;
    const sections = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
    const phone = window.matchMedia("(max-width: 959px)");
    let alive = true;
    let raf = 0;
    let visible = true;
    const off: (() => void)[] = [];

    const update = () => {
      raf = 0;
      if (single || !sections.length) return;
      const p = measure(sections, phone.matches);
      publish(p);
      scene.current?.setPosition(p.at, p.pan);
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

    const fail = () => {
      html.dataset.scene = "off";
      scene.current?.dispose();
      scene.current = null;
      queue();
    };

    if (html.dataset.scene === "on") {
      import("@/scene/BlockScene")
        .then(({ BlockScene }) => {
          if (!alive) return;
          const s = new BlockScene(el, {
            copy,
            links,
            order: stops,
            small: phone.matches,
            night: nightNow(),
            onProgress: (n) => holder.style.setProperty("--load", String(n)),
            onReady: () => holder.classList.add("is-ready"),
          });
          scene.current = s;
          window.skytBlock = s;
          update();
          off.push(onSky(() => s.setNight(nightNow())));
          off.push(onFocusChange((f) => s.setFocus(f)));
          const local = (e: { clientX: number; clientY: number }) => {
            const r = el.getBoundingClientRect();
            return [e.clientX - r.left, e.clientY - r.top] as const;
          };
          listen("pointermove", (e) => e.pointerType !== "touch" && s.setPointer(...local(e), e.target === el), { passive: true });
          el.addEventListener("click", (e) => s.click(...local(e)));
          el.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            fail();
          });
          const replay = () => s.replayIntro();
          window.addEventListener("block:intro", replay);
          off.push(() => window.removeEventListener("block:intro", replay));
          const run = () => (visible && !document.hidden ? s.start() : s.stop());
          document.addEventListener("visibilitychange", run);
          off.push(() => document.removeEventListener("visibilitychange", run));
          const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            run();
          });
          io.observe(holder);
          const ro = new ResizeObserver(() => s.resize());
          ro.observe(holder);
          off.push(() => {
            io.disconnect();
            ro.disconnect();
          });
        })
        .catch(fail);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      off.forEach((fn) => fn());
      scene.current?.dispose();
      scene.current = null;
    };
    // The stops, texts and links of a page never change after it is rendered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={box} className={cx("stage", single && "stage--single")} aria-hidden="true">
      <canvas ref={canvas} />
      <span className="stage__load" />
    </div>
  );
}
