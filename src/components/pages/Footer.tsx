import { EasterEgg, LocalTime, TextLink } from "@/components/skyt";
import { content } from "@/content";
import { changelogPath, ui, type Locale } from "@/content/ui";

export function Footer({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const { site, easterEgg } = content[locale];
  return (
    <footer className="foot">
      <span className="foot__name">
        © {site.footer.year} {site.name}
        <EasterEgg copy={easterEgg} />
      </span>
      <span>{site.footer.note}</span>
      <TextLink href={changelogPath(locale)}>{t.changelog.title}</TextLink>
      <LocalTime />
      <TextLink href="#top">{t.toTop}</TextLink>
    </footer>
  );
}
