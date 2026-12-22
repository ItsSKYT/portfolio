import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { Kind } from "./moves";
import { WORDS, type WordKey } from "@/scene/words";

/** A title big enough to stand behind the glass. The scene draws it at the same spot; without the scene the outline itself shows. */
export function Word({ word, className, move }: { word: WordKey; className?: string; move?: Kind }) {
  const { text, box, d } = WORDS[word];
  return (
    <span className={cx("word", className)} data-move={move} style={{ aspectRatio: `${box[2]} / ${box[3]}`, "--ratio": box[2] / box[3] } as CSSProperties}>
      <span className="sk-sr">{text}</span>
      <svg data-word={word} viewBox={box.join(" ")} aria-hidden="true" focusable="false">
        <path d={d} fill="currentColor" />
      </svg>
    </span>
  );
}
