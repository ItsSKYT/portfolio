import { ui, type Locale } from "@/content/ui";

/** Nav link to the same page in the other language. */
export function LangLink({ locale, href }: { locale: Locale; href: string }) {
  const t = ui[locale].otherLang;
  return (
    <a className="lang-link" href={href} hrefLang={locale === "pl" ? "en" : "pl"} lang={locale === "pl" ? "en" : "pl"} aria-label={t.label} title={t.label}>
      {t.short}
    </a>
  );
}
