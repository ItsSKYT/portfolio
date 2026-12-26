"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ProjectPic } from "@/components/niebo/ProjectPic";
import type { Play } from "@/content/play";
import { cx } from "@/lib/cx";
import { Demo, type DemoSlug } from "./Demo";

/** All four models behind four tabs. */
export function Tryout({ t, items }: { t: Play; items: { slug: DemoSlug; title: string }[] }) {
  const [on, setOn] = useState(0);
  const id = useId(), tabs = useRef<HTMLDivElement>(null);
  const slug = items[on].slug;
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = (on + step + items.length) % items.length;
    setOn(to);
    (tabs.current!.children[to] as HTMLElement).focus();
  };
  return (
    <div className={cx("try", `try--${slug}`)}>
      <div ref={tabs} className="try__tabs" role="tablist" aria-label={t.pick} onKeyDown={keys}>
        {items.map((x, i) => (
          <button key={x.slug} type="button" role="tab" id={`${id}-${i}`} aria-selected={i === on} aria-controls={`${id}-panel`} tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)}>
            <span aria-hidden="true">
              <ProjectPic slug={x.slug} />
            </span>
            {x.title}
          </button>
        ))}
      </div>
      <div key={slug} className="try__panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${on}`}>
        <div className="try__text">
          <h3 className="heading">{t[slug].title}</h3>
          <p className="body-l">{t[slug].text}</p>
        </div>
        <Demo slug={slug} t={t} />
      </div>
    </div>
  );
}
