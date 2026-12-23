// WhatsApp webhook. In Meta's app dashboard, set the callback URL to
// https://<your-domain>/api/whatsapp and the verify token to WHATSAPP_VERIFY_TOKEN.
import { verifySignature, parseWebhook, sendText } from "../../../lib/whatsapp.js";
import { handleMessage } from "../../../lib/bot.js";
import { getStore } from "../../../lib/store.js";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const p = new URL(req.url).searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(p.get("hub.challenge"), { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(req) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"))) {
    return new Response("Bad signature", { status: 401 });
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const store = getStore();
  for (const msg of parseWebhook(body)) {
    try {
      // Meta can deliver the same message twice; handle it once.
      if (!(await store.markSeen(msg.id))) continue;
      const { replies } = await handleMessage(msg, store);
      for (const r of replies) await sendText(msg.from, r);
    } catch (err) {
      console.error("Failed to handle message", msg.id, err);
      await sendText(msg.from, "क्षमा करें, कुछ गड़बड़ हुई। आपातकाल में 112 पर कॉल करें।\nSorry, something went wrong. In an emergency call 112.").catch(() => {});
    }
  }
  // Always 200, otherwise Meta keeps retrying.
  return new Response("OK", { status: 200 });
}
