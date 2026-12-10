import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { projectPages } from "@/content/projects";
import { changelogPath, homePath, projectPath, type Locale } from "@/content/ui";

export const dynamic = "force-static";

/** Every page in both languages, each pointing at its translation. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, site.url).href;
  const pages: ((l: Locale) => string)[] = [homePath, changelogPath, ...projectPages.map((p) => (l: Locale) => projectPath(l, p.slug))];
  return pages.flatMap((path) =>
    (["pl", "en"] as const).map((l) => ({ url: url(path(l)), alternates: { languages: { pl: url(path("pl")), en: url(path("en")) } } })),
  );
}
