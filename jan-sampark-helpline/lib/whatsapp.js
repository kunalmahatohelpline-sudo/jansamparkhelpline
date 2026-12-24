// Meta WhatsApp Cloud API: parse incoming webhooks, send replies, fetch media.
import crypto from "node:crypto";

const GRAPH = () => `https://graph.facebook.com/${process.env.WHATSAPP_GRAPH_VERSION || "v23.0"}`;

export function verifySignature(rawBody, header) {
  const secret = process.env.META_APP_SECRET;
  if (!secret) return true; // Not configured yet: allowed, with a warning at startup.
  if (!header?.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const got = header.slice(7);
  return got.length === expected.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

/** Turns a webhook payload into a flat list of incoming messages. */
export function parseWebhook(body) {
  const out = [];
  for (const entry of body?.entry || []) {
    for (const change of entry.changes || []) {
      const v = change.value || {};
      const names = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, c.profile?.name]));
      for (const m of v.messages || []) {
        const media = m.image || m.audio || m.video || m.document || m.sticker;
        let text = m.text?.body || media?.caption || "";
        if (m.type === "interactive") text = m.interactive?.button_reply?.id || m.interactive?.list_reply?.id || "";
        if (m.type === "button") text = m.button?.text || "";
        if (m.type === "location" && m.location) {
          const l = m.location;
          text = `[location] ${l.name || ""} ${l.address || ""} https://maps.google.com/?q=${l.latitude},${l.longitude}`.trim();
        }
        out.push({
          id: m.id,
          from: m.from,
          name: names[m.from] || null,
          type: m.type,
          text,
          mediaId: media?.id || null,
          mediaType: media?.mime_type || null,
        });
      }
    }
  }
  return out;
}

export async function sendText(to, body) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    console.log(`[whatsapp not configured] to ${to}:\n${body}`);
    return { ok: false, skipped: true };
  }
  const res = await fetch(`${GRAPH()}/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { body: body.slice(0, 4096), preview_url: false },
    }),
  });
  if (!res.ok) console.error("WhatsApp send failed", res.status, await res.text());
  return { ok: res.ok };
}

/** Downloads a media file sent by a citizen (Meta keeps it for about 30 days). */
export async function fetchMedia(mediaId) {
  const token = process.env.WHATSAPP_TOKEN;
  const meta = await fetch(`${GRAPH()}/${encodeURIComponent(mediaId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!meta.ok) return null;
  const { url, mime_type } = await meta.json();
  const file = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!file.ok) return null;
  return { body: file.body, type: mime_type || file.headers.get("content-type") || "application/octet-stream" };
}

/**
 * Sends a login code using an approved WhatsApp "Authentication" template
 * (create it in Meta: WhatsApp Manager > Message templates > Authentication, with a "Copy code" button).
 * Its name goes in WHATSAPP_OTP_TEMPLATE and its language in WHATSAPP_OTP_LANG (default "en").
 */
export async function sendOtpTemplate(to, code) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const name = process.env.WHATSAPP_OTP_TEMPLATE;
  if (!token || !phoneId || !name) {
    console.log(`[login code not sent: WhatsApp OTP template not configured] ${to}: ${code}`);
    return { ok: false, skipped: true };
  }
  const res = await fetch(`${GRAPH()}/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name,
        language: { code: process.env.WHATSAPP_OTP_LANG || "en" },
        components: [
          { type: "body", parameters: [{ type: "text", text: code }] },
          { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: code }] },
        ],
      },
    }),
  });
  if (!res.ok) console.error("WhatsApp OTP send failed", res.status, await res.text());
  return { ok: res.ok };
}

/** WhatsApp template parameters may not contain new lines, tabs or more than 4 spaces in a row. */
export const templateParam = (s, max = 900) =>
  String(s || "").replace(/[\r\n\t]+/g, " ").replace(/ {4,}/g, "   ").trim().slice(0, max) || "-";

/**
 * Sends an approved template (needed for any message outside the 24-hour reply window,
 * e.g. announcements to subscribers). bodyParams fill {{1}}, {{2}}, ... in the template body.
 */
export async function sendTemplate(to, name, lang, bodyParams = []) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId || !name) return { ok: false, skipped: true };
  const res = await fetch(`${GRAPH()}/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name,
        language: { code: lang || "hi" },
        components: bodyParams.length ? [{ type: "body", parameters: bodyParams.map((t) => ({ type: "text", text: templateParam(t) })) }] : [],
      },
    }),
  });
  if (!res.ok) console.error("WhatsApp template send failed", to, res.status, await res.text());
  return { ok: res.ok };
}
