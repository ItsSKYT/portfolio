"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pic } from "@/components/niebo/Pic";
import { Arrive } from "@/components/niebo/Words";
import { cx, vars } from "@/lib/cx";

/** The ask bar sends this when somebody says who they are. */
export const GABI_EVENT = "skyt:gabi";

const CLICKS_NEEDED = 3;
/** Clicks have to come quickly, otherwise the count starts over. */
const CLICK_WINDOW_MS = 2500;

const HEART =
  "M12 20.5s-7.5-4.6-9.6-9.3C.9 7.9 2.9 4.5 6.3 4.5c2.1 0 3.8 1.2 5.7 3.4 1.9-2.2 3.6-3.4 5.7-3.4 3.4 0 5.4 3.4 3.9 6.7-2.1 4.7-9.6 9.3-9.6 9.3z";
const PUFFS = ["puffa", "puffc", "puffb", "puffc", "puffa"] as const;

type Copy = { heartLabel: string; question: string; yes: string; no: string; message: string; note: string; close: string };

/** A pink evening. "Yes" calls the clouds together, and they become a heart. */
function Love({ copy, onClose }: { copy: Copy; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const yes = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [told, setTold] = useState(false);

  useEffect(() => {
    const d = dialog.current!, root = document.documentElement, was = root.style.overflow;
    if (!d.open) d.showModal();
    root.style.overflow = "hidden";
    yes.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = was;
      d.close();
    };
  }, []);
  useEffect(() => {
    if (told) close.current?.focus({ preventScroll: true });
  }, [told]);

  return (
    <dialog
      ref={dialog}
      className={cx("love", told && "is-told")}
      lang="pl"
      aria-labelledby={told ? "love-message" : "love-question"}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="love__sky" aria-hidden="true">
        {PUFFS.map((p, i) => (
          <span key={i} className={`love__puff love__puff--${i}`}>
            <Pic name={`${p}-dusk`} eager />
          </span>
        ))}
      </div>
      <div className="love__heart" aria-hidden={!told}>
        <span className="love__beat">
          <Pic name="heart-rose" eager />
        </span>
        <h2 id="love-message" className="love__words" aria-label={copy.message}>
          {told && <Arrive text={copy.message} delay={26} />}
        </h2>
      </div>
      <div className="love__ask" inert={told}>
        <h2 id="love-question" className="display-l">
          {copy.question}
        </h2>
        <div className="love__answers">
          <button ref={yes} type="button" className="sk-btn sk-btn--primary sk-btn--lg" onClick={() => setTold(true)}>
            {copy.yes}
          </button>
          <button type="button" className="sk-btn sk-btn--quiet sk-btn--lg" onClick={onClose}>
            {copy.no}
          </button>
        </div>
      </div>
      <div className="love__told" inert={!told}>
        <p>{copy.note}</p>
        <button ref={close} type="button" className="sk-btn sk-btn--quiet sk-btn--sm" onClick={onClose}>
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
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(GABI_EVENT, show);
    return () => {
      window.removeEventListener(GABI_EVENT, show);
      window.clearTimeout(timer.current);
    };
  }, []);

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

  return (
    <>
      <button type="button" className="egg" onClick={onHeart} aria-label={copy.heartLabel} style={vars({ "--full": clicks / CLICKS_NEEDED })}>
        <svg key={clicks} className={clicks ? "egg__beat" : undefined} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path className="egg__fill" d={HEART} />
          <path className="egg__line" d={HEART} />
        </svg>
      </button>
      {open && createPortal(<Love copy={copy} onClose={close} />, document.body)}
    </>
  );
}
