/* eslint-disable @next/next/no-img-element -- static files, no image optimizer (static export) */
import { DiscordCard } from "@/components/discord/DiscordCard";
import { DiscordProvider } from "@/components/discord/DiscordProvider";
import { HeroPanel } from "@/components/discord/HeroPanel";
import { GitHubActivity } from "@/components/github/GitHubActivity";
import { AskBar } from "@/components/niebo/Ask";
import { Tryout } from "@/components/demo/Tryout";
import type { DemoSlug } from "@/components/demo/Demo";
import { Depth } from "@/components/niebo/Depth";
import { Dog } from "@/components/niebo/Dog";
import { Flight } from "@/components/niebo/Flight";
import { Numbers } from "@/components/niebo/Numbers";
import { Offers } from "@/components/niebo/Offers";
import { Pic, SkyPic } from "@/components/niebo/Pic";
import { ProjectPic } from "@/components/niebo/ProjectPic";
import { Releases } from "@/components/niebo/Releases";
import { Rise } from "@/components/niebo/Rise";
import { Stories, type Story } from "@/components/niebo/Stories";
import { TechIcon } from "@/components/niebo/Tech";
import { Toolbox, type Use } from "@/components/niebo/Toolbox";
import { Statement } from "@/components/niebo/Statement";
import { Steps, type Step } from "@/components/niebo/Steps";
import { Arrive, Turns } from "@/components/niebo/Words";
import { Footer } from "@/components/pages/Footer";
import { Header } from "@/components/pages/Header";
import { Button, CopyEmail, TextLink } from "@/components/skyt";
import { content } from "@/content";
import { play } from "@/content/play";
import { getProject, projectPages } from "@/content/projects";
import { homePath, projectPath, ui, type Locale } from "@/content/ui";
import { GITHUB_REFRESH_S, readGitHub } from "@/lib/github";

const DRIVES = ["SFTP", "WebDAV", "FTP", "S3", "SMB", "Google Drive", "OneDrive", "Dropbox"];
const out = { target: "_blank", rel: "noopener noreferrer" };

