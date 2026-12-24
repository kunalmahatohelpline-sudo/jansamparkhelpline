// The public web address: PUBLIC_URL when set (e.g. https://kunalmahato.com), else the address the request came to.
import { headers } from "next/headers";

export async function siteUrl() {
  const fixed = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
  if (fixed) return fixed;
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
