/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import { TECH_ICONS } from "@/content/tech";
import { cx } from "@/lib/cx";

export function TechIcon({ name, className }: { name: string; className?: string }) {
  const file = TECH_ICONS[name];
  return file ? <img src={`/tech/${file}.svg`} width={96} height={96} alt="" className={cx("tech", className)} loading="lazy" decoding="async" draggable={false} /> : null;
}

/** A list of tools as small tags, each with its icon when it has one. */
export function TechTags({ names }: { names: string[] }) {
  return (
    <ul className="tags">
      {names.map((x) => (
        <li key={x} className={cx("sk-tag", TECH_ICONS[x] && "sk-tag--tech")}>
          <TechIcon name={x} />
          {x}
        </li>
      ))}
    </ul>
  );
}
