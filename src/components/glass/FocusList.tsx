"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { focusOn } from "./track";

/** Rows tied to parts of the form: pointing at one, tabbing to it or tapping it opens it and lifts its part. */
export function FocusList({ rows }: { rows: { title: string; body: ReactNode }[] }) {
  const [open, setOpen] = useState(0);
  useEffect(() => {
    focusOn(open);
    return () => focusOn(-1);
  }, [open]);
  return (
    <ul className="flist">
      {rows.map((r, i) => (
        <li key={r.title} data-move="right" className={cx("flist__row", i === open && "is-on")} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}>
          <h3>
            <button type="button" aria-expanded={i === open} onClick={() => setOpen(i)} onFocus={() => setOpen(i)}>
              {r.title}
            </button>
          </h3>
          <div className="flist__more">
            <div>{r.body}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
