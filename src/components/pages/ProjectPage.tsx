/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import type { Metadata } from "next";
import { DownloadButton } from "@/components/project/DownloadButton";
import { CopyCommand } from "@/components/project/CopyCommand";
import { AskAbout } from "@/components/niebo/AskAbout";
import { SkyPic } from "@/components/niebo/Pic";
import { ProjectPic } from "@/components/niebo/ProjectPic";
import { Arrive, Ink } from "@/components/niebo/Words";
import { Button, Tag, TextLink } from "@/components/skyt";
import { Footer } from "@/components/pages/Footer";
import { Header } from "@/components/pages/Header";
import { content } from "@/content";
import { projectPages, type Project } from "@/content/projects";
import { changelogPath, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { getRelease } from "@/lib/releases";
import { DETAILS } from "@/content/ask";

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
  const { sections, projects } = content[locale];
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

  const questions = DETAILS.filter((d) => d.answer(project.slug, locale)).map((d) => d.ask(project.title)[locale]);

  return (
    <>
      <Header locale={locale} otherHref={projectPath(other, project.slug)} />

      <main id="main" className={`pj pj--${project.slug}`}>
        <section className="sky pj__hero" aria-labelledby="pj-title" data-scene="">
          <span className="stars" aria-hidden="true" />
          <div aria-hidden="true">
            <SkyPic name="puffa" className="pj__c1" drift={0.18} />
            <SkyPic name="puffc" className="pj__c2" drift={0.26} />
          </div>
          <div className="pj__intro">
            <TextLink tone="dotted" className="pj__back" href={`${base}#${id("projects")}`}>
              {p.back}
            </TextLink>
            <h1 id="pj-title" className="display-xl">
              <Arrive text={project.title.includes(".") ? project.title : `${project.title}.`} />{" "}
              <span>
                <Arrive text={`${copy.role}.`} delay={2} />
              </span>
            </h1>
            <p className="lead">{copy.lead}</p>
            <div className="pj__go">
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
                <Button size="lg" variant={project.downloads || project.visit ? "quiet" : "primary"} href={repoUrl} target="_blank" rel="noopener noreferrer">
                  {p.code}
                </Button>
              )}
            </div>
          </div>
          <div className="pj__thing" aria-hidden="true">
            <ProjectPic slug={project.slug} drift={-0.08} />
          </div>
          <div aria-hidden="true">
            <SkyPic name="bank" className="pj__c3" drift={0.04} />
          </div>
        </section>

        {facts.length > 0 && (
          <dl className="wrap pj__facts">
            {facts.map((f) => (
              <div key={f.label} data-in="pop">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {image && (
          <div className="wrap">
            <div className="soft pj__shot" data-in="grow">
              <img src={image.src} width={image.width} height={image.height} alt={copy.imageAlt ?? p.shot} />
            </div>
          </div>
        )}

        <section className="wrap pj__part" aria-labelledby="pj-features">
          <h2 id="pj-features" className="display-l center" data-in="up">
            {p.features}
          </h2>
          <ul className="pj__features">
            {copy.features.map((f, i) => (
              <li key={f.title} className="soft" data-in={(["left", "up", "right"] as const)[i % 3]}>
                <h3 className="heading">{f.title}</h3>
                <p className="body-l">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {copy.story && (
          <section id="pj-story" className="wrap pj__part pj__story" aria-labelledby="pj-story-title">
            <h2 id="pj-story-title" className="display-l center" data-in="up">
              {p.story}
            </h2>
            <ol>
              {(["problem", "solution", "twist"] as const).map((key) => (
                <li key={key}>
                  <p className="badge" data-in="up">
                    {p[key]}
                  </p>
                  <Ink as="h3" className="display-m" text={copy.story![key].title} />
                  <p className="lead" data-in="up">
                    {copy.story![key].text}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {files.length > 0 && release && (
          <section className="wrap pj__part" id={`${id("projects")}-files`} aria-labelledby="pj-install">
            <h2 id="pj-install" className="display-l center" data-in="up">
              {p.install}
            </h2>
            <ul className="pj__files">
              {files.map((f) => (
                <li key={f.name} data-in="up">
                  <a href={f.url}>
                    <span className="pj__file-os">{f.label}</span>
                    <span className="pj__file-name">{f.name}</span>
                    <span className="pj__file-size">{megabytes(locale, f.size)}</span>
                    <span className="sk-link">{p.download}</span>
                  </a>
                </li>
              ))}
            </ul>
            {project.brew && (
              <div className="pj__brew" data-in="up">
                <span>macOS, {p.homebrew}</span>
                <CopyCommand command={`brew install --cask itsskyt/tap/${project.brew}`} />
              </div>
            )}
            {copy.firstRun && (
              <div className="soft pj__first" data-in="up">
                <h3 className="heading">{p.firstRun}</h3>
                <ul>
                  {copy.firstRun.map((x) => (
                    <li key={x.os}>
                      <b>{x.os}</b>
                      <p>{x.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="pj__all">
              <TextLink href={changelogPath(locale)}>{t.changelog.title}</TextLink>
              <TextLink href={`${repoUrl}/releases`} target="_blank" rel="noopener noreferrer">
                {p.allFiles}
              </TextLink>
            </p>
          </section>
        )}

        <section className="wrap pj__part pj__end">
          {copy.notes && (
            <div data-in="left">
              <h2 className="heading">{p.notes}</h2>
              <ul className="dots">
                {copy.notes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          <div data-in="right">
            <h2 className="heading">{p.stack}</h2>
            <ul className="tags">
              {project.stack.map((x) => (
                <li key={x}>
                  <Tag>{x}</Tag>
                </li>
              ))}
            </ul>
            {item && <p className="pj__status">{`${p.status}: ${item.statusLabel.toLowerCase()}, ${item.year}`}</p>}
            <AskAbout questions={questions} />
          </div>
        </section>

        <div className="wrap pj__part">
          <a className="soft pj__next" href={projectPath(locale, next.slug)} data-in="grow" data-scene="">
            <span>
              <span>{p.next}</span>
              <b className="display-l">{next.title}</b>
            </span>
            <ProjectPic slug={next.slug} drift={-0.05} />
          </a>
        </div>
      </main>

      <Footer locale={locale} />
    </>
  );
}
