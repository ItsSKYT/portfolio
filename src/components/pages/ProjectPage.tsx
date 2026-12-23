/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import type { Metadata } from "next";
import { DownloadButton } from "@/components/project/DownloadButton";
import { CopyCommand } from "@/components/project/CopyCommand";
import { Button, CommandPalette, CursorFollower, LangLink, LocalTime, NavBar, PaletteButton, Reveal, SectionHeader, SplitText, Tag, TextLink, ThemeToggle, Toaster } from "@/components/skyt";
import { content } from "@/content";
import { projectPages, type Project } from "@/content/projects";
import { changelogPath, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { getRelease } from "@/lib/releases";

export function projectMetadata(locale: Locale, project: Project): Metadata {
  const copy = project.copy[locale];
  const title = `${project.title}: ${copy.role}`;
  const path = projectPath(locale, project.slug);
  const images = [{ url: project.og, width: 1280, height: 640, alt: title }];
  return {
    title,
    description: copy.lead,
    alternates: { canonical: path, languages: { pl: projectPath("pl", project.slug), en: projectPath("en", project.slug) } },
    openGraph: { type: "website", locale: locale === "pl" ? "pl_PL" : "en_GB", siteName: "SKYT", url: path, title, description: copy.lead, images },
    twitter: { card: "summary_large_image", title, description: copy.lead, images },
  };
}

const megabytes = (locale: Locale, bytes: number) => `${(bytes / 1_048_576).toLocaleString(locale, { maximumFractionDigits: 0 })} MB`;

export async function ProjectPage({ locale, project }: { locale: Locale; project: Project }) {
  const t = ui[locale];
  const p = t.project;
  const { site, sections, projects, home } = content[locale];
  const other: Locale = locale === "pl" ? "en" : "pl";
  const base = homePath(locale);
  const id = (key: string) => sections.find((s) => s.key === key)?.id ?? "";
  const copy = project.copy[locale];
  const item = [projects.lead, ...projects.others].find((x) => x.slug === project.slug);
  const image = project.image?.[locale];
  const next = projectPages[(projectPages.indexOf(project) + 1) % projectPages.length];

  const release = project.repo ? await getRelease(project.repo) : null;
  const repoUrl = project.repo && `https://github.com/${project.repo}`;
  const files = (project.downloads ?? []).flatMap((d) => {
    const asset = release?.assets.find((a) => d.match.test(a.name));
    return asset ? [{ os: d.os, main: d.main, label: d.label[locale], ...asset }] : [];
  });

  const facts = [
    ...(copy.facts ?? []),
    ...(release
      ? [
          { label: p.version, value: release.version },
          { label: p.released, value: new Date(release.date).toLocaleDateString(locale === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Warsaw" }) },
          { label: p.downloads, value: release.downloads.toLocaleString(locale) },
        ]
      : []),
    ...(project.systems ? [{ label: p.systems, value: project.systems }] : []),
    ...(project.license ? [{ label: p.license, value: project.license }] : []),
  ];

  let n = 0;
  const index = () => String(++n).padStart(2, "0");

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
        langHref={projectPath(other, project.slug)}
      />
      <Toaster />

      <header className="site-nav">
        <NavBar items={sections.filter((s) => s.key !== "now")} brand={site.name} brandHref={base} base={base} label={t.navLabel}>
          <LangLink locale={locale} href={projectPath(other, project.slug)} />
          <ThemeToggle />
          <PaletteButton />
          <Button size="sm" href={`${base}#${id("contact")}`}>
            {home.write}
          </Button>
        </NavBar>
      </header>

      <main id="main">
        <section className="wrap pj-hero" aria-labelledby="pj-title">
          <TextLink className="pj-back" href={`${base}#${id("projects")}`}>
            ← {p.back}
          </TextLink>
          <p className="pj-role">{copy.role}</p>
          <h1 id="pj-title" className="pj-title">
            <SplitText text={project.title} stagger={40} delay={80} />
          </h1>
          <Reveal as="p" className="pj-lead body-l" delay={200}>
            {copy.lead}
          </Reveal>
          <Reveal className="pj-actions" delay={300}>
            {project.downloads && (
              <DownloadButton
                fallbackHref={files.length ? `#${id("projects")}-files` : `${repoUrl}/releases/latest`}
                label={p.download}
                labelFor={p.downloadFor}
                files={files.filter((f) => f.main).map(({ os, url }) => ({ os, url }))}
              />
            )}
            {project.visit && (
              <Button size="lg" href={project.visit} target="_blank" rel="noopener noreferrer">
                {`${p.visit} ${project.title}`}
              </Button>
            )}
            {repoUrl && (
              <Button size="lg" variant="ghost" href={repoUrl} target="_blank" rel="noopener noreferrer">
                {p.code}
              </Button>
            )}
          </Reveal>
          {facts.length > 0 && (
            <dl className="pj-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {image && (
          <div className="wrap">
            <Reveal className="pj-shot" variant="blur">
              <img src={image.src} width={image.width} height={image.height} alt={copy.imageAlt ?? p.shot} />
            </Reveal>
          </div>
        )}

        <section className="section wrap" aria-labelledby="pj-features">
          <SectionHeader index={index()} eyebrow={project.title} title={p.features} id="pj-features" />
          <ul className="pj-features">
            {copy.features.map((f, i) => (
              <Reveal as="li" key={f.title} delay={(i % 3) * 90}>
                <h3 className="title">{f.title}</h3>
                <p>{f.text}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        {files.length > 0 && release && (
          <section className="section wrap" id={`${id("projects")}-files`} aria-labelledby="pj-install">
            <SectionHeader index={index()} eyebrow={`${project.title} ${release.version}`} title={p.install} id="pj-install" />
            {copy.releaseNotes?.[release.version] && <p className="pj-lead">{copy.releaseNotes[release.version]}</p>}
            <ul className="pj-files">
              {files.map((f) => (
                <li key={f.name}>
                  <a href={f.url} className="pj-file">
                    <span className="pj-file__os">{f.label}</span>
                    <span className="pj-file__name">{f.name}</span>
                    <span className="pj-file__size">{megabytes(locale, f.size)}</span>
                    <span className="pj-file__get">{p.download} ↓</span>
                  </a>
                </li>
              ))}
            </ul>
            {project.brew && (
              <div className="pj-brew">
                <span>macOS, {p.homebrew}</span>
                <CopyCommand command={`brew install --cask itsskyt/tap/${project.brew}`} />
              </div>
            )}
            {copy.firstRun && (
              <>
                <h3 className="title pj-sub">{p.firstRun}</h3>
                <ul className="pj-first">
                  {copy.firstRun.map((x) => (
                    <li key={x.os}>
                      <b>{x.os}</b>
                      <p>{x.text}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="pj-all">
              <TextLink tone="signal" href={changelogPath(locale)}>
                {t.changelog.title}
              </TextLink>
              <TextLink tone="signal" href={`${repoUrl}/releases`} target="_blank" rel="noopener noreferrer">
                {p.allFiles} ↗
              </TextLink>
            </p>
          </section>
        )}

        <section className="section wrap pj-end" aria-label={p.notes}>
          {copy.notes && (
            <div>
              <h2 className="title">{p.notes}</h2>
              <ul className="pj-notes">
                {copy.notes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="title">{p.stack}</h2>
            <ul className="skills__tags pj-stack">
              {project.stack.map((x) => (
                <li key={x}>
                  <Tag>{x}</Tag>
                </li>
              ))}
            </ul>
            {item && <p className="pj-status">{`${p.status}: ${item.statusLabel.toLowerCase()}, ${item.year}`}</p>}
          </div>
        </section>

        <div className="section wrap">
          <a className="pj-next" href={projectPath(locale, next.slug)}>
            <span>{p.next}</span>
            <b>{next.title} →</b>
          </a>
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
