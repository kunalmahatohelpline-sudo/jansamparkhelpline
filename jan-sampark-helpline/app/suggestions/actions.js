"use server";
import { redirect } from "next/navigation";
import { getStore } from "../../lib/store.js";
import { AREAS } from "../../lib/directory.js";
import { normalizePhone } from "../../lib/citizen.js";

export async function submitSuggestion(formData) {
  const s = (k, max) => String(formData.get(k) ?? "").trim().slice(0, max);
  if (s("website", 100)) redirect("/suggestions?sent=1"); // spam trap
  const message = s("message", 3000);
  if (message.length < 10) redirect("/suggestions?error=short");
  const area = s("area", 40);
  const phoneRaw = s("phone", 20);
  await getStore().addSuggestion({
    name: s("name", 100),
    phone: phoneRaw ? normalizePhone(phoneRaw) || phoneRaw : "",
    area_id: AREAS.some((a) => a.id === area) ? area : "",
    topic: s("topic", 60),
    message,
  });
  redirect("/suggestions?sent=1");
}
