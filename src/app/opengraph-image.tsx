import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hero, site } from "@/content/site";

export const alt = `${site.name} | ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function Image() {
  const [serif, sans, sky] = await Promise.all(["fonts/STIXTwoText-Regular.ttf", "fonts/HostGrotesk-Regular.ttf", "og-niebo.jpg"].map((f) => readFile(join(process.cwd(), "assets", f))));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: "#0b0e22", fontFamily: "Host" }}>
        <img src={`data:image/jpeg;base64,${sky.toString("base64")}`} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", paddingTop: 128 }}>
          <span style={{ fontFamily: "Stix", fontSize: 112, letterSpacing: -5 }}>{hero.hello}</span>
          <span style={{ marginTop: 10, fontSize: 34, letterSpacing: -0.6, color: "#454c63" }}>{`${site.role}, ${new URL(site.url).host}`}</span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Stix", data: serif, style: "normal", weight: 400 }, { name: "Host", data: sans, style: "normal", weight: 400 }] },
  );
}
