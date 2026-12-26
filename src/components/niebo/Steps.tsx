"use client";

import { useEffect, useRef, useState } from "react";
import { cx, vars } from "@/lib/cx";
import { SkyPic } from "./Pic";
import { ProjectPic } from "./ProjectPic";
import { Rise } from "./Rise";

export type Step = { slug: string; date: string; title: string; role: string; text: string; href: string };

/** The timeline. On a wide window a sky stands beside it and shows what each date brought; it gets later with every step. */
export function Steps({ steps, more }: { steps: Step[]; more: string }) {
  const list = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    const rows = [...list.current!.children] as HTMLElement[];
    const io = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && setOn(rows.indexOf(e.target as HTMLElement))), { rootMargin: "-46% 0px -53% 0px" });
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);
  return (
    <div className="steps" style={vars({ "--on": on, "--n": steps.length })}>
      <ol ref={list} className="steps__list">
        {steps.map((s, i) => (
          <li key={s.slug} className={cx("step", i === on && "is-on", i < on && "is-past")}>
            <span className="step__n" aria-hidden="true">
              {i + 1}
            </span>
            <div className="step__sky" aria-hidden="true">
              <SkyPic name="puffc" />
              <ProjectPic slug={s.slug} />
            </div>
            <div className="step__text">
              <p className="step__date" data-in="left">
                {s.date}
              </p>
              <Rise as="h3" className="display-m" text={s.title} />
              <p className="step__role" data-in="up" data-late="1">
                {s.role}
              </p>
              <p className="body-l" data-in="up" data-late="2">
                {s.text}
              </p>
              <a className="sk-link" href={s.href}>
                {more}
                <span className="sk-sr">: {s.title}</span>
              </a>
            </div>
          </li>
        ))}
      </ol>
      <div className="steps__stage" aria-hidden="true">
        <div className="steps__sky sky">
          <span className="steps__dusk" />
          <span className="steps__night" />
          <SkyPic name="puffb" className="steps__c1" />
          <SkyPic name="puffc" className="steps__c2" />
          {steps.map((s, i) => (
            <div key={s.slug} className={cx("steps__thing", i === on ? "is-on" : i < on ? "is-past" : "is-next")}>
              <ProjectPic slug={s.slug} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
