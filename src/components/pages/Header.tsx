import { LiftDisplay, type LiftItem } from "@/components/block/Lift";
import { Button, CommandPalette, LangLink, LogoMark, PaletteButton, ThemeToggle, Toaster } from "@/components/skyt";
import { content } from "@/content";
import { getProject, projectPages } from "@/content/projects";
import { changelogPath, homePath, projectPath, ui, type Locale } from "@/content/ui";

/** Skip link, top bar, command palette and toasts: the same on every page. */
export function Header({ locale, otherHref, lift, home }: { locale: Locale; otherHref: string; lift?: LiftItem[]; home?: boolean }) {
  const t = ui[locale];
  const { site, sections, home: copy } = content[locale];
  const base = home ? "" : homePath(locale);
  const id = (key: string) => sections.find((s) => s.key === key)?.id ?? "";
  const pages = [...projectPages.map((p) => ({ label: p.title, href: projectPath(locale, p.slug) })), { label: t.changelog.title, href: changelogPath(locale) }];
  const links = [
    { label: "GitHub", href: site.links.github },
    { label: "Discord", href: site.links.discord },
    { label: "Spotify", href: site.links.spotify },
    { label: "anime.surf", href: getProject("anime-surf")?.visit ?? site.url },
  ];
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <CommandPalette sections={sections} base={base} email={site.email} links={links} pages={pages} langHref={otherHref} />
      <Toaster />
      <header className="top">
        <a className="top__brand" href={home ? "#top" : homePath(locale)} aria-label={site.name}>
          <LogoMark />
          <span>{site.name}</span>
        </a>
        {lift && <LiftDisplay items={lift} />}
        <nav className="top__nav" aria-label={t.navLabel}>
          <a href={`${base}#${id("projects")}`}>{sections.find((s) => s.key === "projects")?.label}</a>
          <a href={`${base}#${id("skills")}`}>{sections.find((s) => s.key === "skills")?.label}</a>
          <a href={changelogPath(locale)}>{t.changelog.title}</a>
        </nav>
        <div className="top__tools">
          <LangLink locale={locale} href={otherHref} />
          <ThemeToggle />
          <PaletteButton />
          <Button size="sm" className="top__write" href={`${base}#${id("contact")}`}>
            {copy.write}
          </Button>
        </div>
      </header>
    </>
  );
}
