import { ImageResponse } from "next/og";

export const alt = "VYRO MEDIA — Strategy. Creativity. Growth.";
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
          justifyContent: "space-between",
          padding: 72,
          background: "#0A0A0A",
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(124,58,237,0.55), transparent 45%), radial-gradient(circle at 10% 100%, rgba(124,58,237,0.35), transparent 40%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#7C3AED", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800 }}>
            V
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>VYRO MEDIA</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>WE BUILD BRANDS.</div>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -4, lineHeight: 1, color: "#A78BFA" }}>WE CREATE GROWTH.</div>
        </div>
        <div style={{ fontSize: 26, color: "#A1A1AA", letterSpacing: 6 }}>STRATEGY · CREATIVITY · GROWTH</div>
      </div>
    ),
    size,
  );
}
