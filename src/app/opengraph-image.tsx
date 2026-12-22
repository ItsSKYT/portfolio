import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name} | ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function Image() {
  const [text, glass] = await Promise.all(["fonts/Geologica-Medium.ttf", "og-glass.png"].map((f) => readFile(join(process.cwd(), "assets", f))));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#07080c", color: "#eef0f6", fontFamily: "Geologica" }}>
        <img src={`data:image/png;base64,${glass.toString("base64")}`} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", width: "100%", padding: "0 56px 44px", fontSize: 30 }}>
          <span>{site.role}</span>
          <span>{new URL(site.url).host}</span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Geologica", data: text, style: "normal", weight: 500 }] },
  );
}
