import { ImageResponse } from "next/og";

// The picture shown when an IdeaHub link is shared (WhatsApp, Discord, LinkedIn…).
// Generated once at build time from this code: no image file to maintain.

export const alt = "IdeaHub: propose, vote and discuss ideas with the CSCC community";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700 }}>💡 IdeaHub</div>
        <div style={{ fontSize: 44, marginTop: 24, opacity: 0.9 }}>
          Propose, vote and discuss ideas with the CSCC community.
        </div>
      </div>
    ),
    size,
  );
}
