// Staff (admin) login: username + password from DESK_USERS, kept in a signed cookie.
// The signature uses Web Crypto so the same code runs in middleware and in server actions.
export const STAFF_COOKIE = "staff";
export const STAFF_MAX_AGE_S = 12 * 3600;

export function staffUsers() {
  return Object.fromEntries(
    (process.env.DESK_USERS || "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.includes(":"))
      .map((pair) => {
        const i = pair.indexOf(":");
        return [pair.slice(0, i), pair.slice(i + 1)];
      })
  );
}

const enc = new TextEncoder();
const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function hmac(text) {
  const secret = process.env.SESSION_SECRET || "dev-only-secret";
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}

export async function makeStaffToken(user) {
  const v = `${encodeURIComponent(user)}.${Math.floor(Date.now() / 1000) + STAFF_MAX_AGE_S}`;
  return `${v}.${await hmac(v)}`;
}

/** Returns the user name, or null. A user removed from DESK_USERS is logged out. */
export async function readStaffToken(token) {
  const [u, exp, sig] = String(token || "").split(".");
  if (!u || !exp || !sig) return null;
  if ((await hmac(`${u}.${exp}`)) !== sig) return null;
  if (Number(exp) < Date.now() / 1000) return null;
  const user = decodeURIComponent(u);
  return staffUsers()[user] !== undefined ? user : null;
}

/** Constant-time-ish password check. */
export function checkPassword(user, pass) {
  const real = staffUsers()[user];
  if (real === undefined || typeof pass !== "string") return false;
  let diff = real.length ^ pass.length;
  for (let i = 0; i < Math.max(real.length, pass.length); i++) diff |= (real.charCodeAt(i) || 0) ^ (pass.charCodeAt(i) || 0);
  return diff === 0;
}
