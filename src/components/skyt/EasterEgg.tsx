"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HeartStage } from "@/components/glass/HeartStage";
import { Still } from "@/components/glass/Still";
import { Word } from "@/components/glass/Word";
import { cx, vars } from "@/lib/cx";
import { WORDS, type WordKey } from "@/scene/words";

const CLICKS_NEEDED = 3;
/** Clicks have to come quickly, otherwise the count starts over. */
const CLICK_WINDOW_MS = 2500;

const HEART =
  "M12 20.5s-7.5-4.6-9.6-9.3C.9 7.9 2.9 4.5 6.3 4.5c2.1 0 3.8 1.2 5.7 3.4 1.9-2.2 3.6-3.4 5.7-3.4 3.4 0 5.4 3.4 3.9 6.7-2.1 4.7-9.6 9.3-9.6 9.3z";
const MESSAGE: WordKey[] = ["kocham", "cie"];

type Copy = { heartLabel: string; question: string; yes: string; no: string; message: string; note: string; close: string };

/** The question over a rose drop. "Yes" turns the drop into a heart. */
function Love({ copy, onClose }: { copy: Copy; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const yes = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [told, setTold] = useState(false);

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    yes.current?.focus({ preventScroll: true });
    return () => d.close();
  }, []);
  useEffect(() => {
    if (told) close.current?.focus({ preventScroll: true });
  }, [told]);

  return (
    <dialog
      ref={dialog}
      className={cx("love", told && "is-told")}
      aria-labelledby={told ? "love-message" : "love-question"}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <HeartStage whole={told} />
      <Still form="heart" />
      <div className="love__ask" inert={told}>
        <p className="love__small">(Pytanie)</p>
        <h2 id="love-question" className="love__question">
          {copy.question}
        </h2>
        <div className="love__answers">
          <button ref={yes} type="button" className="sk-btn sk-btn--primary sk-btn--lg" onClick={() => setTold(true)}>
            {copy.yes}
          </button>
          <button type="button" className="sk-btn sk-btn--ghost sk-btn--lg" onClick={onClose}>
            {copy.no}
          </button>
        </div>
      </div>
      <div className="love__told" inert={!told} aria-live="polite">
        <h2 id="love-message" className="love__words" aria-label={copy.message}>
          {MESSAGE.map((w) => (
            <span key={w} className="love__word" aria-hidden="true" style={vars({ "--w": WORDS[w].box[2], "--drop": WORDS[w].box[1] + WORDS[w].box[3] })}>
              <Word word={w} />
            </span>
          ))}
        </h2>
        <p className="love__small">({copy.note})</p>
        <button ref={close} type="button" className="love__close sk-link" onClick={onClose}>
          {copy.close}
        </button>
      </div>
    </dialog>
  );
}

/** A quiet heart in the footer that fills up as it is clicked. The third quick click opens a question. */
export function EasterEgg({ copy }: { copy: Copy }) {
  const [open, setOpen] = useState(false);
  const [clicks, setClicks] = useState(0);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function onHeart() {
    window.clearTimeout(timer.current);
    setClicks(clicks + 1);
    if (clicks + 1 >= CLICKS_NEEDED) return setOpen(true);
    timer.current = window.setTimeout(() => setClicks(0), CLICK_WINDOW_MS);
  }

  const close = useCallback(() => {
    setClicks(0);
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button type="button" className="egg-trigger" onClick={onHeart} aria-label={copy.heartLabel} style={vars({ "--full": clicks / CLICKS_NEEDED })}>
        <svg key={clicks} className={clicks ? "egg-trigger__beat" : undefined} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path className="egg-trigger__fill" d={HEART} />
          <path className="egg-trigger__line" d={HEART} />
        </svg>
      </button>
      {open && createPortal(<Love copy={copy} onClose={close} />, document.body)}
    </>
  );
}
