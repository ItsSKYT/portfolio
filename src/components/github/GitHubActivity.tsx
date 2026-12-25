"use client";

import { useEffect, useState } from "react";
import { cx, vars } from "@/lib/cx";
import { DAYS, GITHUB_REFRESH_S, readGitHub, type GitHubData } from "@/lib/github";
import type { Locale } from "@/content/ui";
import { useLocale, useUi } from "@/lib/locale";

const CACHE_KEY = "skyt-github-2";

function ago(iso: string, now: number, locale: Locale, today: string) {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const day = (ms: number) => Math.floor(ms / 86_400_000), days = day(Date.parse(iso)) - day(now);
  if (days >= 0) return today;
  if (days > -30) return rtf.format(days, "day");
  if (days > -365) return rtf.format(Math.round(days / 30), "month");
  return rtf.format(Math.round(days / 365), "year");
}

const fresh = (d: GitHubData | null) => Boolean(d && Date.now() - d.at < GITHUB_REFRESH_S * 1000);

/** The page's own data when it is recent, then this visit's copy, then GitHub itself. */
async function newer(user: string, initial: GitHubData | null) {
  if (fresh(initial)) return initial;
  try {
    const kept: GitHubData | null = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null");
    if (fresh(kept)) return kept;
  } catch {
    // No copy: ask GitHub.
  }
  const data = await readGitHub(user);
  if (!data) return initial;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked: the next page asks again.
  }
  return data;
}

/** Public GitHub: totals, the last four weeks, languages and the most recently pushed own repos. */
export function GitHubActivity({ user, initial }: { user: string; initial: GitHubData | null }) {
  const locale = useLocale();
  const t = useUi().github;
  const [state, setState] = useState({ data: initial, now: initial?.at ?? 0, asked: false });

  useEffect(() => {
    let cancelled = false;
    newer(user, initial).then((data) => !cancelled && setState({ data, now: Date.now(), asked: true }));
    return () => {
      cancelled = true;
    };
  }, [user, initial]);

  const { data, now, asked } = state;
  const profileUrl = `https://github.com/${user}`;
  const stats = data ? [[t.repos, data.repos], [t.stars, data.stars], [t.followers, data.followers], [t.since, data.since]].filter(([, n]) => n) : [];
  const most = data ? Math.max(1, ...data.days) : 1, events = data ? data.days.reduce((a, b) => a + b, 0) : 0;

  return (
    <div className={cx("gh", !data && !asked && "is-loading")} aria-busy={!data && !asked}>
      <div className="gh__head" data-move="left">
        <div>
          <p className="gh__eyebrow">GitHub</p>
          <a className="gh__user sk-link" href={profileUrl} target="_blank" rel="noopener noreferrer">
            @{user}
          </a>
        </div>
        {stats.length > 0 && (
          <dl className="gh__stats">
            {stats.map(([label, n]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {data && (
        <div className="gh__pulse" data-move="right">
          {data.last && (
            <p className="gh__last">
              <span>{t.last}</span>
              <a className="sk-link" href={data.last.url} target="_blank" rel="noopener noreferrer">
                {data.last.repo}
              </a>
              <span>{ago(data.last.date, now, locale, t.today)}</span>
            </p>
          )}
          {events > 0 && (
            <div className="gh__weeks">
              <div className="gh__days" role="img" aria-label={`${t.weeks}: ${events}`}>
                {data.days.map((n, i) => (
                  <span key={i} className={n ? undefined : "is-empty"} style={vars({ "--h": n ? 0.18 + 0.82 * Math.sqrt(n / most) : 0, "--i": i / DAYS })} />
                ))}
              </div>
              <p>
                <span>{t.weeks}</span>
                <span>{t.today}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {data && data.languages.length > 0 && (
        <div className="gh__langs" data-move="left">
          <div className="gh__bar" role="img" aria-label={data.languages.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(", ")}>
            {data.languages.map((l, i) => (
              <span key={l.name} className={`gh__seg gh__seg--${i % 4}`} style={vars({ "--w": l.share, "--i": i })} />
            ))}
          </div>
          <ul className="gh__legend">
            {data.languages.map((l, i) => (
              <li key={l.name}>
                <span className={`gh__swatch gh__seg--${i % 4}`} aria-hidden="true" />
                {l.name} <span>{Math.round(l.share * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data ? (
        <ul className="gh__repos">
          {data.recent.map((r) => (
            <li key={r.name} data-move="card">
              <a className="gh__repo" href={r.url} target="_blank" rel="noopener noreferrer">
                <span className="gh__repo-top">
                  <span className="gh__repo-name">{r.name}</span>
                  <span className="gh__repo-arrow" aria-hidden="true">
                    ↗
                  </span>
                </span>
                {r.description && <span className="gh__repo-desc">{r.description}</span>}
                <span className="gh__repo-meta">
                  {r.language && <span>{r.language}</span>}
                  {r.stars > 0 && <span>★ {r.stars}</span>}
                  <span>{ago(r.pushed, now, locale, t.today)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : asked ? (
        <p className="gh__fail">
          {t.down}{" "}
          <a className="sk-link sk-link--sky" href={profileUrl} target="_blank" rel="noopener noreferrer">
            {t.profile}
          </a>
          .
        </p>
      ) : (
        <ul className="gh__repos" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <li key={i} className="gh__repo gh__repo--skeleton dc-shimmer" />
          ))}
        </ul>
      )}
    </div>
  );
}
