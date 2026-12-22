import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name} | ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function Image() {
  const [black, bold, block] = await Promise.all(["fonts/Anybody-Black.ttf", "fonts/Anybody-Bold.ttf", "og-block.png"].map((f) => readFile(join(process.cwd(), "assets", f))));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#16185a", color: "#fff", fontFamily: "Bold" }}>
        <img src={`data:image/png;base64,${block.toString("base64")}`} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 0 58px 62px", width: 520 }}>
          <span style={{ fontFamily: "Black", fontSize: 104, lineHeight: 1 }}>{site.name}</span>
          <span style={{ marginTop: 14, fontSize: 34, lineHeight: 1.2 }}>{site.role}</span>
          <span style={{ marginTop: 10, fontSize: 24, color: "#ffd27a" }}>{new URL(site.url).host}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Black", data: black, style: "normal", weight: 900 },
        { name: "Bold", data: bold, style: "normal", weight: 700 },
      ],
    },
  );
}
