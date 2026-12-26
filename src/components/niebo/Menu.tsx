"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { useUi } from "@/lib/locale";
import { pickTheme, usePick, type Pick } from "@/lib/ui";
import { Cross } from "./Ask";

const ICONS: Record<Pick, string> = {
  system: "M3.5 4.5h13v9h-13zM7.5 17h5",
  light: "M10 6.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8ZM10 1.8v1.8M10 16.4v1.8M1.8 10h1.8M16.4 10h1.8M4.2 4.2l1.3 1.3M14.5 14.5l1.3 1.3M4.2 15.8l1.3-1.3M14.5 5.5l1.3-1.3",
  dark: "M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z",
};

function Themes() {
  const t = useUi().menu, pick = usePick(), name = useId();
  return (
    <fieldset className="themes">
      <legend className="sk-sr">{t.theme}</legend>
      {(["system", "light", "dark"] as const).map((p) => (
        <label key={p} className={cx(p === pick && "is-on")} title={t[p]}>
          <input type="radio" name={name} checked={p === pick} onChange={() => pickTheme(p)} />
          <span className="sk-sr">{t[p]}</span>
          <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden="true" focusable="false">
            <path d={ICONS[p]} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </label>
      ))}
    </fieldset>
  );
}

type Link = { label: string; href: string; lang?: string };

export function Menu({ links, small }: { links: Link[]; small: Link[] }) {
  const t = useUi().menu, title = useId();
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const d = box.current!, root = document.documentElement, was = root.style.overflow;
    d.showModal();
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = was;
      d.close();
    };
  }, [open]);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className="sk-btn sk-btn--primary sk-btn--menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        {t.open}
      </button>
      {open && (
        <dialog ref={box} className="menu" aria-labelledby={title} onClose={close} onClick={(e) => (e.target === box.current || (e.target as Element).closest("a")) && close()}>
          <div className="menu__in">
            <h2 id={title} className="sk-sr">
              {t.title}
            </h2>
            <div className="menu__top">
              <Themes />
              <button type="button" className="round" onClick={close} aria-label={t.close}>
                <Cross />
              </button>
            </div>
            <ul className="menu__links">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
            <ul className="menu__small">
              {small.map((l) => (
                <li key={l.href}>
                  <a href={l.href} lang={l.lang} hrefLang={l.lang}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </dialog>
      )}
    </>
  );
}
