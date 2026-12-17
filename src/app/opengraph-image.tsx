import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The picture shown when an IdeaHub link is shared (WhatsApp, Discord, LinkedIn…).
// Generated once at build time from this code: no image file to maintain.

export const alt = "IdeaHub: propose, vote and discuss ideas with the CSCC community";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/cscc-logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(135deg, #ffffff 0%, #e0f0fb 100%)",
          color: "#0b1220",
          borderTop: "16px solid #4b95d1",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
          <div style={{ display: "flex", fontSize: 110, fontWeight: 800, letterSpacing: -3 }}>
            Idea<span style={{ color: "#1d6fb8" }}>Hub</span>
          </div>
          <div style={{ fontSize: 44, marginTop: 20, color: "#334155" }}>
            Share it. Vote it. Build it. Ideas from the CSCC community.
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> is required inside ImageResponse */}
        <img src={logoSrc} width={300} height={312} alt="" />
      </div>
    ),
    size,
  );
}
