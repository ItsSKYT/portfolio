"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";
import { onPosition, position } from "./track";

export type RailItem = { id: string; label: string; mark: number };

/** Section navigation on wide screens: one drop per section, the current one stretches. */
export function Rail({ items, label }: { items: RailItem[]; label: string }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const read = () => {
      const at = position() + 0.5;
      let i = 0;
      while (i < items.length - 1 && items[i + 1].mark <= at) i++;
      setNow(i);
    };
    read();
    return onPosition(read);
  }, [items]);
  return (
    <nav className="rail" aria-label={label}>
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={cx(i === now && "is-on")} aria-current={i === now ? "true" : undefined}>
              <span>{it.label}</span>
              <i aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
