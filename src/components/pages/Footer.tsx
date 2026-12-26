import { Rise } from "@/components/niebo/Rise";
import { EasterEgg, LocalTime, LogoMark } from "@/components/skyt";
import { content } from "@/content";
import { changelogPath, ui, type Locale } from "@/content/ui";
import { WORDMARK } from "./Header";

export function Footer({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const { site, easterEgg } = content[locale];
  const out = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <footer className="foot">
      <div aria-hidden="true">
        <Rise as="p" className="foot__word" text={WORDMARK} letters />
      </div>
      <div className="foot__cols">
        <p className="foot__me">
          <LogoMark />
          <span>
            © {site.footer.year} {site.name}
            <EasterEgg copy={easterEgg} />
          </span>
        </p>
        <p className="foot__note">
          <i aria-hidden="true">{"{"}</i>
          <span>{site.footer.note}</span>
          <i aria-hidden="true">{"}"}</i>
        </p>
        <p className="foot__time">
          <LocalTime />
        </p>
      </div>
      <nav className="foot__links" aria-label={t.links}>
        <a href={changelogPath(locale)}>{t.changelog.title}</a>
        <a href={site.links.github} {...out}>
          GitHub
        </a>
        <a href={site.links.discord} {...out}>
          Discord
        </a>
        <a href={site.links.spotify} {...out}>
          Spotify
        </a>
        <a href="#top">{t.toTop}</a>
      </nav>
    </footer>
  );
}
