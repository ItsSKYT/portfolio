// Latest release and download totals of a public GitHub repo, refreshed at most once an hour on the server.

export type ReleaseAsset = { name: string; size: number; url: string };
export type ReleaseInfo = { version: string; date: string; downloads: number; url: string; assets: ReleaseAsset[] };

type ApiRelease = {
  tag_name: string;
  html_url: string;
  published_at: string;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string; size: number; browser_download_url: string; download_count: number }[];
};

/** All published releases, newest first; null when GitHub does not answer. */
async function fetchReleases(repo: string): Promise<ApiRelease[] | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? ((await res.json()) as ApiRelease[]).filter((r) => !r.draft) : null;
  } catch {
    // GitHub down or rate-limited: pages fall back to a plain link to the releases.
    return null;
  }
}

export async function getReleases(repo: string) {
  return ((await fetchReleases(repo)) ?? []).map((r) => ({ version: r.tag_name.replace(/^v/, ""), date: r.published_at, url: r.html_url, body: r.body ?? "" }));
}

export async function getRelease(repo: string): Promise<ReleaseInfo | null> {
  const all = await fetchReleases(repo);
  const latest = all?.find((r) => !r.prerelease) ?? all?.[0];
  if (!all || !latest) return null;
  const isPackage = (name: string) => !/sha256|checksums/i.test(name);
  return {
    version: latest.tag_name.replace(/^v/, ""),
    date: latest.published_at,
    downloads: all.flatMap((r) => r.assets).filter((a) => isPackage(a.name)).reduce((sum, a) => sum + a.download_count, 0),
    url: latest.html_url,
    assets: latest.assets.filter((a) => isPackage(a.name)).map((a) => ({ name: a.name, size: a.size, url: a.browser_download_url })),
  };
}
