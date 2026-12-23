"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getStore } from "../../lib/store.js";
import { normalizePhone, makeToken, readToken, COOKIE, cookieOptions } from "../../lib/citizen.js";
import { sendOtpTemplate } from "../../lib/whatsapp.js";
import { createComplaint } from "../../lib/bot.js";
import { areaById } from "../../lib/directory.js";

// Demo mode only works while no real OTP template is configured.
const DEMO = () => process.env.OTP_DEMO_MODE === "1" && !process.env.WHATSAPP_OTP_TEMPLATE;

export async function sendCode(formData) {
  const phone = normalizePhone(formData.get("phone"));
  if (!phone) redirect("/complaint?error=phone");
  const code = await getStore().createOtp(phone);
  if (!code) redirect(`/complaint?step=code&phone=${phone}&error=limit`);
  const r = await sendOtpTemplate(phone, code);
  if (DEMO()) (await cookies()).set("demo_code", code, { ...cookieOptions, maxAge: 600 });
  else if (!r.ok) redirect(`/complaint?step=code&phone=${phone}&error=send`);
  redirect(`/complaint?step=code&phone=${phone}`);
}

export async function verifyCode(formData) {
  const phone = normalizePhone(formData.get("phone"));
  const code = String(formData.get("code") || "").replace(/\D/g, "");
  if (!phone) redirect("/complaint?error=phone");
  if (!(await getStore().checkOtp(phone, code))) redirect(`/complaint?step=code&phone=${phone}&error=code`);
  const jar = await cookies();
  jar.set(COOKIE, makeToken(phone), cookieOptions);
  jar.delete("demo_code");
  redirect("/complaint");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/complaint");
}

export async function fileComplaint(formData) {
  const phone = readToken((await cookies()).get(COOKIE)?.value);
  if (!phone) redirect("/complaint");
  const name = String(formData.get("name") || "").trim().slice(0, 100);
  const areaId = areaById(String(formData.get("area"))) ? String(formData.get("area")) : null;
  const locality = String(formData.get("locality") || "").trim().slice(0, 200);
  const category = String(formData.get("category") || "").trim().slice(0, 60);
  const details = String(formData.get("details") || "").trim().slice(0, 4000);
  if (!name || !areaId || details.length < 10 || formData.get("consent") !== "on") redirect("/complaint?error=form");
  const text = `${details}\n\n[Locality: ${locality || "-"}] [Category: ${category || "-"}]`;
  const { row } = await createComplaint(getStore(), {
    phone, name, text, areaId, channel: "web", type: "text", category: category || undefined,
  });
  redirect(`/complaint?filed=${row.id}`);
}
