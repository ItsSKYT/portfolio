import type { Metadata } from "next";
import { ScrollMoves } from "@/components/glass/ScrollMoves";
import { Stage } from "@/components/glass/Stage";
import { Still } from "@/components/glass/Still";
import { SplitText, TextLink } from "@/components/skyt";
import { Footer } from "@/components/pages/Footer";
import { Header } from "@/components/pages/Header";
import { content } from "@/content";
import { changelog } from "@/content/changelog";
import { projectPages } from "@/content/projects";
import { changelogPath, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { getReleases } from "@/lib/releases";

export function changelogMetadata(locale: Locale): Metadata {
  const { title, lead } = ui[locale].changelog;
  const path = changelogPath(locale);
  const images = [{ url: "/opengraph-image?v=3", width: 1200, height: 630, alt: title }];
  return {
    title,
    description: lead,
    alternates: { canonical: path, languages: { pl: changelogPath("pl"), en: changelogPath("en") } },
    openGraph: { type: "website", siteName: "SKYT", url: path, title, description: lead, images },
    twitter: { card: "summary_large_image", title, description: lead, images },
  };
}

/** "- **Bold.** Text" lines of a release description, as plain text. */
const bullets = (body: string) =>
  [...body.matchAll(/^[-*] (.+)$/gm)].map((m) => m[1].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`]/g, ""));

export async function ChangelogPage({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const c = t.changelog;
  const { sections } = content[locale];
  const other: Locale = locale === "pl" ? "en" : "pl";
  const base = homePath(locale);
  const id = (key: string) => sections.find((s) => s.key === key)?.id ?? "";

  const releases = (
    await Promise.all(
      projectPages.map(async (p) => {
        const list = p.repo ? await getReleases(p.repo) : [];
        return list.map((r) => ({ ...r, slug: p.slug, title: p.title, points: changelog[p.slug]?.[r.version]?.[locale] ?? bullets(r.body) }));
      }),
    )
  )
    .flat()
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <Header locale={locale} otherHref={changelogPath(other)} />
      <ScrollMoves />
      <main id="main" className="page cl">
        <div className="cl__scene">
          <Stage form="drift" />
          <Still form="drift" />
        </div>
        <section className="wrap cl__head" aria-labelledby="cl-title">
          <TextLink className="pj__back" href={`${base}#${id("projects")}`}>
            ← {t.project.back}
          </TextLink>
          <h1 id="cl-title" className="display-xl">
            <SplitText text={c.title} intro />
          </h1>
          <p className="body-l">{c.lead}</p>
        </section>

        <div className="wrap">
          {releases.length === 0 && <p className="body-l">{c.empty}</p>}
          <ol className="cl__list">
            {releases.map((r) => (
              <li key={r.slug + r.version} className={`cl__note cl__note--${r.slug}`}>
                <time dateTime={r.date} data-move="left">
                  {new Date(r.date).toLocaleDateString(locale === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Warsaw" })}
                </time>
                <div>
                  <h2 data-move="rise">
                    <a href={projectPath(locale, r.slug)}>{r.title}</a> <span>{r.version}</span>
                  </h2>
                  {r.points.length > 0 && (
                    <ul className="pj__notes">
                      {r.points.map((x) => (
                        <li key={x} data-move="right">{x}</li>
                      ))}
                    </ul>
                  )}
                  <TextLink href={r.url} target="_blank" rel="noopener noreferrer">
                    {c.onGithub} ↗
                  </TextLink>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </main>

      <Footer locale={locale} />
    </>
  );
}
