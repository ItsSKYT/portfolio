import { DiscordCard } from "@/components/discord/DiscordCard";
import { DiscordProvider } from "@/components/discord/DiscordProvider";
import { HeroPanel } from "@/components/discord/HeroPanel";
import { GitHubActivity } from "@/components/github/GitHubActivity";
import {
  Button,
  CommandPalette,
  ContactCTA,
  CopyEmail,
  Counter,
  CursorFollower,
  EasterEgg,
  Hero,
  LangLink,
  LocalTime,
  Marquee,
  NavBar,
  PaletteButton,
  ProjectCard,
  Reveal,
  SectionHeader,
  ServiceList,
  Tag,
  TextLink,
  ThemeToggle,
  Timeline,
  Toaster,
} from "@/components/skyt";
import { content } from "@/content";
import type { ProjectItem, SectionKey } from "@/content/site";
import { getProject, projectPages } from "@/content/projects";
import { changelogPath, downloadsText, homePath, projectPath, ui, type Locale } from "@/content/ui";
import { getRelease } from "@/lib/releases";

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

export async function Home({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const other: Locale = locale === "pl" ? "en" : "pl";
  const { site, sections, hero, marquee, about, services, projects, skills, experience, now, personal, contact, home, easterEgg } = content[locale];
  const section = (key: SectionKey) => {
    const i = sections.findIndex((s) => s.key === key);
    return { id: sections[i].id, h: `h-${sections[i].id}`, label: sections[i].label, n: String(i + 1).padStart(2, "0") };
  };
  const nav = sections.filter((s) => s.key !== "now");
  const animeSurf = getProject("anime-surf")?.visit ?? site.url;
  const socialLinks = [
    { label: "GitHub", href: site.links.github },
    { label: "Discord", href: site.links.discord },
    { label: "Spotify", href: site.links.spotify },
    { label: "anime.surf", href: animeSurf },
  ];
  const pages = [...projectPages.map((p) => ({ label: p.title, href: projectPath(locale, p.slug) })), { label: t.changelog.title, href: changelogPath(locale) }];
  const lines = await releaseLines(locale);
  const card = ({ slug, ...p }: ProjectItem) => <ProjectCard {...p} href={slug && projectPath(locale, slug)} meta={slug && lines[slug]} />;

  return (
    <DiscordProvider userId={site.discordId}>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <CursorFollower />
      <CommandPalette sections={sections} email={site.email} links={socialLinks} pages={pages} langHref={homePath(other)} />
      <Toaster />

      <header className="site-nav">
        <NavBar items={nav} brand={site.name} label={t.navLabel} spy>
          <LangLink locale={locale} href={homePath(other)} />
          <ThemeToggle />
          <PaletteButton />
          <Button size="sm" href={`#${section("contact").id}`}>
            {home.write}
          </Button>
        </NavBar>
      </header>

      <main id="main">
        <Hero
          name={site.name}
          role={site.role}
          lead={hero.lead}
          words={hero.words}
          srLead={hero.srLead}
          tagline={hero.tagline}
          actions={[
            { label: home.seeProjects, href: `#${section("projects").id}` },
            { label: home.writeToMe, href: `#${section("contact").id}` },
          ]}
          aside={
            <HeroPanel
              project={{ name: projects.lead.title, href: animeSurf }}
              availability={site.availability}
              discordHref={site.links.discord}
            />
          }
        />

        <div className="marquee-band">
          <Marquee label={t.tech} items={marquee} />
        </div>

        <section className="section" id={section("about").id} aria-labelledby={section("about").h}>
          <div className="wrap">
            <div className="about">
              <SectionHeader index={section("about").n} eyebrow={section("about").label} title={about.title} id={section("about").h} />
              <Reveal className="about__text body-l" delay={200}>
                {about.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>
            </div>
            <ul className="stats">
              {about.stats.map((s, i) => (
                <Reveal as="li" key={s.label} delay={i * 100}>
                  <span className="stats__value">
                    <Counter value={s.value} />
                  </span>
                  <span className="stats__label">{s.label}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" id={section("services").id} aria-labelledby={section("services").h}>
          <div className="wrap">
            <SectionHeader
              index={section("services").n}
              eyebrow={section("services").label}
              title={services.title}
              kicker={services.kicker}
              id={section("services").h}
            />
            <ServiceList items={services.items} tagsLabel={t.tools} />
          </div>
        </section>

        <section className="section" id={section("projects").id} aria-labelledby={section("projects").h}>
          <div className="wrap">
            <SectionHeader index={section("projects").n} eyebrow={section("projects").label} title={projects.title} id={section("projects").h} />
            <div className="projects">
              <Reveal className="projects__lead">
                {card(projects.lead)}
              </Reveal>
              {projects.others.map((p, i) => (
                <Reveal key={p.title} delay={120 * (i + 1)}>
                  {card(p)}
                </Reveal>
              ))}
            </div>
            <GitHubActivity user={site.github} />
          </div>
        </section>

        <section className="section" id={section("skills").id} aria-labelledby={section("skills").h}>
          <div className="wrap">
            <SectionHeader index={section("skills").n} eyebrow={section("skills").label} title={skills.title} id={section("skills").h} />
            <div className="skills">
              {skills.groups.map((group, i) => (
                <Reveal key={group.name} delay={i * 100} className="skills__group">
                  <h3 className="label skills__name">{group.name}</h3>
                  <ul className="skills__tags">
                    {group.items.map((item) => (
                      <li key={item}>
                        <Tag>{item}</Tag>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id={section("experience").id} aria-labelledby={section("experience").h}>
          <div className="wrap">
            <SectionHeader index={section("experience").n} eyebrow={section("experience").label} title={experience.title} id={section("experience").h} />
            <Timeline items={experience.items} />
          </div>
        </section>

        <section className="section" id={section("now").id} aria-labelledby={section("now").h}>
          <div className="wrap">
            <SectionHeader index={section("now").n} eyebrow={section("now").label} title={now.title} kicker={now.kicker} id={section("now").h} />
            <ul className="now-list">
              {now.items.map((item, i) => (
                <Reveal as="li" key={item.label} delay={i * 110}>
                  <div className="now-item">
                    <p className="now-item__label">
                      {i === 0 && (
                        <span className="sk-status sk-status--live" aria-hidden="true">
                          <span className="sk-status__dot" />
                        </span>
                      )}
                      {item.label}
                    </p>
                    <h3 className="now-item__title title">{item.title}</h3>
                    <p className="body">{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" id={section("personal").id} aria-labelledby={section("personal").h}>
          <div className="wrap">
            <SectionHeader index={section("personal").n} eyebrow={section("personal").label} title={personal.title} id={section("personal").h} />
            <div className="personal">
              <div>
                <Reveal as="p" className="personal__lead body-l">
                  {personal.lead}
                </Reveal>
                <Reveal as="p" className="personal__text body" delay={120}>
                  {personal.text}
                </Reveal>
                <ul className="interests">
                  {personal.interests.map((item, i) => (
                    <Reveal as="li" key={item} delay={180 + i * 80}>
                      <span className="interests__n">{String(i + 1).padStart(2, "0")}</span>
                      <span className="interests__t">{item}</span>
                    </Reveal>
                  ))}
                </ul>
                <Reveal className="personal__links" delay={300}>
                  <TextLink tone="signal" href={site.links.discord} target="_blank" rel="noopener noreferrer">
                    Discord ↗
                  </TextLink>
                  <TextLink tone="signal" href={site.links.spotify} target="_blank" rel="noopener noreferrer">
                    Spotify ↗
                  </TextLink>
                </Reveal>
              </div>
              <Reveal delay={150}>
                <DiscordCard fallbackName={site.name} profileUrl={site.links.discord} />
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section" id={section("contact").id} aria-label={section("contact").label}>
          <div className="wrap contact">
            <ContactCTA
              lead={`${section("contact").n} / ${section("contact").label} · ${contact.lead}`}
              title={contact.title}
              href={`mailto:${site.email}`}
              links={[
                { label: "GitHub", href: site.links.github, external: true },
                { label: "Discord", href: site.links.discord, external: true },
                { label: "Spotify", href: site.links.spotify, external: true },
              ]}
            />
            <Reveal className="contact__mail" delay={300}>
              <CopyEmail email={site.email} />
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <span className="site-foot__note">
          © {site.footer.year} {site.name}
          <EasterEgg copy={easterEgg} />
        </span>
        <span>{site.footer.note}</span>
        <TextLink href={changelogPath(locale)}>{t.changelog.title}</TextLink>
        <LocalTime />
        <TextLink href="#top">{t.toTop}</TextLink>
      </footer>
    </DiscordProvider>
  );
}
