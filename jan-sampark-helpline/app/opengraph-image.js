// Link preview image (WhatsApp, Facebook, X) for every page.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Jan Sampark Helpline, East Singhbhum";

export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), "public", "logo.svg"));
  const src = `data:image/svg+xml;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: "0 64px",
        background: "linear-gradient(180deg,#183a33 0%,#2e5a3c 45%,#c9762c 85%,#f2b155 100%)", color: "#fff" }}>
        <img src={src} width={260} height={260} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>Jan Sampark Helpline</div>
          <div style={{ fontSize: 36, marginTop: 18, color: "#ffe2a8" }}>East Singhbhum · Jamshedpur</div>
          <div style={{ fontSize: 26, marginTop: 30, opacity: 0.92 }}>Complaints · Helpline numbers · Government schemes</div>
          <div style={{ fontSize: 28, marginTop: 22, color: "#ffe2a8" }}>An initiative by Kunal Mahato</div>
        </div>
      </div>
    ),
    size
  );
}
