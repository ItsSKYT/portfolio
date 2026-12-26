import type { PicName } from "@/content/pics";
import { cx } from "@/lib/cx";
import { Pic, SkyPic } from "./Pic";

const PIC: Record<string, PicName> = { "anime-surf": "board", oxytone: "balloon-oxytone", riffle: "balloon-riffle" };

/** The thing each project is in this sky: a surfboard, a drive plugged into a cloud, two balloons. */
export function ProjectPic({ slug, className, drift, eager }: { slug: string; className?: string; drift?: number; eager?: boolean }) {
  const classes = cx("thing", `thing--${slug}`, className);
  return slug === "xdrives" ? <SkyPic name="drive" className={classes} drift={drift} /> : <Pic name={PIC[slug]} className={classes} drift={drift} eager={eager} />;
}
