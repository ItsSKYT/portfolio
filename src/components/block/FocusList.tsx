"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { onPosition } from "./track";
import { focusOn } from "./track";

/** Rows tied to objects in the room: scrolling walks through them, pointing at one or focusing it picks it. */
export function FocusList({ kind, index, children, className }: { kind: "service" | "tool"; index: number; children: ReactNode[]; className?: string }) {
  const [active, setActive] = useState(0);
  const held = useRef(false);
  const count = children.length;

  useEffect(
    () =>
      onPosition(({ at, pan }) => {
        const here = Math.abs(at - index) < 0.45;
        if (!here) {
          held.current = false;
          return;
        }
        if (!held.current) setActive(Math.min(count - 1, Math.floor((at < index ? 0 : at > index ? 1 : pan) * count)));
      }),
    [count, index],
  );

  useEffect(() => {
    focusOn({ kind, index: active });
  }, [kind, active]);

  const pick = (i: number) => {
    held.current = true;
    setActive(i);
  };

  return (
    <ul className={cx("flist", className)}>
      {children.map((child, i) => (
        <li key={i} className={cx("flist__row", i === active && "is-on")} onPointerEnter={() => pick(i)} onPointerLeave={() => (held.current = false)}>
          {child}
        </li>
      ))}
    </ul>
  );
}
