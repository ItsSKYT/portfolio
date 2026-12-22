import { Fragment } from "react";
import { FocusList } from "@/components/block/FocusList";
import { LiftPanel, type LiftItem } from "@/components/block/Lift";
import { Stage } from "@/components/block/Stage";
import { Plate, placeName, Still, Stop } from "@/components/block/Stop";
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
import { getRelease } from "@/lib/releases";
import type { StopKey } from "@/scene/stops";

const PROJECT_STOPS: StopKey[] = ["anime", "drives", "music", "garage"];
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
  const b = t.block;
  const other: Locale = locale === "pl" ? "en" : "pl";
  const { site, sections, hero, about, services, projects, skills, experience, now, personal, contact, home } = content[locale];
  const section = (key: SectionKey) => sections.find((s) => s.key === key)!;
  const animeSurf = getProject("anime-surf")?.visit ?? site.url;
  const lines = await releaseLines(locale);
  const list = [projects.lead, ...projects.others];
  const mail = `mailto:${site.email}`;

  const lift: LiftItem[] = [
    { stop: "roof", id: "top", label: b.roof },
    { stop: "about", id: section("about").id, label: section("about").label },
    { stop: "services", id: section("services").id, label: section("services").label },
    ...list.map((p, i) => ({ stop: PROJECT_STOPS[i], id: slugOf(p), label: p.title })),
    { stop: "block", id: "github", label: "GitHub" },
    { stop: "workshop", id: section("skills").id, label: section("skills").label },
    { stop: "stairs", id: section("experience").id, label: section("experience").label },
    { stop: "lobby", id: section("now").id, label: section("now").label },
    { stop: "yard", id: section("personal").id, label: section("personal").label },
    { stop: "door", id: section("contact").id, label: section("contact").label },
  ];
  const at = (stop: StopKey) => lift.findIndex((x) => x.stop === stop);
  const plate = (stop: StopKey, label: string) => <Plate label={label}>{placeName(b, stop)}</Plate>;
  const copy = {
    closed: `${b.closed} ${projects.others[2].year}`,
    notes: now.items.map(({ label, title }) => ({ label, title })),
    flow: b.flow,
    listening: t.listening,
  };

  return (
    <DiscordProvider userId={site.discordId}>
      <Header locale={locale} otherHref={homePath(other)} lift={lift} home />
      <Stage stops={lift.map((x) => x.stop)} copy={copy} links={[mail, site.links.discord, site.links.github, site.links.spotify]} />
      <LiftPanel items={lift} />

      <main id="main" className="home">
        <section className="stop stop--hero" data-stop="roof" aria-labelledby="hero">
          <Still stop="roof" locale={locale} />
          <div className="stop__body">
            <h1 id="hero" className="hero__name">
              <span className="sk-sr">{site.name}: </span>
              {site.role}
            </h1>
            <p className="hero__line display-xl">
              <span>{hero.lead}</span> <WordCycle words={hero.words} srText={hero.srLead} />
            </p>
            <p className="hero__tag body-l">{hero.tagline}</p>
            <div className="hero__go">
              <Button size="lg" href={`#${section("projects").id}`}>
                {home.seeProjects}
              </Button>
              <Button size="lg" variant="ghost" icon={null} href={`#${section("contact").id}`}>
                {home.writeToMe}
              </Button>
            </div>
            <HeroPanel project={{ name: projects.lead.title, href: animeSurf }} availability={site.availability} discordHref={site.links.discord} />
          </div>
        </section>

        <Stop stop="about" id={section("about").id} labelledBy="h-about" locale={locale}>
          {plate("about", section("about").label)}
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
        </Stop>

        <Stop stop="services" id={section("services").id} labelledBy="h-services" locale={locale} className="stop--long">
          {plate("services", section("services").label)}
          <h2 id="h-services" className="display-l">
            <SplitText text={services.title} by="word" />
          </h2>
          <p className="body-l">{services.kicker}</p>
          <FocusList kind="service" index={at("services")}>
            {services.items.map((s) => (
              <Fragment key={s.title}>
                <h3 className="title">{s.title}</h3>
                <div className="flist__more">
                  <div>
                    <p>{s.text}</p>
                    <Tags items={s.tags} label={t.tools} />
                  </div>
                </div>
              </Fragment>
            ))}
          </FocusList>
        </Stop>

        <section id={section("projects").id} aria-labelledby="h-projects">
          {list.map((p, i) => {
            const facts = p.facts ?? [];
            const line = p.slug && lines[p.slug];
            const visit = p.slug && getProject(p.slug)?.visit;
            return (
              <Stop key={p.title} as="article" stop={PROJECT_STOPS[i]} id={slugOf(p)} labelledBy={`h-${slugOf(p)}`} locale={locale}>
                {i === 0 && (
                  <h2 id="h-projects" className="display-l stop__over">
                    <SplitText text={projects.title} by="word" />
                  </h2>
                )}
                {plate(PROJECT_STOPS[i], p.year)}
                <h3 id={`h-${slugOf(p)}`} className="heading">
                  <SplitText text={p.title} stagger={26} />
                </h3>
                <p className="proj__role">
                  {p.role}
                  <StatusBadge status={p.status}>{p.statusLabel}</StatusBadge>
                </p>
                <p className="body-l">{p.description}</p>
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
                    <Button href={projectPath(locale, p.slug)}>{b.more}</Button>
                    {visit && (
                      <Button variant="ghost" href={visit} target="_blank" rel="noopener noreferrer">
                        {`${t.project.visit} ${p.title}`}
                      </Button>
                    )}
                  </div>
                )}
              </Stop>
            );
          })}
          <Stop as="div" stop="block" id="github" locale={locale}>
            <GitHubActivity user={site.github} />
          </Stop>
        </section>

        <Stop stop="workshop" id={section("skills").id} labelledBy="h-skills" locale={locale} className="stop--long stop--card">
          {plate("workshop", section("skills").label)}
          <h2 id="h-skills" className="display-l">
            <SplitText text={skills.title} by="word" />
          </h2>
          <FocusList kind="tool" index={at("workshop")} className="flist--open">
            {skills.groups.map((g) => (
              <Fragment key={g.name}>
                <h3 className="title">{g.name}</h3>
                <Tags items={g.items} label={g.name} />
              </Fragment>
            ))}
          </FocusList>
        </Stop>

        <Stop stop="stairs" id={section("experience").id} labelledBy="h-experience" locale={locale} className="stop--card">
          {plate("stairs", section("experience").label)}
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
        </Stop>

        <Stop stop="lobby" id={section("now").id} labelledBy="h-now" locale={locale} className="stop--card">
          {plate("lobby", section("now").label)}
          <h2 id="h-now" className="display-l">
            <SplitText text={now.title} by="word" />
          </h2>
          <p className="body-l">{now.kicker}</p>
          <ul className="notes">
            {now.items.map((n) => (
              <Reveal as="li" key={n.label}>
                <span>{n.label}</span>
                <h3 className="title">{n.title}</h3>
                <p>{n.text}</p>
              </Reveal>
            ))}
          </ul>
        </Stop>

        <Stop stop="yard" id={section("personal").id} labelledBy="h-personal" locale={locale} className="stop--card">
          {plate("yard", section("personal").label)}
          <h2 id="h-personal" className="display-l">
            <SplitText text={personal.title} by="word" />
          </h2>
          <p className="body-l">{personal.lead}</p>
          <p className="body-l">{personal.text}</p>
          <Tags items={personal.interests} label={section("personal").label} />
          <DiscordCard fallbackName={site.name} profileUrl={site.links.discord} />
        </Stop>

        <Stop stop="door" id={section("contact").id} labelledBy="h-contact" locale={locale} className="stop--door stop--card">
          {plate("door", section("contact").label)}
          <h2 id="h-contact" className="display-xl">
            <a className="ring" href={mail}>
              {contact.title}
            </a>
          </h2>
          <p className="body-l">{contact.lead}</p>
          <CopyEmail email={site.email} />
          <ul className="buzz">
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
        </Stop>
      </main>
      <Footer locale={locale} />
    </DiscordProvider>
  );
}
