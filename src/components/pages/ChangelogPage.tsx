import type { Metadata } from "next";
import { SkyPic } from "@/components/niebo/Pic";
import { ProjectPic } from "@/components/niebo/ProjectPic";
import { Arrive } from "@/components/niebo/Words";
import { TextLink } from "@/components/skyt";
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
  const images = [{ url: "/opengraph-image?v=4", width: 1200, height: 630, alt: title }];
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
      <main id="main" className="cl">
        <section className="sky cl__sky" aria-labelledby="cl-title" data-scene="">
          <span className="stars" aria-hidden="true" />
          <div aria-hidden="true">
            <SkyPic name="puffb" className="cl__c1" drift={0.2} />
            <SkyPic name="bank" className="cl__c2" drift={0.08} />
          </div>
          <div className="cl__head">
            <TextLink tone="dotted" className="pj__back" href={`${base}#${id("projects")}`}>
              {t.project.back}
            </TextLink>
            <h1 id="cl-title" className="display-xl">
              <Arrive text={c.title} />
            </h1>
            <p className="lead">{c.lead}</p>
          </div>
        </section>

        <div className="wrap">
          {releases.length === 0 && <p className="body-l">{c.empty}</p>}
          <ol className="cl__list">
            {releases.map((r) => (
              <li key={r.slug + r.version} className="cl__note">
                <div className="cl__what" data-in="left">
                  <span className="cl__pic" aria-hidden="true">
                    <ProjectPic slug={r.slug} />
                  </span>
                  <time dateTime={r.date}>
                    {new Date(r.date).toLocaleDateString(locale === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Warsaw" })}
                  </time>
                </div>
                <div data-in="up">
                  <h2 className="heading">
                    <a href={projectPath(locale, r.slug)}>{r.title}</a> <span>{r.version}</span>
                  </h2>
                  {r.points.length > 0 && (
                    <ul className="dots">
                      {r.points.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  )}
                  <TextLink href={r.url} target="_blank" rel="noopener noreferrer">
                    {c.onGithub}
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
