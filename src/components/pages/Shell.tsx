import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { content } from "@/content";
import { homePath, type Locale } from "@/content/ui";
import { sans, serif } from "@/app/fonts";
import { LocaleProvider } from "@/lib/locale";
import { bootScript } from "@/lib/boot";
import { cx } from "@/lib/cx";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/ui.css";
import "@/styles/ask.css";
import "@/styles/discord.css";
import "@/styles/home.css";
import "@/styles/pages.css";
import "@/styles/motion.css";

export function siteMetadata(locale: Locale): Metadata {
  const { site } = content[locale];
  const title = `${site.name} | ${site.role}`;
  // Set by hand: opengraph-image.tsx sits above both root layouts, so Next does not attach it.
  const images = [{ url: "/opengraph-image?v=4", width: 1200, height: 630, alt: title }];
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0d13" },
  ],
};

/** <html> and everything every page shares. Each language has its own root layout so that <html lang> is right. */
export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} data-theme="light" className={cx(serif.variable, sans.variable)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body id="top">
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
