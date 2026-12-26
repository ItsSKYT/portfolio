"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { DiscordProvider } from "@/components/discord/DiscordProvider";
import { HeroPanel } from "@/components/discord/HeroPanel";
import { content } from "@/content";
import { EXAMPLES, topics } from "@/content/ask";
import { getProject } from "@/content/projects";
import { projectPath } from "@/content/ui";
import { answer, type Reply } from "@/lib/ask";
import { cx } from "@/lib/cx";
import { useLocale, useUi } from "@/lib/locale";
import { copyText, pickTheme } from "@/lib/ui";
import { GABI_EVENT } from "../skyt/EasterEgg";
import { SkyPic } from "./Pic";
import { ProjectPic } from "./ProjectPic";
import { Arrive, Turns } from "./Words";

const ASK_EVENT = "skyt:ask";
/** Opens the conversation, with a question or empty. */
export const ask = (question = "") => void window.dispatchEvent(new CustomEvent<string>(ASK_EVENT, { detail: question }));

function Send({ ready }: { ready: boolean }) {
  const t = useUi().ask;
  return (
    <button type="submit" className={cx("ask__send", ready && "is-ready")} aria-label={t.send}>
      <svg viewBox="0 0 20 20" width={20} height={20} aria-hidden="true" focusable="false">
        <path d="M4 10h12M10.5 4.5 16 10l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function useQuestion(onAsk: (q: string) => void) {
  const [text, setText] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onAsk(text.trim());
    setText("");
  };
  return { text, setText, submit };
}

/** The bar in the sky. Its examples are real questions that this page can answer. */
export function AskBar() {
  const t = useUi().ask, locale = useLocale(), id = useId();
  const { text, setText, submit } = useQuestion(ask);
  const examples = useMemo(() => { const all = topics(locale); return EXAMPLES.map((e) => all.find((x) => x.id === e)!.ask); }, [locale]);
  return (
    <form className="ask ask--sky" onSubmit={submit} data-ask-bar="">
      <label className="sk-sr" htmlFor={id}>
        {t.label}
      </label>
      <div className="ask__field">
        <input id={id} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" enterKeyHint="send" maxLength={160} />
        {!text && <Turns className="ask__hint" lines={examples} every={3400} render={(q) => <Arrive text={`${t.tryIt} ${q}`} />} />}
      </div>
      <Send ready={Boolean(text.trim())} />
    </form>
  );
}

