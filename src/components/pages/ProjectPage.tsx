/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import type { Metadata } from "next";
import { DownloadButton } from "@/components/project/DownloadButton";
import { CopyCommand } from "@/components/project/CopyCommand";
import { ScrollMoves } from "@/components/glass/ScrollMoves";
import { Stage } from "@/components/glass/Stage";
import { Still } from "@/components/glass/Still";
import { Word } from "@/components/glass/Word";
import { Button, Ink, SplitText, Tag, TextLink } from "@/components/skyt";
import { Footer } from "@/components/pages/Footer";
import { Header } from "@/components/pages/Header";
import { content } from "@/content";
import { projectPages, type Project } from "@/content/projects";
import { changelogPath, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { getRelease } from "@/lib/releases";
import type { FormKey } from "@/scene/forms";
import type { WordKey } from "@/scene/words";

const LOOK: Record<string, { form: FormKey; word: WordKey }> = {
  "anime-surf": { form: "surf", word: "anime" },
  xdrives: { form: "xdrives", word: "drives" },
  oxytone: { form: "oxytone", word: "oxytone" },
  riffle: { form: "riffle", word: "riffle" },
};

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
  const { form, word } = LOOK[project.slug];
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

  return (
    <>
      <Header locale={locale} otherHref={projectPath(other, project.slug)} />

      <ScrollMoves />

      <main id="main" className="page pj">
        <section className="pj__hero" aria-labelledby="pj-title">
          <div className="pj__scene" data-span="hero">
            <Stage form={form} />
            <h1 id="pj-title">
              <Word word={word} move="away-near" />
            </h1>
            <Still form={form} />
          </div>
          <div className="wrap pj__intro">
            <div>
              <TextLink className="pj__back" href={`${base}#${id("projects")}`}>
                ← {p.back}
              </TextLink>
              <p className="pj__role">{copy.role}</p>
            </div>
            <div>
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
                  <Button size="lg" variant={project.downloads || project.visit ? "ghost" : "primary"} href={repoUrl} target="_blank" rel="noopener noreferrer">
                    {p.code}
                  </Button>
                )}
              </div>
            </div>
          </div>
          {facts.length > 0 && (
            <dl className="wrap facts facts--row" data-move="pop" data-each="">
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
            <div className="pj__shot" data-move="grow">
              <img src={image.src} width={image.width} height={image.height} alt={copy.imageAlt ?? p.shot} />
            </div>
          </div>
        )}

        <section className="wrap pj__part" aria-labelledby="pj-features">
          <h2 id="pj-features" className="display-l">
            <SplitText text={p.features} by="word" />
          </h2>
          <ul className="pj__features">
            {copy.features.map((f, i) => (
              <li key={f.title} data-move={(["left", "rise", "right"] as const)[i % 3]}>
                <h3 className="title">{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {copy.story && (
          <section className="wrap pj__part pj__story" aria-labelledby="pj-story">
            <h2 id="pj-story" className="display-l">
              <SplitText text={p.story} by="word" />
            </h2>
            <ol>
              {(["problem", "solution", "twist"] as const).map((key) => (
                <li key={key}>
                  <p className="pj__chapter" data-move="left">{p[key]}</p>
                  <div>
                    <h3 data-move="rise">{copy.story![key].title}</h3>
                    <Ink className="body-l" text={copy.story![key].text} />
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {files.length > 0 && release && (
          <section className="wrap pj__part" id={`${id("projects")}-files`} aria-labelledby="pj-install">
            <h2 id="pj-install" className="display-l">
            <SplitText text={p.install} by="word" />
          </h2>
            <ul className="pj__files">
              {files.map((f, i) => (
                <li key={f.name} data-move={i % 2 ? "right" : "left"}>
                  <a href={f.url} className="pj__file">
                    <span className="pj__file-os">{f.label}</span>
                    <span className="pj__file-name">{f.name}</span>
                    <span className="pj__file-size">{megabytes(locale, f.size)}</span>
                    <span className="pj__file-get">{p.download} ↓</span>
                  </a>
                </li>
              ))}
            </ul>
            {project.brew && (
              <div className="pj__brew" data-move="rise">
                <span>macOS, {p.homebrew}</span>
                <CopyCommand command={`brew install --cask itsskyt/tap/${project.brew}`} />
              </div>
            )}
            {copy.firstRun && (
              <>
                <h3 className="title pj__sub" data-move="rise">{p.firstRun}</h3>
                <ul className="pj__first">
                  {copy.firstRun.map((x) => (
                    <li key={x.os} data-move="card">
                      <b>{x.os}</b>
                      <p>{x.text}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="pj__all">
              <TextLink tone="signal" href={changelogPath(locale)}>
                {t.changelog.title}
              </TextLink>
              <TextLink tone="signal" href={`${repoUrl}/releases`} target="_blank" rel="noopener noreferrer">
                {p.allFiles} ↗
              </TextLink>
            </p>
          </section>
        )}

        <section className="wrap pj__part pj__end" aria-label={p.notes}>
          {copy.notes && (
            <div>
              <h2 className="title">{p.notes}</h2>
              <ul className="pj__notes">
                {copy.notes.map((x) => (
                  <li key={x} data-move="left">{x}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="title">{p.stack}</h2>
            <ul className="tags" data-move="pop" data-each="">
              {project.stack.map((x) => (
                <li key={x}>
                  <Tag>{x}</Tag>
                </li>
              ))}
            </ul>
            {item && <p className="pj__status">{`${p.status}: ${item.statusLabel.toLowerCase()}, ${item.year}`}</p>}
          </div>
        </section>

        <div className="wrap pj__part">
          <a className="pj__next" href={projectPath(locale, next.slug)}>
            <span>{p.next}</span>
            <b data-move="slide-left">{next.title} →</b>
          </a>
        </div>
      </main>

      <Footer locale={locale} />
    </>
  );
}
