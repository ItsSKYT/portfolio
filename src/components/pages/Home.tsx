import { FocusList } from "@/components/glass/FocusList";
import { Rail, type RailItem } from "@/components/glass/Rail";
import { Stage } from "@/components/glass/Stage";
import { Still } from "@/components/glass/Still";
import { Word } from "@/components/glass/Word";
import { DiscordCard } from "@/components/discord/DiscordCard";
import { DiscordProvider } from "@/components/discord/DiscordProvider";
import { HeroPanel } from "@/components/discord/HeroPanel";
import { GitHubActivity } from "@/components/github/GitHubActivity";
import { Button, CopyEmail, Counter, Reveal, SplitText, StatusBadge, Tag, WordCycle } from "@/components/skyt";
import { Footer } from "@/components/pages/Footer";
import { Header } from "@/components/pages/Header";
import { content } from "@/content";
import { getProject, projectPages } from "@/content/projects";
import type { ProjectItem, SectionKey } from "@/content/site";
import { downloadsText, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { cx } from "@/lib/cx";
import { getRelease } from "@/lib/releases";
import type { FormKey } from "@/scene/forms";
import type { WordKey } from "@/scene/words";

const PROJECTS: { form: FormKey; word: WordKey }[] = [
  { form: "crystal", word: "anime" },
  { form: "tower", word: "drives" },
  { form: "rings", word: "music" },
  { form: "shards", word: "garage" },
];
const slugOf = (p: ProjectItem) => p.slug ?? p.title.toLowerCase();

/** Version and download count of every project with public releases, keyed by slug. */
async function releaseLines(locale: Locale) {
  const entries = await Promise.all(
    projectPages.map(async (p) => {
      const r = p.repo ? await getRelease(p.repo) : null;
      return [p.slug, r ? `v${r.version} · ${downloadsText(locale, r.downloads)}` : undefined] as const;
    }),
  );
  return Object.fromEntries(entries);
}

function Tags({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="tags" aria-label={label}>
      {items.map((x) => (
        <li key={x}>
          <Tag>{x}</Tag>
        </li>
      ))}
    </ul>
  );
}

export async function Home({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const other: Locale = locale === "pl" ? "en" : "pl";
  const { site, sections, hero, about, services, projects, skills, experience, now, personal, contact, home } = content[locale];
  const section = (key: SectionKey) => sections.find((s) => s.key === key)!;
  const animeSurf = getProject("anime-surf")?.visit ?? site.url;
  const lines = await releaseLines(locale);
  const list = [projects.lead, ...projects.others];
  const mail = `mailto:${site.email}`;

  /* `mark` is the index of the first [data-at] element of the section, in page order. */
  const at = (key: SectionKey, mark: number): RailItem => ({ id: section(key).id, label: section(key).label, mark });
  const rail: RailItem[] = [
    { id: "top", label: site.name, mark: 0 },
    at("about", 1),
    at("services", 2),
    ...list.map((p, i) => ({ id: slugOf(p), label: p.title, mark: 3 + i * 2 })),
    { id: "github", label: "GitHub", mark: 11 },
    at("skills", 12),
    at("experience", 13),
    at("now", 14),
    at("personal", 15),
    at("contact", 16),
  ];

  return (
    <DiscordProvider userId={site.discordId}>
      <Header locale={locale} otherHref={homePath(other)} home />
      <Stage />
      <Rail items={rail} label={t.glass.sections} />

      <main id="main" className="home">
        <section className="hero" data-at="drop:centre" aria-labelledby="hero">
          <h1 id="hero" className="hero__name">
            <Word word="skyt" />
            <span className="sk-sr">: </span>
            <span className="hero__role">{site.role}</span>
          </h1>
          <Still form="drop" />
          <div className="hero__foot">
            <div className="hero__say">
              <p className="hero__line">
                <span>{hero.lead}</span> <WordCycle words={hero.words} srText={hero.srLead} />
              </p>
              <p className="hero__tag">{hero.tagline}</p>
            </div>
            <div className="hero__go">
              <Button size="lg" href={`#${section("projects").id}`}>
                {home.seeProjects}
              </Button>
              <Button size="lg" variant="ghost" icon={null} href={`#${section("contact").id}`}>
                {home.writeToMe}
              </Button>
            </div>
          </div>
          <HeroPanel project={{ name: projects.lead.title, href: animeSurf }} availability={site.availability} discordHref={site.links.discord} />
        </section>

        <section className="sec" id={section("about").id} data-at="drift:right" aria-labelledby="h-about">
          <Still form="drift" />
          <div className="sec__text">
            <h2 id="h-about" className="display-l">
              <SplitText text={about.title} by="word" />
            </h2>
            {about.paragraphs.map((p) => (
              <p key={p} className="body-l">
                {p}
              </p>
            ))}
            <ul className="stats">
              {about.stats.map((s) => (
                <li key={s.label}>
                  <b>
                    <Counter value={s.value} />
                  </b>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sec sec--right" id={section("services").id} data-at="fan:left" aria-labelledby="h-services">
          <Still form="fan" />
          <div className="sec__text">
            <h2 id="h-services" className="display-l">
              <SplitText text={services.title} by="word" />
            </h2>
            <p className="body-l">{services.kicker}</p>
            <FocusList
              rows={services.items.map((s) => ({
                title: s.title,
                body: (
                  <>
                    <p>{s.text}</p>
                    <Tags items={s.tags} label={t.tools} />
                  </>
                ),
              }))}
            />
          </div>
        </section>

        <section id={section("projects").id} aria-labelledby="h-projects">
          {list.map((p, i) => {
            const facts = p.facts ?? [];
            const line = p.slug && lines[p.slug];
            const visit = p.slug && getProject(p.slug)?.visit;
            const { form, word } = PROJECTS[i];
            return (
              <article key={p.title} id={slugOf(p)} aria-labelledby={`h-${slugOf(p)}`}>
                <div className="moment" data-at={`${form}:centre`}>
                  {i === 0 && (
                    <h2 id="h-projects" className="display-l moment__over">
                      <SplitText text={projects.title} by="word" />
                    </h2>
                  )}
                  <h3 id={`h-${slugOf(p)}`} className="moment__word">
                    <Word word={word} />
                  </h3>
                  <Still form={form} />
                  <p className="moment__role">
                    <span>{p.role}</span>
                    <StatusBadge status={p.status}>{p.statusLabel}</StatusBadge>
                    <span>{p.year}</span>
                  </p>
                </div>
                <div className={cx("sec sec--project", i % 2 === 1 && "sec--right")} data-at={`${form}:${i % 2 === 1 ? "left" : "right"}`}>
                  <div className="sec__text">
                    <p className="lead">{p.description}</p>
                    {facts.length > 0 && (
                      <dl className="facts">
                        {facts.map((f) => (
                          <div key={f.label}>
                            <dt>{f.label}</dt>
                            <dd>{f.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    <Tags items={p.stack} label={t.tech} />
                    {line && <p className="proj__line">{line}</p>}
                    {p.slug && (
                      <div className="proj__go">
                        <Button href={projectPath(locale, p.slug)}>{t.glass.more}</Button>
                        {visit && (
                          <Button variant="ghost" href={visit} target="_blank" rel="noopener noreferrer">
                            {`${t.project.visit} ${p.title}`}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          <div className="sec sec--wide" id="github" data-at="field:behind">
            <div className="sec__text">
              <GitHubActivity user={site.github} />
            </div>
          </div>
        </section>

        <section className="sec sec--wide" id={section("skills").id} data-at="knot:behind" aria-labelledby="h-skills">
          <Still form="knot" />
          <div className="sec__text">
            <h2 id="h-skills" className="display-l">
              <SplitText text={skills.title} by="word" />
            </h2>
            <ul className="skills">
              {skills.groups.map((g) => (
                <Reveal as="li" key={g.name}>
                  <h3>{g.name}</h3>
                  <p>{g.items.join(", ")}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        <section className="sec sec--right" id={section("experience").id} data-at="helix:left" aria-labelledby="h-experience">
          <Still form="helix" />
          <div className="sec__text">
            <h2 id="h-experience" className="display-l">
              <SplitText text={experience.title} by="word" />
            </h2>
            <ol className="steps">
              {experience.items.map((x) => (
                <Reveal as="li" key={x.org}>
                  <p className="steps__when">{x.period}</p>
                  <h3 className="title">
                    {x.role} <span>{x.org}</span>
                  </h3>
                  <p>{x.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section className="trio" id={section("now").id} data-at="trio:centre" aria-labelledby="h-now">
          <div className="trio__head">
            <h2 id="h-now" className="display-l">
              <SplitText text={now.title} by="word" />
            </h2>
            <p className="body-l">{now.kicker}</p>
          </div>
          <Still form="trio" />
          <ul className="trio__list">
            {now.items.map((n, i) => (
              <Reveal as="li" key={n.label} delay={i * 90}>
                <span>{n.label}</span>
                <h3 className="title">{n.title}</h3>
                <p>{n.text}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        <section className="sec" id={section("personal").id} data-at="bloom:right" aria-labelledby="h-personal">
          <Still form="bloom" />
          <div className="sec__text">
            <h2 id="h-personal" className="display-l">
              <SplitText text={personal.title} by="word" />
            </h2>
            <p className="body-l">{personal.lead}</p>
            <p className="body-l">{personal.text}</p>
            <Tags items={personal.interests} label={section("personal").label} />
            <DiscordCard fallbackName={site.name} profileUrl={site.links.discord} />
          </div>
        </section>

        <section className="end" id={section("contact").id} data-at="orbit:centre" aria-labelledby="h-contact">
          <h2 id="h-contact" className="end__word">
            <a href={mail}>
              <Word word={locale === "pl" ? "write-pl" : "write-en"} />
            </a>
          </h2>
          <Still form="orbit" />
          <div className="end__foot">
            <p className="body-l">{contact.lead}</p>
            <div className="end__ways">
              <CopyEmail email={site.email} />
              <ul>
                {[
                  { label: "Discord", href: site.links.discord },
                  { label: "GitHub", href: site.links.github },
                  { label: "Spotify", href: site.links.spotify },
                ].map((l) => (
                  <li key={l.label}>
                    <Button variant="ghost" href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </DiscordProvider>
  );
}
