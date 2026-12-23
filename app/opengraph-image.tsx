import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/config";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const portrait = await readFile(join(process.cwd(), "assets/og-portrait.jpg"));
const src = `data:image/jpeg;base64,${portrait.toString("base64")}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0a0a0a", color: "#f2f1ed" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72 }}>
          <div style={{ fontSize: 18, letterSpacing: 3, color: "#a3a39e", textTransform: "uppercase" }}>
            {site.location}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -3 }}>Sai Amar</div>
            <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -3, color: "#a3a39e" }}>Chaitanya</div>
            <div style={{ marginTop: 32, fontSize: 22, letterSpacing: 4, textTransform: "uppercase" }}>{site.role}</div>
          </div>
          <div style={{ fontSize: 20, color: "#a3a39e" }}>{new URL(site.url).host}</div>
        </div>
        <img src={src} width={473} height={630} alt="" style={{ objectFit: "cover" }} />
      </div>
    ),
    { ...size },
  );
}
