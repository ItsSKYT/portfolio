/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import type { CSSProperties } from "react";
import { PICS, type PicName } from "@/content/pics";
import { cx } from "@/lib/cx";

type Themed = "bank" | "puffa" | "puffb" | "puffc" | "dock" | "drive";
type Rest = { className?: string; style?: CSSProperties; drift?: number; eager?: boolean; alt?: string };

/** One picture of public/niebo. `drift` lets it move slower or faster than the page. */
export function Pic({ name, className, style, drift, eager, alt = "" }: Rest & { name: PicName }) {
  const [width, height] = PICS[name];
  return (
    <img src={`/niebo/${name}.webp`} width={width} height={height} alt={alt} className={cx("pic", className)} style={style} data-drift={drift} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
  );
}

/** The same thing by day and by night. The hidden one is never downloaded, because a lazy picture that is not shown stays on the server. */
export function SkyPic({ name, className, ...rest }: Omit<Rest, "eager"> & { name: Themed }) {
  return (
    <>
      <Pic {...rest} name={`${name}-day`} className={cx("by-day", className)} />
      <Pic {...rest} name={`${name}-night`} className={cx("by-night", className)} alt="" />
    </>
  );
}
