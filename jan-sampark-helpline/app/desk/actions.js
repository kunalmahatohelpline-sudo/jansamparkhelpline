"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getStore, historyEntry } from "../../lib/store.js";
import { sendText } from "../../lib/whatsapp.js";
import { URGENCY, STATUSES } from "../../lib/triage.js";

export async function updateCase(formData) {
  const who = (await headers()).get("x-desk-user") || "staff";
  const store = getStore();
  const id = String(formData.get("id"));
  const c = await store.getCase(id);
  if (!c) return;

  const status = STATUSES.includes(formData.get("status")) ? formData.get("status") : null;
  const urgency = URGENCY.includes(formData.get("urgency")) ? formData.get("urgency") : null;
  const assigned = String(formData.get("assigned_to") || "").trim() || null;
  const note = String(formData.get("note") || "").trim();
  const reply = String(formData.get("reply") || "").trim();
  const forwarded = formData.get("forwarded") === "on" && !c.forwarded_at;

  const changes = [];
  if (status && status !== c.status) changes.push(`status ${c.status} → ${status}`);
  if (urgency && urgency !== c.urgency) changes.push(`urgency ${c.urgency} → ${urgency}`);
  if (assigned && assigned !== c.assigned_to) changes.push(`assigned to ${assigned}`);
  if (forwarded) changes.push(`forwarded to ${c.police_station || "police station"}`);
  if (note) changes.push(`note: ${note}`);

  const entries = [];
  if (changes.length) entries.push(historyEntry(who, changes.join("; ")));
  if (reply) {
    // The reply is always shown on the citizen's "My complaints" page. It is also sent on WhatsApp
    // if they messaged in the last 24 hours (WhatsApp's rule for free-form messages).
    const last = await store.lastInbound(c.phone);
    let via = "website";
    if (last && Date.now() - new Date(last).getTime() < 24 * 3600 * 1000) {
      const r = await sendText(c.phone, `[${c.id}] ${reply}`);
      via = r.ok ? "website + WhatsApp" : "website (WhatsApp send failed)";
    }
    entries.push(historyEntry(who, `Message to citizen (${via}): ${reply}`, { public: true, text: reply }));
  }
  if (status && status !== c.status && ["Resolved", "Closed"].includes(status) && !reply) {
    entries.push(historyEntry(who, `Status: ${status}`, { public: true, text: `स्थिति / Status: ${status}` }));
  }
  for (let i = 0; i < entries.length; i++) {
    await store.updateCase(id, i === 0 ? { status, urgency, assigned_to: assigned, forwarded } : {}, entries[i]);
  }
  revalidatePath("/desk");
}
