// Citizen login for the website: phone number + one-time code sent on WhatsApp.
import crypto from "node:crypto";

export const COOKIE = "citizen";
const MAX_AGE_S = 30 * 24 * 3600;

/** "98xxxxxxxx", "+91 98xxx xxxxx", "098..." -> "9198xxxxxxxx". Returns null if not a valid Indian mobile. */
export function normalizePhone(input) {
  const d = String(input || "").replace(/\D/g, "").replace(/^0+/, "");
  const ten = d.length === 12 && d.startsWith("91") ? d.slice(2) : d;
  return /^[6-9]\d{9}$/.test(ten) ? `91${ten}` : null;
}

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === "production" && process.env.DATABASE_URL) {
    throw new Error("SESSION_SECRET must be set");
  }
  return s || "dev-only-secret";
}

const sign = (v) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");

export function makeToken(phone) {
  const v = `${phone}.${Math.floor(Date.now() / 1000) + MAX_AGE_S}`;
  return `${v}.${sign(v)}`;
}

export function readToken(token) {
  const [phone, exp, sig] = String(token || "").split(".");
  if (!phone || !exp || !sig) return null;
  const expected = sign(`${phone}.${exp}`);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  if (Number(exp) < Date.now() / 1000) return null;
  return phone;
}

export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE_S };
