import type { Play } from "@/content/play";
import { DriveDemo } from "./DriveDemo";
import { EqDemo } from "./EqDemo";
import { PartyDemo } from "./PartyDemo";
import { SleepDemo } from "./SleepDemo";

export type DemoSlug = "anime-surf" | "xdrives" | "oxytone" | "riffle";
export const isDemo = (slug: string): slug is DemoSlug => ["anime-surf", "xdrives", "oxytone", "riffle"].includes(slug);

/** A working model of the one thing worth trying in a project. */
export function Demo({ slug, t }: { slug: DemoSlug; t: Play }) {
  if (slug === "xdrives") return <DriveDemo t={t.xdrives} />;
  if (slug === "oxytone") return <EqDemo t={t.oxytone} />;
  if (slug === "riffle") return <SleepDemo t={t.riffle} />;
  return <PartyDemo t={t["anime-surf"]} />;
}
