/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import type { ReactNode } from "react";
import { getProject } from "@/content/projects";
import type { Locale } from "@/content/ui";
import { cx, vars } from "@/lib/cx";
import { TechIcon, TechTags } from "./Tech";

type Offer = { title: string; text: string; tags: string[] };

function Shot({ slug, locale }: { slug: string; locale: Locale }) {
  const { src, width, height } = getProject(slug)!.image![locale];
  return <img src={src} width={width} height={height} alt="" loading="lazy" decoding="async" draggable={false} />;
}

const JSON_LINES: [string, string][] = [["name", '"SKYT"'], ["projects", "4"], ["learning", "true"]];
const ROUTE = ["Cloudflare", "Caddy", "Node.js", "PostgreSQL"];
const SYSTEMS = ["Windows", "macOS", "Linux"];
const BARS = [34, 52, 41, 66, 58, 82, 74, 96];

const SCENES: ((locale: Locale) => ReactNode)[] = [
  (locale) => (
    <span className="win win--web">
      <span className="win__bar">
        <i /> <i /> <i /> <b>anime.surf</b>
      </span>
      <Shot slug="anime-surf" locale={locale} />
    </span>
  ),
  () => (
    <>
      <span className="board-ui">
        <svg viewBox="0 0 320 120" preserveAspectRatio="none" focusable="false">
          <path className="board-ui__fill" d="M0 96C30 92 44 70 72 74s40 22 66 6 34-46 62-42 36 24 60 8 34-34 60-38V120H0Z" />
          <path className="board-ui__line" pathLength={100} d="M0 96C30 92 44 70 72 74s40 22 66 6 34-46 62-42 36 24 60 8 34-34 60-38" />
        </svg>
        <span className="board-ui__bars">
          {BARS.map((h, i) => (
            <i key={i} style={vars({ "--h": h / 100, "--i": i })} />
          ))}
        </span>
      </span>
      <span className="board-ui__switch">
        <i />
      </span>
      <svg className="board-ui__hand" viewBox="0 0 24 24" width={34} height={34} focusable="false">
        <path d="M5 3l14.5 7.2-6.3 1.9-2.6 6.2z" />
      </svg>
    </>
  ),
  (locale) => (
    <>
      <span className="win win--back">
        <Shot slug="xdrives" locale={locale} />
      </span>
      <span className="win win--front">
        <Shot slug="oxytone" locale={locale} />
      </span>
      <span className="systems">
        {SYSTEMS.map((x) => (
          <b key={x}>{x}</b>
        ))}
      </span>
    </>
  ),
  () => (
    <>
      <span className="call">
        <b>GET</b> /api/skyt
      </span>
      <span className="reply">
        <span>{"{"}</span>
        {JSON_LINES.map(([k, v], i) => (
          <span key={k} className="reply__line" style={vars({ "--i": i })}>
            <i>{`"${k}"`}</i>: <b>{v}</b>
            {i < JSON_LINES.length - 1 && ","}
          </span>
        ))}
        <span>{"}"}</span>
      </span>
    </>
  ),
  () => (
    <span className="route">
      {ROUTE.map((x, i) => (
        <span key={x} className="route__stop" style={vars({ "--i": i })}>
          <TechIcon name={x} />
          <b>{x}</b>
          <i />
        </span>
      ))}
    </span>
  ),
];

/** What I do, each with a small working picture of it. */
export function Offers({ items, locale }: { items: Offer[]; locale: Locale }) {
  return (
    <ul className="offers">
      {items.map((s, i) => (
        <li key={s.title} className={cx("soft offer-card", i < 2 && "offer-card--wide")} data-in={i < 2 ? (["left", "right"] as const)[i] : "up"} data-late={i < 2 ? 0 : i - 2} data-tilt="4">
          <div className={`offer-card__scene scene--${i}`} aria-hidden="true">
            {SCENES[i](locale)}
          </div>
          <div className="offer-card__text">
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <TechTags names={s.tags} />
          </div>
        </li>
      ))}
    </ul>
  );
}