export async function Home({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const y = play[locale];
  const { site, sections, hero, about, services, projects, skills, experience, now, personal, contact, home } = content[locale];
  const other: Locale = locale === "pl" ? "en" : "pl";
  const id = (key: string) => sections.find((s) => s.key === key)!.id;
  const github = await readGitHub(site.github, { next: { revalidate: GITHUB_REFRESH_S } });
  const [xdrives, ...fresh] = projects.others;
  const anime = projects.lead;
  const steps: Step[] = experience.years.flatMap((x) => x.stops).flatMap((s) => s.entries.map((e) => ({ ...e, date: s.date, href: projectPath(locale, e.slug) })));
  const surf = getProject("anime-surf")!;
  const tries = projectPages.map((p) => ({ slug: p.slug as DemoSlug, title: p.title }));
  const stories: Story[] = [...projectPages.slice(1), projectPages[0]].map((p) => {
    const twist = p.copy[locale].story?.twist;
    return { slug: p.slug, name: p.title, ...(twist ?? y.way.surf), href: `${projectPath(locale, p.slug)}${twist ? "#pj-story" : ""}` };
  });
  const uses: Record<string, Use> = {};
  for (const tool of skills.groups.flatMap((g) => g.items)) {
    const made = [projects.lead, ...projects.others].filter((p) => p.stack.includes(tool) || getProject(p.slug!)!.stack.includes(tool));
    const offers = services.items.filter((s) => s.tags.includes(tool));
    if (made.length) uses[tool] = { label: skills.words.made, links: made.map((p) => ({ label: p.title, href: projectPath(locale, p.slug!) })) };
    else if (offers.length) uses[tool] = { label: skills.words.offer, links: offers.map((s) => ({ label: s.title, href: `#${id("services")}` })) };
  }

  return (
    <>
      <Header locale={locale} otherHref={homePath(other)} home />

      <main id="main">
        <section className="hero" aria-labelledby="hello">
          <div className="sky hero__sky" data-scene="" data-leave="">
            <span className="stars" aria-hidden="true" />
            <Depth className="hero__clouds">
              <div className="depth__far">
                <SkyPic name="puffa" className="hero__c1" drift={0.22} />
                <SkyPic name="puffc" className="hero__c2" drift={0.3} />
                <SkyPic name="bank" className="hero__c3" drift={0.12} />
              </div>
              <div className="depth__near">
                <Pic name="balloon-oxytone" className="hero__b1" drift={-0.1} />
                <Pic name="balloon-riffle" className="hero__b2" drift={-0.05} />
              </div>
              <div className="depth__front">
                <SkyPic name="puffb" className="hero__c4" drift={0.05} />
              </div>
            </Depth>
            <div className="hero__text">
              <h1 id="hello" className="display-xl">
                <Arrive text={hero.hello} />
              </h1>
              <p className="lead hero__lead">
                <Turns lines={hero.words.map((w) => `${hero.lead} ${w}`)} label={`${hero.lead} ${hero.srLead}`} />
              </p>
              <AskBar />
            </div>
          </div>
          <div className="offer" data-scene="">
            <Flight className="offer__flight" box={[1000, 620]} d="M-40 70C120 10 250 60 262 170S120 300 96 196 330 40 560 96s330 250 210 330-300-30-210-130 330-90 520 40" />
            <div className="offer__text">
              <Rise className="display-l" text={`${contact.lead.split(". ")[0]}.`} />
              <p className="lead" data-in="up" data-late="1">{contact.lead.split(". ").slice(1).join(". ")}</p>
              <Button variant="gold" size="lg" href={`#${id("contact")}`}>
                {home.writeToMe}
              </Button>
            </div>
          </div>
        </section>

        <section id={id("about")} className="wrap about" aria-label={sections[0].label}>
          <Statement text={about.statement} things={about.things} />
          <div className="about__more">
            <p className="lead" data-in="up">
              {about.text}
            </p>
            <dl className="stats">
              {about.stats.map((s, i) => (
                <div key={s.label} data-in="pop" data-late={i}>
                  <dt>{s.label}</dt>
                  <dd data-num="">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id={id("projects")} className="wrap projects" aria-labelledby="projects-title">
          <Rise id="projects-title" className="display-l center" text={projects.title} />

          <div className="cards">
            {fresh.map((p) => (
              <article key={p.slug} className={`soft card card--${p.slug}`} data-in="stand" data-scene="" data-tilt="3">
                <div className="card__text">
                  <p className="badge">{t.fresh}</p>
                  <h3 className="heading">
                    {p.title}.
                    <span>{p.role}.</span>
                  </h3>
                  <p className="body-l">{p.description}</p>
                  <p className="card__go">
                    <Button href={projectPath(locale, p.slug!)}>{t.more}</Button>
                    <TextLink tone="dotted" href={`https://github.com/${getProject(p.slug!)!.repo}`} {...out}>
                      GitHub
                    </TextLink>
                  </p>
                </div>
                <a className="card__pic" href={projectPath(locale, p.slug!)} tabIndex={-1} aria-hidden="true">
                  <ProjectPic slug={p.slug!} drift={-0.06} />
                </a>
              </article>
            ))}
          </div>

          <article className="row">
            <a className="tile tile--surf sky" href={projectPath(locale, anime.slug!)} tabIndex={-1} aria-hidden="true" data-in="left" data-scene="" data-tilt="5">
              <span className="tile__shot">
                <img src={surf.image![locale].src} width={1440} height={900} alt="" loading="lazy" decoding="async" />
              </span>
              <ProjectPic slug="anime-surf" drift={-0.05} />
              <SkyPic name="dock" className="tile__dock" />
            </a>
            <div className="row__text" data-in="right">
              <h3 className="heading">{anime.title}</h3>
              <p className="row__role">{anime.role}</p>
              <p className="body-l">{anime.description}</p>
              <dl className="facts">
                {anime.facts!.map((f, i) => (
                  <div key={f.label} data-in="up" data-late={i}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              <TextLink href={projectPath(locale, anime.slug!)}>
                {t.more}
                <span className="sk-sr">: {anime.title}</span>
              </TextLink>
            </div>
          </article>

          <article className="row row--turn">
            <a className="tile tile--drives" href={projectPath(locale, xdrives.slug!)} tabIndex={-1} aria-hidden="true" data-in="right" data-scene="" data-tilt="5">
              <span className="stars" />
              <Pic name="drive-night" className="thing thing--xdrives" drift={-0.05} />
              {DRIVES.map((d, i) => (
                <span key={d} className={`chip chip--${i}`}>
                  <b>{"SWFAMGOD"[i]}:</b> {d}
                </span>
              ))}
            </a>
            <div className="row__text" data-in="left">
              <h3 className="heading">{xdrives.title}</h3>
              <p className="row__role">{xdrives.role}</p>
              <p className="body-l">{xdrives.description}</p>
              <TextLink href={projectPath(locale, xdrives.slug!)}>
                {t.more}
                <span className="sk-sr">: {xdrives.title}</span>
              </TextLink>
            </div>
          </article>
        </section>

        <section id="try" className="wrap tryout" aria-labelledby="try-title">
          <header className="center">
            <Rise id="try-title" className="display-l" text={y.title} />
            <p className="lead" data-in="up">
              {y.lead}
            </p>
          </header>
          <div data-in="grow">
            <Tryout t={y} items={tries} />
          </div>
        </section>

        <Numbers lines={y.numbers} />

        <section className="stories" aria-labelledby="way-title">
          <header className="center wrap">
            <Rise id="way-title" className="display-l" text={y.way.title} />
            <p className="lead" data-in="up">
              {y.way.lead}
            </p>
          </header>
          <Stories items={stories} more={y.way.more} label={y.way.hint} />
        </section>

        <section id={id("services")} className="wrap services" aria-labelledby="services-title">
          <header className="center">
            <Rise id="services-title" className="display-l" text={services.title} />
            <p className="lead" data-in="up">
              {services.kicker}
            </p>
          </header>
          <Offers items={services.items} locale={locale} />
        </section>

        <section id={id("skills")} className="wrap skills" aria-labelledby="skills-title">
          <header className="center">
            <Rise id="skills-title" className="display-l" text={skills.title} />
            <p className="lead" data-in="up">
              {skills.lead}
            </p>
          </header>
          <div className="sky skills__sky" data-scene="">
            <span className="stars" aria-hidden="true" />
            <div aria-hidden="true">
              <SkyPic name="bank" className="skills__c1" drift={-0.04} />
              <SkyPic name="puffb" className="skills__c2" drift={-0.09} />
            </div>
            <Toolbox groups={skills.groups} uses={uses} words={skills.words} first="Next.js" />
          </div>
        </section>

        <section id={id("experience")} className="wrap" aria-labelledby="steps-title">
          <header className="center">
            <Rise id="steps-title" className="display-l" text={experience.title} />
            <p className="lead" data-in="up">
              {experience.lead}
            </p>
          </header>
          <Steps steps={steps} more={t.more} />
        </section>

        <section id={id("now")} className="wrap now" aria-labelledby="now-title">
          <header className="center">
            <Rise id="now-title" className="display-l" text={now.title} />
            <p className="lead" data-in="up">
              {now.lead}
            </p>
          </header>
          <ul className="now__list" data-scene="">
            {now.items.map((n, i) => (
              <li key={n.title} className="soft" data-in={(["left", "up", "right"] as const)[i % 3]} data-tilt="5">
                <div className={`now__pic now__pic--${i}`} aria-hidden="true">
                  {i === 0 && (
                    <>
                      <span className="now__board">
                        <ProjectPic slug="anime-surf" />
                      </span>
                      <SkyPic name="dock" className="now__wave" />
                    </>
                  )}
                  {i === 1 && ["React", "Next.js", "Node.js"].map((x) => <TechIcon key={x} name={x} />)}
                  {i === 2 && <Pic name="plane-c" />}
                </div>
                <p className="now__label">{n.label}</p>
                <h3 className="title">{n.title}</h3>
                <p>{n.text}</p>
              </li>
            ))}
          </ul>
          {await Releases({ locale, title: y.fresh.title, all: y.fresh.all })}
        </section>

        <section id={id("personal")} className="wrap free" aria-labelledby="free-title">
          <div className="sky walk" data-scene="" data-in="grow">
            <span className="stars" aria-hidden="true" />
            <Depth>
              <div className="depth__far">
                <SkyPic name="puffa" className="walk__c1" drift={0.05} />
                <SkyPic name="bank" className="walk__c2" drift={0.03} />
              </div>
            </Depth>
            <div className="walk__text">
              <Rise id="free-title" className="display-l" text={personal.title} />
              <p className="lead" data-in="up">
                {personal.lead}
              </p>
              <p className="walk__say" data-in="up" data-late="1">{personal.text}</p>
            </div>
            <Dog label={personal.interests[2]} />
            <Depth>
              <div className="depth__front">
                <SkyPic name="puffb" className="walk__c3" />
                <SkyPic name="puffb" className="walk__c4" />
              </div>
            </Depth>
          </div>
          <DiscordProvider userId={site.discordId}>
            <div className="desk">
              <div className="desk__left">
                <div className="lift" data-in="left">
                  <DiscordCard fallbackName={site.name} profileUrl={site.links.discord} />
                </div>
                <div className="lift desk__now" data-in="left">
                  <HeroPanel project={{ name: anime.title, href: surf.visit! }} availability={site.availability} discordHref={site.links.discord} />
                </div>
              </div>
              <div className="lift desk__right" data-in="right">
                <GitHubActivity user={site.github} initial={github} />
              </div>
            </div>
          </DiscordProvider>
        </section>

        <section id={id("contact")} className="contact" aria-labelledby="contact-title">
          <div className="contact__sky" data-scene="">
            <div aria-hidden="true">
              <Pic name="puffa-dusk" className="contact__c1" drift={0.1} />
              <Pic name="puffb-dusk" className="contact__c2" drift={0.05} />
              <Pic name="bank-dusk" className="contact__c3" drift={0.03} />
            </div>
            <Flight className="contact__flight" pic="plane-c" from={0.9} to={0.3} box={[1000, 560]} d="M-60 330C60 380 170 330 190 230S110 90 60 170 180 350 330 190 620 10 760 60s200 120 330 40" />
            <div className="contact__text">
              <Rise id="contact-title" className="display-xl" text={contact.title} letters />
              <p className="lead" data-in="up">
                {contact.lead}
              </p>
              <div data-in="up">
                <CopyEmail email={site.email} />
              </div>
              <p className="contact__go" data-in="up">
                <Button size="lg" href={`mailto:${site.email}`}>
                  {home.writeToMe}
                </Button>
                <Button size="lg" variant="quiet" href={site.links.discord} {...out}>
                  Discord
                </Button>
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </>
  );
}
