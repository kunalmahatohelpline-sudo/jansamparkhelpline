"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getStore } from "../../lib/store.js";
import { DEFAULTS, getContent } from "../../lib/content.js";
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

/** Saves the text fields of one page (site, mp, sponsor). */
export async function savePage(formData) {
  const key = str(formData, "key", 20);
  if (!["site", "mp", "sponsor"].includes(key)) return;
  const current = await getContent(key);
  const next = { ...current };
  for (const field of Object.keys(DEFAULTS[key])) {
    if (field === "facts") {
      const lines = str(formData, "facts", 3000).split("\n").map((l) => l.trim()).filter(Boolean);
      next.facts = lines.map((l) => {
        const [label, ...rest] = l.split("|");
        return { label: label.trim(), value: rest.join("|").trim() };
      }).filter((f) => f.label && f.value);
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
  const work = await getContent("work");
  const item = {
    id: Date.now().toString(36),
    title,
    date: str(formData, "date", 40),
    area: str(formData, "area", 100),
    description: str(formData, "description", 5000),
    photo: str(formData, "photo", 40),
  };
  await getStore().setContent("work", { items: [item, ...(work.items || [])] }, await who());
  revalidatePath("/", "layout");
  redirect("/admin/work?added=1");
}

export async function deleteWork(formData) {
  const id = str(formData, "id", 40);
  const work = await getContent("work");
  await getStore().setContent("work", { items: (work.items || []).filter((i) => i.id !== id) }, await who());
  revalidatePath("/", "layout");
}

export async function setSuggestionStatus(formData) {
  const status = ["New", "Read", "Acted on"].includes(formData.get("status")) ? formData.get("status") : "Read";
  await getStore().setSuggestionStatus(Number(formData.get("id")), status);
  revalidatePath("/admin/suggestions");
}
