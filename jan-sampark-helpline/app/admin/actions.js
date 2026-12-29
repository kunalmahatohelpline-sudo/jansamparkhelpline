"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getStore } from "../../lib/store.js";
import { DEFAULTS, getContent, safeUrl } from "../../lib/content.js";
import { AREAS } from "../../lib/directory.js";
import { sendTemplate } from "../../lib/whatsapp.js";
import { STAFF_COOKIE, STAFF_MAX_AGE_S, makeStaffToken, checkPassword } from "../../lib/staff.js";

const who = async () => (await headers()).get("x-desk-user") || "staff";
const str = (fd, k, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function login(formData) {
  const user = str(formData, "user", 60);
  const pass = String(formData.get("pass") ?? "");
  const next = str(formData, "next", 200);
  const safeNext = next.startsWith("/desk") || next.startsWith("/admin") ? next : "/admin";
  if (!checkPassword(user, pass)) {
    await new Promise((r) => setTimeout(r, 1200)); // slow down guessing
    redirect(`/admin/login?error=1&next=${encodeURIComponent(safeNext)}`);
  }
  (await cookies()).set(STAFF_COOKIE, await makeStaffToken(user), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: STAFF_MAX_AGE_S,
  });
  redirect(safeNext);
}

export async function logout() {
  (await cookies()).delete(STAFF_COOKIE);
  redirect("/admin/login");
}

/** Saves the text fields of one page (site, kunal, social). */
export async function savePage(formData) {
  const key = str(formData, "key", 20);
  if (!["site", "kunal", "social"].includes(key)) return;
  const current = await getContent(key);
  const next = { ...current };
  for (const field of Object.keys(DEFAULTS[key])) {
    if (field === "facts") {
      const lines = str(formData, "facts", 3000).split("\n").map((l) => l.trim()).filter(Boolean);
      next.facts = lines.map((l) => {
        const [label, ...rest] = l.split("|");
        return { label: label.trim(), value: rest.join("|").trim() };
      }).filter((f) => f.label && f.value);
    } else if (field === "pillars") {
      if (!formData.has("pillars")) continue;
      const lines = str(formData, "pillars", 3000).split("\n").map((l) => l.trim()).filter(Boolean);
      next.pillars = lines.map((l) => {
        const [icon, title, ...rest] = l.split("|").map((x) => x.trim());
        return { icon, title, text: rest.join(" | ") };
      }).filter((p) => p.title);
    } else if (key === "social" && formData.has(field)) {
      next[field] = safeUrl(str(formData, field, 300));
    } else if (formData.has(field)) {
      next[field] = str(formData, field, 20000);
    }
  }
  await getStore().setContent(key, next, await who());
  revalidatePath("/", "layout");
  redirect(`/admin/pages?saved=${key}#${key}`);
}

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function uploadPhoto(formData) {
  const files = formData.getAll("photo").filter((f) => f && typeof f === "object" && f.size > 0);
  let n = 0;
  for (const f of files.slice(0, 10)) {
    if (!ALLOWED.includes(f.type) || f.size > 4 * 1024 * 1024) continue;
    await getStore().saveImage(f.type, Buffer.from(await f.arrayBuffer()), String(f.name || "").slice(0, 100));
    n++;
  }
  revalidatePath("/admin/photos");
  redirect(`/admin/photos?uploaded=${n}&skipped=${files.length - n}`);
}

export async function deletePhoto(formData) {
  await getStore().deleteImage(str(formData, "id", 40));
  revalidatePath("/admin/photos");
}

export async function addWork(formData) {
  const title = str(formData, "title", 200);
  if (!title) redirect("/admin/work?error=1");
  const work = await getContent("initiatives");
  const item = {
    id: Date.now().toString(36),
    title,
    date: str(formData, "date", 40),
    area: str(formData, "area", 100),
    description: str(formData, "description", 5000),
    photo: str(formData, "photo", 40),
  };
  await getStore().setContent("initiatives", { items: [item, ...(work.items || [])] }, await who());
  revalidatePath("/", "layout");
  redirect("/admin/work?added=1");
}

export async function deleteWork(formData) {
  const id = str(formData, "id", 40);
  const work = await getContent("initiatives");
  await getStore().setContent("initiatives", { items: (work.items || []).filter((i) => i.id !== id) }, await who());
  revalidatePath("/", "layout");
}

export async function setSuggestionStatus(formData) {
  const status = ["New", "Read", "Acted on"].includes(formData.get("status")) ? formData.get("status") : "Read";
  await getStore().setSuggestionStatus(Number(formData.get("id")), status);
  revalidatePath("/admin/suggestions");
}

const KINDS = ["News", "Alert", "Event", "Campaign"];

export async function addAnnouncement(formData) {
  const title = str(formData, "title", 200);
  if (!title) redirect("/admin/updates?error=title");
  const area = str(formData, "area", 40);
  await getStore().addAnnouncement({
    created_by: await who(),
    kind: KINDS.includes(formData.get("kind")) ? formData.get("kind") : "News",
    title,
    body: str(formData, "body", 5000),
    event_date: str(formData, "event_date", 60),
    area_id: AREAS.some((a) => a.id === area) ? area : "",
    photo: str(formData, "photo", 40),
  });
  revalidatePath("/", "layout");
  redirect("/admin/updates?added=1");
}

export async function deleteAnnouncement(formData) {
  await getStore().deleteAnnouncement(Number(formData.get("id")));
  revalidatePath("/", "layout");
}

/** Sends one announcement to every opted-in WhatsApp subscriber (or those in its area). */
export async function broadcastAnnouncement(formData) {
  const id = Number(formData.get("id"));
  const back = (q) => redirect(`/admin/updates?${q}#a${id}`);
  if (formData.get("confirm") !== "yes") back("error=confirm");
  const template = process.env.WHATSAPP_UPDATE_TEMPLATE;
  if (!process.env.WHATSAPP_TOKEN || !template) back("error=notemplate");
  const store = getStore();
  const a = await store.getAnnouncement(id);
  if (!a) back("error=missing");
  const subs = await store.listSubscribers({ area_id: a.area_id || null });
  const site = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
  const link = site ? `${site}/updates#u${a.id}` : "-";
  const summary = [a.event_date ? `📅 ${a.event_date}.` : "", a.body || ""].join(" ").trim();
  let sent = 0, failed = 0;
  for (let i = 0; i < subs.length; i += 10) {
    const batch = subs.slice(i, i + 10);
    const results = await Promise.all(batch.map((s) =>
      sendTemplate(s.phone, template, process.env.WHATSAPP_UPDATE_LANG || "hi", [a.title, summary.slice(0, 600), link]).catch(() => ({ ok: false }))));
    for (const r of results) r.ok ? sent++ : failed++;
  }
  await store.logBroadcast({ announcement_id: id, created_by: await who(), audience: a.area_id || "all", sent, failed });
  revalidatePath("/admin/updates");
  back(`sent=${sent}&failed=${failed}`);
}
