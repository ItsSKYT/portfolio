import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/skyt";
import { content } from "@/content";
import { homePath, type Locale } from "@/content/ui";
import { face } from "@/app/fonts";
import { LocaleProvider } from "@/lib/locale";
import { bootScript } from "@/lib/boot";
import "lenis/dist/lenis.css";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/ui.css";
import "@/styles/discord.css";
import "@/styles/glass.css";
import "@/styles/pages.css";

export function siteMetadata(locale: Locale): Metadata {
  const { site } = content[locale];
  const title = `${site.name} | ${site.role}`;
  // Set by hand: opengraph-image.tsx sits above both root layouts, so Next does not attach it.
  const images = [{ url: "/opengraph-image?v=3", width: 1200, height: 630, alt: title }];
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${site.name}` },
    description: site.description,
    applicationName: site.name,
    authors: [{ name: site.name }],
    keywords: ["portfolio", site.name, site.role, "Next.js", "React", "TypeScript", "Rust", "web developer"],
    alternates: { canonical: homePath(locale), languages: { pl: homePath("pl"), en: homePath("en"), "x-default": homePath("en") } },
    openGraph: { type: "website", locale: locale === "pl" ? "pl_PL" : "en_GB", url: homePath(locale), siteName: site.name, title, description: site.description, images },
    twitter: { card: "summary_large_image", title, description: site.description, images },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#070709",
};

const noScriptCss = `.sk-reveal,.sk-split__unit,.sk-cycle__word:first-child{opacity:1!important;transform:none!important}`;

/** <html> and everything every page shares. Each language has its own root layout so that <html lang> is right. */
export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} data-theme="dark" className={face.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{noScriptCss}</style>
        </noscript>
      </head>
      <body id="top">
        <LocaleProvider locale={locale}>
          <SmoothScroll />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
