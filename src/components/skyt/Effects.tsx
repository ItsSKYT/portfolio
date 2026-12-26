"use client";

import { useEffect, useRef, useState } from "react";
import { useUi } from "@/lib/locale";
import { copyText, TOAST_EVENT, useWarsawTime } from "@/lib/ui";

/** "Polska 14:32" for the footer; blank until mounted so the server HTML never shows a wrong time. */
export function LocalTime() {
  const time = useWarsawTime();
  const t = useUi();
  return (
    <span className="time">
      {t.country} {time?.text ?? "--:--"}
    </span>
  );
}

/** Shows the address with a copy button; "Skopiowano" confirms for two seconds. */
export function CopyEmail({ email }: { email: string }) {
  const t = useUi();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    if (!(await copyText(email))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="sk-copy">
      <a href={`mailto:${email}`}>{email}</a>
      <button type="button" className={`sk-copy__btn${copied ? " is-copied" : ""}`} onClick={copy}>
        <span className="sk-copy__label">{t.copy.button}</span>
        <span className="sk-copy__done">{t.copy.done}</span>
      </button>
      <span className="sk-sr" aria-live="polite">
        {copied ? t.copy.live : ""}
      </span>
    </div>
  );
}

/** Bottom message for copy confirmations. */
export function Toaster() {
  const [item, setItem] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    let timer = 0;
    const onToast = (e: Event) => {
      setItem({ id: Date.now(), text: (e as CustomEvent<string>).detail });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setItem(null), 2400);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(TOAST_EVENT, onToast);
    };
  }, []);
  return (
    <div className="toaster" role="status" aria-live="polite">
      {item && (
        <span key={item.id} className="toast">
          {item.text}
        </span>
      )}
    </div>
  );
}
