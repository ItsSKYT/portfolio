/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { FLOORS, type StopKey } from "@/scene/stops";
import { ui, type Locale, type Ui } from "@/content/ui";

export function placeName(t: Ui["block"], stop: StopKey) {
  const n = FLOORS[stop];
  if (n !== undefined) return t.floor(n);
  return stop === "roof" ? t.roof : stop === "yard" ? t.yard : stop === "door" ? t.door : t.whole;
}

/** Enamel plate with the storey, like the ones by a stairwell door. */
export function Plate({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <p className="plate">
      <b>{children}</b>
      {label && <span>{label}</span>}
    </p>
  );
}

/** Pictures of the same view for browsers without the 3D scene. */
export function Still({ stop, locale }: { stop: StopKey; locale: Locale }) {
  const t = ui[locale].block;
  const alt = `${t.still} ${placeName(t, stop).toLowerCase()}`;
  return (
    <figure className="still">
      <img className="still__day" src={`/block/still-${stop}-day.webp`} alt={alt} width={1200} height={900} loading="lazy" />
      <img className="still__night" src={`/block/still-${stop}-night.webp`} alt={alt} width={1200} height={900} loading="lazy" />
    </figure>
  );
}

/** One storey: a window onto the block and the text that belongs to it. */
export function Stop({ stop, id, labelledBy, locale, className, children, as: Tag = "section" }: { stop: StopKey; id?: string; labelledBy?: string; locale: Locale; className?: string; children: ReactNode; as?: "section" | "article" | "div" }) {
  return (
    <Tag className={cx("stop", className)} id={id} data-stop={stop} aria-labelledby={labelledBy}>
      <Still stop={stop} locale={locale} />
      <div className="stop__body">{children}</div>
    </Tag>
  );
}
