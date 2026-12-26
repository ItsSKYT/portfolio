"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { TechIcon } from "@/components/niebo/Tech";
import { cx, vars } from "@/lib/cx";

export type Use = { label: string; links: { label: string; href: string }[] };
type Group = { name: string; items: string[] };
type Words = { all: string; near: string; filter: string; list: string };

const REACH = 170;

/** The tools as icons in the sky. A pill lights up one shelf, an icon tells where the tool is really used. */
export function Toolbox({ groups, uses, words, first }: { groups: Group[]; uses: Record<string, Use>; words: Words; first: string }) {
  const field = useRef<HTMLDivElement>(null);
  const [shelf, setShelf] = useState<string | null>(null);
  const [picked, setPicked] = useState(first);
  const all = groups.flatMap((g) => g.items.map((name) => ({ name, group: g.name })));
  const tool = all.find((x) => x.name === picked)!, use = uses[picked];
  const near = groups.find((g) => g.name === tool.group)!.items.filter((x) => x !== picked);

  useEffect(() => {
    const box = field.current!;
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const tiles = [...box.querySelectorAll<HTMLElement>(".tool")];
    let spots: { x: number; y: number }[] = [], raf = 0, x = 0, y = 0;
    const measure = () => {
      const b = box.getBoundingClientRect();
      spots = tiles.map((t) => { const r = t.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.width / 2 }; });
    };
    const swell = () => {
      raf = 0;
      tiles.forEach((t, i) => t.style.setProperty("--near", Math.max(0, 1 - Math.hypot(spots[i].x - x, spots[i].y - y) / REACH).toFixed(3)));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!spots.length) measure();
      const b = box.getBoundingClientRect();
      x = e.clientX - b.left; y = e.clientY - b.top;
      if (!raf) raf = requestAnimationFrame(swell);
    };
    const leave = () => { cancelAnimationFrame(raf); raf = 0; spots = []; for (const t of tiles) t.style.removeProperty("--near"); };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    window.addEventListener("resize", leave);
    return () => {
      leave();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", leave);
    };
  }, []);

  const open = (name: string | null) => {
    setShelf(name);
    const items = groups.find((g) => g.name === name)?.items;
    if (items && !items.includes(picked)) setPicked(items[0]);
  };
  const pick = (name: string) => {
    setPicked(name);
    if (shelf && shelf !== all.find((x) => x.name === name)!.group) setShelf(null);
  };
  const keys = (e: KeyboardEvent) => {
    const at = all.findIndex((x) => x.name === picked), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : step ? (at + step + all.length) % all.length : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(all[to].name);
    field.current!.querySelectorAll<HTMLElement>(".tool")[to].focus();
  };

  return (
    <>
      <div className="shelves" role="group" aria-label={words.filter}>
        {[null, ...groups.map((g) => g.name)].map((name) => (
          <button key={name ?? ""} type="button" className="shelf" aria-pressed={shelf === name} onClick={() => open(name)}>
            {name ?? words.all}
            <span aria-hidden="true">{name ? groups.find((g) => g.name === name)!.items.length : all.length}</span>
          </button>
        ))}
      </div>

      <div ref={field} className={cx("toolbox", shelf && "is-sorted")} role="toolbar" aria-label={words.list} onKeyDown={keys}>
        {all.map(({ name, group }, i) => (
          <span key={name} className="toolbox__at" data-in="pop">
            <button
              type="button"
              className={cx("tool", shelf && (group === shelf ? "is-lit" : "is-dim"))}
              aria-pressed={picked === name}
              tabIndex={picked === name ? 0 : -1}
              onClick={() => pick(name)}
              style={vars({ "--i": i })}
            >
              <span className="tool__float">
                <TechIcon name={name} />
              </span>
              <span className="tool__name">{name}</span>
            </button>
          </span>
        ))}
      </div>

      <div className="about-tool" aria-live="polite">
        <div key={picked} className="about-tool__in">
          <TechIcon name={picked} className="about-tool__icon" />
          <div>
            <h3>{picked}</h3>
            <p>{tool.group}</p>
          </div>
          <div className="about-tool__use">
            <p>{use ? use.label : words.near}</p>
            <ul>
              {use
                ? use.links.map((l) => (
                    <li key={l.href + l.label}>
                      <a className="pill" href={l.href}>
                        {l.label}
                      </a>
                    </li>
                  ))
                : near.map((x) => (
                    <li key={x}>
                      <button type="button" className="pill pill--tool" onClick={() => pick(x)}>
                        <TechIcon name={x} />
                        {x}
                      </button>
                    </li>
                  ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
