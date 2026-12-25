import { FocusList } from "@/components/glass/FocusList";
import { ScrollMoves } from "@/components/glass/ScrollMoves";
import type { Kind } from "@/components/glass/moves";
import { Rail, type RailItem } from "@/components/glass/Rail";
import { Stage } from "@/components/glass/Stage";
import { Still } from "@/components/glass/Still";
import { TimeBar } from "@/components/glass/TimeBar";
import { Word } from "@/components/glass/Word";
import { DiscordCard } from "@/components/discord/DiscordCard";
import { DiscordProvider } from "@/components/discord/DiscordProvider";
import { HeroPanel } from "@/components/discord/HeroPanel";
import { GitHubActivity } from "@/components/github/GitHubActivity";
import { Button, CopyEmail, Counter, Ink, SplitText, StatusBadge, Tag, WordCycle } from "@/components/skyt";
import { Footer } from "@/components/pages/Footer";
import { Header } from "@/components/pages/Header";
import { content } from "@/content";
import { getProject, projectPages } from "@/content/projects";
import type { ProjectItem, SectionKey } from "@/content/site";
import { downloadsText, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { cx } from "@/lib/cx";
import { GITHUB_REFRESH_S, readGitHub } from "@/lib/github";
import { getRelease } from "@/lib/releases";
import type { FormKey } from "@/scene/forms";
import type { WordKey } from "@/scene/words";

const PROJECTS: { form: FormKey; word: WordKey; move: Kind }[] = [
  { form: "surf", word: "anime", move: "slide-left" },
  { form: "xdrives", word: "drives", move: "zoom" },
  { form: "oxytone", word: "oxytone", move: "lift" },
  { form: "riffle", word: "riffle", move: "slide-right" },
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

function Tags({ items, label, move }: { items: string[]; label: string; move?: boolean }) {
  return (
    <ul className="tags" aria-label={label} data-move={move ? "pop" : undefined} data-each={move ? "" : undefined}>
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
  const [lines, github] = await Promise.all([releaseLines(locale), readGitHub(site.github, { next: { revalidate: GITHUB_REFRESH_S }, signal: AbortSignal.timeout(8000) })]);
  const list = [projects.lead, ...projects.others];
  const mail = `mailto:${site.email}`;

  /* `mark` is the index of the first [data-at] element of the section, in page order. */
  const at = (key: SectionKey, mark: number): RailItem => ({ id: section(key).id, label: section(key).label, mark });
  const after = 3 + list.length * 2;
  const dates = experience.years.flatMap((y) => y.stops);
  const rail: RailItem[] = [
    { id: "top", label: site.name, mark: 0 },
    at("about", 1),
    at("services", 2),
    ...list.map((p, i) => ({ id: slugOf(p), label: p.title, mark: 3 + i * 2 })),
    { id: "github", label: "GitHub", mark: after },
    at("skills", after + 1),
    at("experience", after + 2),
    at("now", after + 2 + dates.length),
    at("personal", after + 3 + dates.length),
    at("contact", after + 4 + dates.length),
  ];

  return (
    <DiscordProvider userId={site.discordId}>
      <Header locale={locale} otherHref={homePath(other)} home />
      <ScrollMoves />
      <Stage />
      <Rail items={rail} label={t.glass.sections} />

      <main id="main" className="home">
        <section className="hero" data-at="drop:centre" data-span="hero" aria-labelledby="hero">
          <h1 id="hero" className="hero__name">
            <Word word="skyt" move="away-near" />
            <span className="sk-sr">: </span>
            <span className="hero__role" data-move="away-down">{site.role}</span>
          </h1>
          <Still form="drop" />
          <div className="hero__foot">
            <div className="hero__say" data-move="away-left">
              <p className="hero__line">
                <span>{hero.lead}</span> <WordCycle words={hero.words} srText={hero.srLead} />
              </p>
              <p className="hero__tag">{hero.tagline}</p>
            </div>
            <div className="hero__go" data-move="away-right">
              <Button size="lg" href={`#${section("projects").id}`}>
                {home.seeProjects}
              </Button>
              <Button size="lg" variant="ghost" icon={null} href={`#${section("contact").id}`}>
                {home.writeToMe}
              </Button>
            </div>
          </div>
          <div className="hero__now" data-move="away-down">
            <HeroPanel project={{ name: projects.lead.title, href: animeSurf }} availability={site.availability} discordHref={site.links.discord} />
          </div>
        </section>

        <section className="sec sec--pin" id={section("about").id} data-at="drift:right" data-span="pin" aria-labelledby="h-about">
          <Still form="drift" />
          <div className="sec__text">
            <h2 id="h-about" className="display-l">
              <SplitText text={about.title} by="word" />
            </h2>
            {about.paragraphs.map((p) => (
              <Ink key={p} className="body-l" text={p} />
            ))}
            <ul className="stats">
              {about.stats.map((s) => (
                <li key={s.label} data-move="count">
                  <b>
                    <Counter value={s.value} />
                  </b>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sec sec--right sec--pin" id={section("services").id} data-at="fan:left" data-span="pin" aria-labelledby="h-services">
          <Still form="fan" />
          <div className="sec__text">
            <h2 id="h-services" className="display-l">
              <SplitText text={services.title} by="word" />
            </h2>
            <Ink className="body-l" text={services.kicker} />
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
            const { form, word, move } = PROJECTS[i];
            return (
              <article key={p.title} id={slugOf(p)} aria-labelledby={`h-${slugOf(p)}`}>
                <div className="moment" data-at={`${form}:centre`} data-span="moment">
                  {i === 0 && (
                    <h2 id="h-projects" className="display-l moment__over">
                      <SplitText text={projects.title} by="word" />
                    </h2>
                  )}
                  <h3 id={`h-${slugOf(p)}`} className="moment__word">
                    <Word word={word} move={move} />
                  </h3>
                  <Still form={form} />
                  <p className="moment__role" data-move="pop" data-each="">
                    <span>{p.role}</span>
                    <StatusBadge status={p.status}>{p.statusLabel}</StatusBadge>
                    <span>{p.year}</span>
                  </p>
                </div>
                <div data-span="pin" className={cx("sec sec--project sec--pin", i % 2 === 1 && "sec--right")} data-at={`${form}:${i % 2 === 1 ? "left" : "right"}`}>
                  <div className="sec__text">
                    <Ink className="lead" text={p.description} />
                    {facts.length > 0 && (
                      <dl className="facts" data-move="pop" data-each="">
                        {facts.map((f) => (
                          <div key={f.label}>
                            <dt>{f.label}</dt>
                            <dd>{f.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    <Tags items={p.stack} label={t.tech} move />
                    {line && <p className="proj__line" data-move={i % 2 ? "right" : "left"}>{line}</p>}
                    {p.slug && (
                      <div className="proj__go" data-move="pop" data-each="">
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
              <GitHubActivity user={site.github} initial={github} />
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
              {skills.groups.map((g, i) => (
                <li key={g.name} data-move={i % 2 ? "right" : "left"}>
                  <h3>{g.name}</h3>
                  <p>{g.items.join(", ")}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="eras" id={section("experience").id} aria-labelledby="h-experience">
          {experience.years.map(({ year, stops }, y) => (
            <div key={year} className="eras__year" data-span="pin">
              <div className="eras__word" aria-hidden="true">
                <Word word={year} move="lift" />
              </div>
              {stops.map((d, i) => (
                <div key={d.date} className="sec sec--pin era" data-at={`${d.form}:right`} data-span="pin">
                  <Still form={d.form} />
                  <div className="sec__text">
                    {y + i === 0 && (
                      <>
                        <h2 id="h-experience" className="display-l">
                          <SplitText text={experience.title} by="word" />
                        </h2>
                        <Ink className="body-l" text={experience.lead} />
                      </>
                    )}
                    <h3 className="era__date" data-move="left">{d.date}</h3>
                    {d.entries.map((e) => (
                      <article key={e.slug} className="era__entry" data-move="rise">
                        <h4 className="title">
                          <a href={projectPath(locale, e.slug)}>{e.title}</a> <span>{e.role}</span>
                        </h4>
                        <p>{e.text}</p>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
          <TimeBar first={after + 2} dates={dates.map((d) => d.date)} at={[0, 17 / 21, 1]} />
        </section>

        <section className="trio" id={section("now").id} data-at="trio:centre" aria-labelledby="h-now">
          <div className="trio__head">
            <h2 id="h-now" className="display-l">
              <SplitText text={now.title} by="word" />
            </h2>
            <Ink className="body-l" text={now.kicker} />
          </div>
          <Still form="trio" />
          <ul className="trio__list">
            {now.items.map((n, i) => (
              <li key={n.label} data-move={(["left", "rise", "right"] as const)[i % 3]}>
                <span>{n.label}</span>
                <h3 className="title">{n.title}</h3>
                <p>{n.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="sec" id={section("personal").id} data-at="dog:right" aria-labelledby="h-personal">
          <Still form="dog" />
          <div className="sec__text">
            <h2 id="h-personal" className="display-l">
              <SplitText text={personal.title} by="word" />
            </h2>
            <Ink className="body-l" text={personal.lead} />
            <Ink className="body-l" text={personal.text} />
            <Tags items={personal.interests} label={section("personal").label} move />
            <div data-move="card">
              <DiscordCard fallbackName={site.name} profileUrl={site.links.discord} />
            </div>
          </div>
        </section>

        <section className="end" id={section("contact").id} data-at="orbit:centre" aria-labelledby="h-contact">
          <h2 id="h-contact" className="end__word">
            <a href={mail}>
              <Word word={locale === "pl" ? "write-pl" : "write-en"} move="lift" />
            </a>
          </h2>
          <Still form="orbit" />
          <div className="end__foot">
            <Ink className="body-l" text={contact.lead} />
            <div className="end__ways">
              <div data-move="right">
                <CopyEmail email={site.email} />
              </div>
              <ul data-move="pop" data-each="">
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
