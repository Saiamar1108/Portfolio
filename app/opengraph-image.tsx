import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/config";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const portrait = await readFile(join(process.cwd(), "assets/og-portrait.jpg"));
const [gloock, anek] = await Promise.all(
  ["gloock", "anek-latin"].map((f) => readFile(join(process.cwd(), `node_modules/@fontsource/${f}/files/${f}-latin-400-normal.woff`))),
);
const src = `data:image/jpeg;base64,${portrait.toString("base64")}`;

// the colours of the hero (globals.css)
const [GROUND, FG] = ["#161618", "#f4f5f7"];

export default function OpengraphImage() {
  const [first, last] = [site.name.slice(0, site.name.lastIndexOf(" ")), site.name.split(" ").at(-1)];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: GROUND, color: FG, fontFamily: "Anek" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: 64 }}>
          <div style={{ fontFamily: "Gloock", fontSize: 126, lineHeight: 1, letterSpacing: -2.5 }}>{first}</div>
          <div style={{ fontFamily: "Gloock", fontSize: 112, lineHeight: 1, letterSpacing: -2.2 }}>{last}</div>
          <div style={{ marginTop: 36, fontSize: 32, lineHeight: 1.35 }}>{site.tagline}</div>
        </div>
        <div style={{ width: 473, height: 630, display: "flex", position: "relative" }}>
          <img src={src} width={473} height={631} alt="" />
          <div style={{ position: "absolute", left: 0, top: 0, width: 110, height: 631, background: `linear-gradient(to right, ${GROUND}, rgba(22,22,24,0))` }} />
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anek", data: anek }, { name: "Gloock", data: gloock }] },
  );
}
