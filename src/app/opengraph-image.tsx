import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "VYRO MEDIA — Strategy. Creativity. Growth.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/brand/vyro-logo.jpg"));
  const logoSrc = `data:image/jpeg;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: 72,
          background: "#000",
          backgroundImage: "radial-gradient(circle at 25% 50%, rgba(124,58,237,0.45), transparent 45%)",
          color: "white",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={440} height={440} style={{ borderRadius: 9999 }} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -3, lineHeight: 1.02 }}>WE BUILD BRANDS.</div>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -3, lineHeight: 1.02, color: "#A78BFA" }}>WE CREATE GROWTH.</div>
          <div style={{ marginTop: 32, fontSize: 24, color: "#A1A1AA", letterSpacing: 6 }}>DIGITAL MARKETING &amp; BRAND GROWTH AGENCY</div>
        </div>
      </div>
    ),
    size,
  );
}