/** The same bar at the bottom of the window once the one in the sky is gone. */
export function AskDock() {
  const t = useUi().ask, id = useId();
  const [shown, setShown] = useState(false);
  const { text, setText, submit } = useQuestion(ask);
  useEffect(() => {
    const bar = document.querySelector("[data-ask-bar]");
    if (bar) {
      const io = new IntersectionObserver(([e]) => setShown(!e.isIntersecting && e.boundingClientRect.top < 0));
      io.observe(bar);
      return () => io.disconnect();
    }
    const look = () => setShown(window.scrollY > 280);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  return (
    <form className={cx("ask ask--dock", shown && "is-on")} onSubmit={submit} inert={!shown}>
      <label className="sk-sr" htmlFor={id}>
        {t.label}
      </label>
      <div className="ask__field">
        <input id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder={t.docked} autoComplete="off" enterKeyHint="send" maxLength={160} />
      </div>
      <Send ready={Boolean(text.trim())} />
    </form>
  );
}

function Card({ card }: { card: NonNullable<Reply["card"]> }) {
  const locale = useLocale(), t = useUi();
  const { site, projects } = content[locale];
  if (card === "mail") {
    return (
      <div className="chat__card chat__mail">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <button type="button" className="sk-btn sk-btn--quiet sk-btn--sm" onClick={() => void copyText(site.email)}>
          {t.ask.copyMail}
        </button>
      </div>
    );
  }
  if (card === "discord") {
    return (
      <div className="chat__card">
        <DiscordProvider userId={site.discordId}>
          <HeroPanel project={{ name: projects.lead.title, href: getProject("anime-surf")!.visit! }} availability={site.availability} discordHref={site.links.discord} />
        </DiscordProvider>
      </div>
    );
  }
  const slug = card.slice("project:".length), p = getProject(slug)!;
  return (
    <a className="chat__card chat__project" href={projectPath(locale, slug)}>
      <span className="chat__sky" aria-hidden="true">
        <SkyPic name="puffc" />
        <ProjectPic slug={slug} />
      </span>
      <span>
        <b>{p.title}</b>
        <span>{p.copy[locale].role}</span>
        <span className="sk-link">{t.more}</span>
      </span>
    </a>
  );
}

type Turn = { id: number; q: string; a: Reply };

function Chat({ first, onClose }: { first: string; onClose: () => void }) {
  const t = useUi().ask, locale = useLocale(), id = useId();
  const box = useRef<HTMLDialogElement>(null), log = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const [turns, setTurns] = useState<Turn[]>(() => (first ? [{ id: 0, q: first, a: answer(first, locale) }] : []));
  const start = useMemo(() => { const all = topics(locale); return ["who", "projects", "services", "hire", "free"].map((e) => all.find((x) => x.id === e)!.ask); }, [locale]);

  const say = (q: string) => {
    if (!q) return;
    setTurns((old) => [...old, { id: old.length, q, a: answer(q, locale, old.at(-1)?.a.about) }]);
  };
  const { text, setText, submit } = useQuestion(say);
  const last = turns.at(-1);

  useEffect(() => {
    const d = box.current!, root = document.documentElement, was = root.style.overflow;
    if (!d.open) d.showModal();
    root.style.overflow = "hidden";
    // On a phone the keyboard would cover the answer.
    if (!first || !window.matchMedia("(pointer: coarse)").matches) input.current?.focus({ preventScroll: true });
    const view = window.visualViewport;
    const fit = () => view && d.style.setProperty("--tall", `${view.height}px`);
    fit();
    view?.addEventListener("resize", fit);
    return () => {
      view?.removeEventListener("resize", fit);
      root.style.overflow = was;
      d.close();
    };
  }, [first]);

  useEffect(() => {
    if (!last) return;
    log.current?.lastElementChild?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    const { act } = last.a;
    if (act === "gabi") {
      const wait = window.setTimeout(() => { onClose(); window.dispatchEvent(new Event(GABI_EVENT)); }, 900);
      return () => window.clearTimeout(wait);
    }
    if (act) pickTheme(act);
  }, [last, onClose]);

  return (
    <dialog
      ref={box}
      className="chat"
      aria-labelledby={`${id}-t`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === box.current || (e.target as Element).closest("a[href*='#'], a[href^='/']")) onClose(); }}
    >
      <div className="chat__in">
        <header className="chat__top">
          <div>
            <h2 id={`${id}-t`}>{t.title}</h2>
            <p>{t.note}</p>
          </div>
          <button type="button" className="round" onClick={onClose} aria-label={t.close}>
            <Cross />
          </button>
        </header>
        <div className="chat__log" ref={log} role="log" aria-live="polite">
          {!turns.length && <p className="chat__hello display-l">{t.label}</p>}
          {turns.map(({ id: n, q, a }) => (
            <article key={n} className="chat__turn">
              <p className="chat__q">{q}</p>
              <div className="chat__a">
                <p className="chat__text">
                  <Arrive text={a.text} />
                </p>
                {a.items && (
                  <ul className="chat__items">
                    {a.items.map((x) => (
                      <li key={x.title}>
                        <b>{x.title}</b>
                        {x.text && <span>{x.text}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                {a.card && <Card card={a.card} />}
                {a.links && a.links.length > 0 && (
                  <p className="chat__links">
                    {a.links.map((l) => (
                      <a key={l.href} className="sk-btn sk-btn--quiet sk-btn--sm" href={l.href} {...(l.out ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {l.label}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
        <div className="chat__foot">
          <ul className="chat__next" aria-label={t.more}>
            {(last ? last.a.next : start).map((q) => (
              <li key={q}>
                <button type="button" onClick={() => say(q)}>
                  {q}
                </button>
              </li>
            ))}
          </ul>
          <form className="ask" onSubmit={submit}>
            <label className="sk-sr" htmlFor={id}>
              {t.label}
            </label>
            <div className="ask__field">
              <input ref={input} id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder={t.docked} autoComplete="off" enterKeyHint="send" maxLength={160} />
            </div>
            <Send ready={Boolean(text.trim())} />
          </form>
        </div>
      </div>
    </dialog>
  );
}

export function Cross() {
  return (
    <svg viewBox="0 0 20 20" width={20} height={20} aria-hidden="true" focusable="false">
      <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}

/** Listens for questions from every bar, for "/" and for Ctrl K. */
export function AskDialog() {
  const [open, setOpen] = useState<{ n: number; q: string } | null>(null);
  useEffect(() => {
    let n = 0;
    const show = (q: string) => setOpen((old) => old ?? { n: ++n, q });
    const onAsk = (e: Event) => show((e as CustomEvent<string>).detail);
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      const k = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k", slash = e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
      if ((!k && !slash) || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      show("");
    };
    window.addEventListener(ASK_EVENT, onAsk);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(ASK_EVENT, onAsk);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  const [close] = useState(() => () => setOpen(null));
  return open ? <Chat key={open.n} first={open.q} onClose={close} /> : null;
}

