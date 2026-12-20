import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const syne = readFile(join(process.cwd(), "assets/Syne-ExtraBold.ttf"));

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS rounds the corners itself, so this is full-bleed.
export default async function AppleIcon() {
  const fontData = await syne;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#3448FF" }}>
        <div style={{ display: "flex", fontFamily: "Syne", fontSize: 100, fontWeight: 800, color: "#F3EEFF", lineHeight: 1 }}>R</div>
        <div style={{ position: "absolute", width: 16, height: 16, borderRadius: 999, background: "#FF6F91", right: 38, bottom: 42 }} />
      </div>
    ),
    { ...size, fonts: [{ name: "Syne", data: fontData, weight: 800, style: "normal" }] },
  );
}
