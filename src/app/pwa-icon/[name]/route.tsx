import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const syne = readFile(join(process.cwd(), "assets/Syne-ExtraBold.ttf"));

const SPECS: Record<string, { size: number; maskable: boolean }> = {
  "192.png": { size: 192, maskable: false },
  "512.png": { size: 512, maskable: false },
  "maskable-512.png": { size: 512, maskable: true },
  "apple-180.png": { size: 180, maskable: true },
};

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const spec = SPECS[name];
  if (!spec) return new Response("Not found", { status: 404 });
  const { size, maskable } = spec;
  // Maskable/full-bleed icons keep the glyph inside the central safe zone (about 60%).
  const glyph = Math.round(size * (maskable ? 0.52 : 0.62));
  const radius = maskable ? 0 : Math.round(size * 0.22);
  // Dot sits relative to the glyph so it is identical across variants.
  const dot = Math.round(glyph * 0.16);
  const dotRight = Math.round(size / 2 - glyph * 0.5 - dot * 0.6);
  const dotBottom = Math.round(size / 2 - glyph * 0.5 - dot * 0.2);
  const fontData = await syne;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#3448FF",
          borderRadius: radius,
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "Syne",
            fontSize: glyph,
            fontWeight: 800,
            color: "#F3EEFF",
            lineHeight: 1,
            marginTop: -Math.round(glyph * 0.04),
          }}
        >
          R
        </div>
        <div
          style={{
            position: "absolute",
            width: dot,
            height: dot,
            borderRadius: 999,
            background: "#FF6F91",
            right: dotRight,
            bottom: dotBottom,
          }}
        />
      </div>
    ),
    { width: size, height: size, fonts: [{ name: "Syne", data: fontData, weight: 800, style: "normal" }] },
  );
}
