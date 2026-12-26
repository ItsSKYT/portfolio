"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ProjectPic } from "./ProjectPic";

export type Story = { slug: string; name: string; title: string; text: string; href: string };

/** Big cards that travel sideways while the page scrolls down. On a small window they are simply swiped. */
export function Stories({ items, more, label }: { items: Story[]; more: string; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = el.current!, row = box.querySelector<HTMLElement>(".way__row")!;
    const wide = window.matchMedia("(min-width: 960px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)");
    let raf = 0, far = 0;
    const place = () => {
      raf = 0;
      if (!far) return;
      const p = Math.min(1, Math.max(0, -box.getBoundingClientRect().top / Math.max(1, box.offsetHeight - window.innerHeight)));
      row.style.transform = `translate3d(${(-far * p).toFixed(1)}px, 0, 0)`;
      box.style.setProperty("--p", p.toFixed(4));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
    const fit = () => {
      if (wide.matches) box.dataset.travel = "";
      else delete box.dataset.travel;
      far = wide.matches ? Math.max(0, row.scrollWidth - window.innerWidth) : 0;
      box.style.setProperty("--far", `${far}px`);
      if (!far) row.style.transform = "";
      queue();
    };
    const focus = (e: FocusEvent) => {
      if (!far) return;
      const card = (e.target as Element).closest<HTMLElement>(".way__card");
      if (!card) return;
      const p = Math.min(1, card.offsetLeft / far), top = box.getBoundingClientRect().top + window.scrollY;
      row.parentElement!.scrollLeft = 0;
      window.scrollTo({ top: top + p * (box.offsetHeight - window.innerHeight) });
    };
    fit();
    wide.addEventListener("change", fit);
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", queue, { passive: true });
    row.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(raf);
      wide.removeEventListener("change", fit);
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", queue);
      row.removeEventListener("focusin", focus);
    };
  }, []);
  return (
    <div ref={el} className="way">
      <div className="way__window" tabIndex={0} role="group" aria-label={label}>
        <ul className="way__row">
          {items.map((s, i) => (
            <li key={s.slug} className={`way__card way__card--${s.slug} sky`} style={{ "--i": i } as CSSProperties}>
              <span className="stars" aria-hidden="true" />
              <div className="way__pic" aria-hidden="true">
                <ProjectPic slug={s.slug} />
              </div>
              <div className="way__text">
                <p className="badge">{s.name}</p>
                <h3 className="display-m">{s.title}</h3>
                <p className="body-l">{s.text}</p>
                <a className="sk-link" href={s.href}>
                  {more}
                  <span className="sk-sr">: {s.name}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
