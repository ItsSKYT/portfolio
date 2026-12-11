import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name} | ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Rendered once at build time (also required by the static export).
export const dynamic = "force-static";

// Colours are the Night theme tokens from design/tokens.json.
const C = { bg: "#07080c", ink: "#eef0f6", muted: "#9aa2b8", line: "#232838", signal: "#4f39f6" };

// The logo (see LogoMark.tsx), as an image because the renderer draws SVG best that way.
const lid = "M98 14C78 0 53 -3 33 6C13 15 3 35 8 55C11 66 18 73 28 76C22 66 21 54 27 43C37 25 66 12 98 14Z";
const eye = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="0 0 100 100"><g fill="${C.ink}"><path d="${lid}"/><path d="${lid}" transform="rotate(180 50 50)"/></g><circle cx="50" cy="50" r="20.5" fill="${C.signal}"/><circle cx="43.4" cy="42.6" r="6" fill="#fff"/></svg>`,
).toString("base64")}`;

export default async function Image() {
  const [display, mono] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-Bold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/GeistMono-Medium.ttf")),
  ]);

  // A 24px dot grid on the right, like the hero's sky.
  const dots = [];
  for (let y = 0; y < 10; y++) for (let x = 0; x < 13; x++) dots.push({ x: 840 + x * 24, y: 128 + y * 24 });

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 70px", background: C.bg, color: C.ink, position: "relative" }}>
        {dots.map((d, i) => (
          <div key={i} style={{ position: "absolute", left: d.x, top: d.y, width: 3, height: 3, borderRadius: 3, background: C.line }} />
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Geist Mono", fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: C.muted }}>
          <span>(Portfolio) / {site.realName}</span>
          <span>{site.footer.year}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 44, fontFamily: "Bricolage Grotesque", fontSize: 260, lineHeight: 0.8, letterSpacing: -14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={eye} width={216} height={216} alt="" />
            {site.name}
          </div>
          <div style={{ height: 2, background: C.line, marginTop: 48 }} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, fontFamily: "Geist Mono", fontSize: 28, color: C.muted }}>
            <span>{site.role}</span>
            <span>{site.location}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage Grotesque", data: display, style: "normal", weight: 700 },
        { name: "Geist Mono", data: mono, style: "normal", weight: 500 },
      ],
    },
  );
}
