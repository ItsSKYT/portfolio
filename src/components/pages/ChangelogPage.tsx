import type { Metadata } from "next";
import { Button, CommandPalette, CursorFollower, LangLink, LocalTime, NavBar, PaletteButton, SplitText, TextLink, ThemeToggle, Toaster } from "@/components/skyt";
import { content } from "@/content";
import { changelog } from "@/content/changelog";
import { projectPages } from "@/content/projects";
import { changelogPath, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { getReleases } from "@/lib/releases";

export function changelogMetadata(locale: Locale): Metadata {
  const { title, lead } = ui[locale].changelog;
  const path = changelogPath(locale);
  const images = [{ url: "/opengraph-image?v=2", width: 1200, height: 630, alt: title }];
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
  const { site, sections, home } = content[locale];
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
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <CursorFollower />
      <CommandPalette
        sections={sections}
        base={base}
        email={site.email}
        links={[
          { label: "GitHub", href: site.links.github },
          { label: "Discord", href: site.links.discord },
        ]}
        pages={projectPages.map((x) => ({ label: x.title, href: projectPath(locale, x.slug) }))}
        langHref={changelogPath(other)}
      />
      <Toaster />

      <header className="site-nav">
        <NavBar items={sections.filter((s) => s.key !== "now")} brand={site.name} brandHref={base} base={base} label={t.navLabel}>
          <LangLink locale={locale} href={changelogPath(other)} />
          <ThemeToggle />
          <PaletteButton />
          <Button size="sm" href={`${base}#${id("contact")}`}>
            {home.write}
          </Button>
        </NavBar>
      </header>

      <main id="main" className="cl-main">
        <section className="wrap pj-hero" aria-labelledby="cl-title">
          <TextLink className="pj-back" href={`${base}#${id("projects")}`}>
            ← {t.project.back}
          </TextLink>
          <h1 id="cl-title" className="pj-title cl-title">
            <SplitText text={c.title} stagger={40} delay={80} />
          </h1>
          <p className="pj-lead body-l">{c.lead}</p>
        </section>

        <div className="wrap">
          {releases.length === 0 && <p className="pj-lead">{c.empty}</p>}
          <ol className="cl-list">
            {releases.map((r) => (
              <li key={r.slug + r.version}>
                <time dateTime={r.date}>
                  {new Date(r.date).toLocaleDateString(locale === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Warsaw" })}
                </time>
                <div>
                  <h2>
                    <a href={projectPath(locale, r.slug)}>{r.title}</a> <span>{r.version}</span>
                  </h2>
                  {r.points.length > 0 && (
                    <ul className="pj-notes">
                      {r.points.map((x) => (
                        <li key={x}>{x}</li>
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

      <footer className="site-foot">
        <span>
          © {site.footer.year} {site.name}
        </span>
        <LocalTime />
        <TextLink href="#top">{t.toTop}</TextLink>
      </footer>
    </>
  );
}
