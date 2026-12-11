import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Intro, ScrollProgress, SmoothScroll } from "@/components/skyt";
import { content } from "@/content";
import { homePath, type Locale } from "@/content/ui";
import { body, display, mono } from "@/app/fonts";
import { LocaleProvider } from "@/lib/locale";
import "lenis/dist/lenis.css";
import "@/styles/tokens.css";
import "@/styles/skyt.css";
import "@/styles/discord.css";
import "@/styles/fx.css";
import "@/styles/features.css";
import "@/app/globals.css";
import "@/styles/project.css";

export function siteMetadata(locale: Locale): Metadata {
  const { site } = content[locale];
  const title = `${site.name} | ${site.role}`;
  // Set by hand: opengraph-image.tsx sits above both root layouts, so Next does not attach it.
  const images = [{ url: "/opengraph-image?v=2", width: 1200, height: 630, alt: title }];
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
    { media: "(prefers-color-scheme: dark)", color: "#07080c" },
    { media: "(prefers-color-scheme: light)", color: "#f4f1ea" },
  ],
};

// Before first paint: restore the saved theme, and queue the intro once per tab session
// (with a failsafe so a broken bundle can never leave the page covered).
const bootScript = `try{var d=document.documentElement,t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t;if(!sessionStorage.getItem("skyt-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("is-intro");setTimeout(function(){d.classList.remove("is-intro")},6000)}}catch(e){}`;

// Without JavaScript, entrance animations would leave content hidden: show everything instead.
const noScriptCss = `.sk-reveal,.sk-split__unit,.sk-cycle__word:first-child,.sk-tl__item,.sk-cta__link,.sk-cta__links li,.sk-section-head__eyebrow{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important}.sk-section-head__rule,.sk-tl__dot{transform:none!important}.sk-intro{display:none!important}`;

/** <html> and everything every page shares. Each language has its own root layout so that <html lang> is right. */
export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { site } = content[locale];
  return (
    <html lang={locale} data-theme="dark" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{noScriptCss}</style>
        </noscript>
      </head>
      <body id="top">
        <LocaleProvider locale={locale}>
          <Intro name={site.name} year={site.footer.year} />
          <SmoothScroll />
          <ScrollProgress />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
