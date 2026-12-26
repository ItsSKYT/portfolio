import { AskDialog, AskDock } from "@/components/niebo/Ask";
import { Menu } from "@/components/niebo/Menu";
import { Scroll } from "@/components/niebo/Scroll";
import { Pic } from "@/components/niebo/Pic";
import { Tilt } from "@/components/niebo/Tilt";
import { LogoMark, Toaster } from "@/components/skyt";
import { content } from "@/content";
import { projectPages } from "@/content/projects";
import { changelogPath, homePath, projectPath, ui, type Locale } from "@/content/ui";

export const WORDMARK = "skyt.dev";

/** Skip link, top bar with the menu, the ask bar at the bottom and the scroll: the same on every page. */
export function Header({ locale, otherHref, home, lost }: { locale: Locale; otherHref: string; home?: boolean; lost?: boolean }) {
  const t = ui[locale];
  const { site, sections } = content[locale];
  const base = home ? "" : homePath(locale);
  const label = (key: string) => sections.find((s) => s.key === key)!;
  const links = [{ label: t.menu.home, href: home ? "#top" : homePath(locale) }, ...["about", "projects", "services", "experience", "personal", "contact"].map((k) => ({ label: label(k).label, href: `${base}#${label(k).id}` }))];
  const small = [
    ...projectPages.map((p) => ({ label: p.title, href: projectPath(locale, p.slug) })),
    { label: t.changelog.title, href: changelogPath(locale) },
    { label: t.otherLang.label, href: otherHref, lang: locale === "pl" ? "en" : "pl" },
  ];
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <Scroll />
      <Tilt />
      <span className="climb" aria-hidden="true">
        <Pic name="balloon-riffle" />
      </span>
      <Toaster />
      <AskDialog />
      <header className="top">
        <a className="top__brand" href={home ? "#top" : homePath(locale)} aria-label={site.name}>
          <LogoMark />
          <span>{WORDMARK}</span>
        </a>
        <Menu links={links} small={small} />
      </header>
      {!lost && <AskDock />}
    </>
  );
}
