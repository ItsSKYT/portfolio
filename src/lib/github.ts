// Public GitHub numbers of one account: read on the server once in a while, and by the browser when the page is older than that.

type ApiRepo = { name: string; description: string | null; html_url: string; language: string | null; stargazers_count: number; pushed_at: string; fork: boolean; archived: boolean; private?: boolean };
type ApiEvent = { type: string; created_at: string; repo: { name: string } };
type ApiUser = { public_repos: number; followers: number; created_at: string };

export type GitHubRepo = { name: string; description: string | null; url: string; language: string | null; stars: number; pushed: string };
export type GitHubData = {
  /** When this was read, in ms. */
  at: number;
  repos: number;
  followers: number;
  stars: number;
  since: number;
  languages: { name: string; share: number }[];
  recent: GitHubRepo[];
  /** Public events per day, oldest first, ending on the day of `at`. */
  days: number[];
  last: { repo: string; url: string; date: string } | null;
};

export const DAYS = 28;
export const GITHUB_REFRESH_S = 1800;
const DAY_MS = 86_400_000;
const NOT_WORK = ["WatchEvent", "ForkEvent", "MemberEvent"];

/** Own work only: no forks, no archived repos, no profile README repo. */
export function summarize(user: string, profile: ApiUser, repos: ApiRepo[], events: ApiEvent[], at: number): GitHubData {
  const own = repos.filter((r) => !r.fork && !r.archived && !r.private && r.name.toLowerCase() !== user.toLowerCase()).sort((a, b) => b.pushed_at.localeCompare(a.pushed_at));
  const counts = new Map<string, number>();
  for (const r of own) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const work = events.filter((e) => !NOT_WORK.includes(e.type)).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const days = Array.from({ length: DAYS }, () => 0), today = Math.floor(at / DAY_MS);
  for (const e of work) {
    const back = today - Math.floor(Date.parse(e.created_at) / DAY_MS);
    if (back >= 0 && back < DAYS) days[DAYS - 1 - back]++;
  }
  const push = own[0] && { repo: `${user}/${own[0].name}`, date: own[0].pushed_at }, event = work[0] && { repo: work[0].repo.name, date: work[0].created_at };
  const last = push && (!event || push.date > event.date) ? push : (event ?? null);
  return {
    at,
    repos: profile.public_repos,
    followers: profile.followers,
    stars: own.reduce((s, r) => s + r.stargazers_count, 0),
    since: new Date(profile.created_at).getFullYear(),
    languages: [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, share: total ? n / total : 0 })),
    recent: own.slice(0, 3).map((r) => ({ name: r.name, description: r.description, url: r.html_url, language: r.language, stars: r.stargazers_count, pushed: r.pushed_at })),
    days,
    last: last && { repo: last.repo.split("/")[1], url: `https://github.com/${last.repo}`, date: last.date },
  };
}

/** Null when GitHub does not answer or has had enough questions from this address for the hour. */
export async function readGitHub(user: string, init: RequestInit = {}): Promise<GitHubData | null> {
  const get = async (path: string) => {
    const res = await fetch(`https://api.github.com/users/${user}${path}`, init);
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };
  try {
    const [profile, repos, events] = await Promise.all([get(""), get("/repos?sort=pushed&per_page=100"), get("/events/public?per_page=100").catch(() => [])]);
    return summarize(user, profile, repos, events, Date.now());
  } catch {
    return null;
  }
}
