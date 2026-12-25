"use client";

import { useEffect, useState } from "react";
import { cx, vars } from "@/lib/cx";
import { useReducedMotion } from "@/lib/motion";

/** A heading whose words (or letters) rise out of a mask with the scroll, see glass/moves.ts. `intro` plays once when the page opens. */
export function SplitText({ text, by = "char", intro = false }: { text: string; by?: "char" | "word"; intro?: boolean }) {
  const words = text.split(/\s+/).filter(Boolean);
  const before = words.map((_, i) => words.slice(0, i).join("").length);
  return (
    <span className={cx("sk-split", intro && "sk-split--intro")} data-move="words">
      <span className="sk-sr">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span key={wi}>
            {wi > 0 && " "}
            <span className="sk-split__word">
              {(by === "word" ? [word] : Array.from(word)).map((part, pi) => (
                <span key={pi} className="sk-split__mask">
                  <span className="sk-split__unit" style={intro ? vars({ "--i": by === "word" ? wi : before[wi] + pi }) : undefined}>
                    {part}
                  </span>
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** A text that lights up word by word as the page moves. */
export function Ink({ text, className }: { text: string; className?: string }) {
  return (
    <p className={cx("ink", className)} data-move="ink">
      {(text.match(/\S+\s*/g) ?? []).map((word, i) => (
        <span key={i}>{word}</span>
      ))}
    </p>
  );
}

/** One word at a time, sliding up through a mask. Stops on the first word under reduced motion. */
export function WordCycle({ words, interval = 2400, srText, className }: { words: string[]; interval?: number; srText?: string; className?: string }) {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);
  const count = words.length;

  useEffect(() => {
    if (reduced || count < 2) return;
    const t = window.setInterval(() => setTick((i) => i + 1), interval);
    return () => window.clearInterval(t);
  }, [reduced, count, interval]);

  const idx = reduced ? 0 : tick % count;
  const prev = (idx - 1 + count) % count;

  return (
    <span className={cx("sk-cycle", className)}>
      <span className="sk-sr">{srText ?? words.join(", ")}</span>
      <span className="sk-cycle__track" aria-hidden="true">
        {words.map((word, i) => (
          <span key={i} className={cx("sk-cycle__word", i === idx && "is-on", count > 2 && i === prev && tick > 0 && "is-out")}>
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
