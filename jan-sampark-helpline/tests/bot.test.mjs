import { test } from "node:test";
import assert from "node:assert/strict";
import { handleMessage } from "../lib/bot.js";
import { memoryStore } from "../lib/store.js";
import { triage } from "../lib/triage.js";
import { findArea, AREAS } from "../lib/directory.js";
import { parseWebhook } from "../lib/whatsapp.js";

const say = (store, text, extra = {}) =>
  handleMessage({ from: "919800000001", name: "Test", type: "text", text, ...extra }, store);

test("greeting shows menu with 112 first and every area", async () => {
  const s = memoryStore();
  const { replies } = await say(s, "Hi");
  assert.match(replies[0], /112/);
  for (const a of AREAS) assert.ok(replies[0].includes(a.en));
});

test("area number gives that area's contacts", async () => {
  const s = memoryStore();
  const n = AREAS.findIndex((a) => a.id === "ghatshila") + 1;
  const { replies } = await say(s, String(n));
  assert.match(replies[0], /Ghatshila PS: 9431706498/);
  assert.match(replies[0], /MOIC Ghatshila/);
});

test("locality name finds nearest police station", async () => {
  const s = memoryStore();
  const { replies } = await say(s, "telco");
  assert.match(replies[0], /Nearest police: Telco PS: 9431706493/);
  const r2 = await say(s, "गालूडीह");
  assert.match(r2.replies[0], /Ghatshila/);
});

test("report flow logs a case with area and id", async () => {
  const s = memoryStore();
  await say(s, "4"); // Boram
  const r1 = await say(s, "R");
  assert.match(r1.replies[0], /Describe your problem/);
  const r2 = await say(s, "pension nahi mila 6 mahine se");
  assert.match(r2.replies[0], /JH-\d{4}-0001/);
  assert.equal(r2.caseRow.area_id, "boram");
  assert.equal(r2.caseRow.urgency, "Medium");
});

test("emergency text is Critical and tells them to call 112", async () => {
  const s = memoryStore();
  const { replies, caseRow } = await say(s, "accident ho gaya potka road pe");
  assert.equal(caseRow.urgency, "Critical");
  assert.equal(caseRow.area_id, "potka");
  assert.match(replies[0], /Call 112 now/);
});

test("photo is logged as a case", async () => {
  const s = memoryStore();
  const { caseRow } = await say(s, "", { type: "image", mediaId: "123", mediaType: "image/jpeg" });
  assert.equal(caseRow.media_id, "123");
});

test("self-harm adds Tele MANAS", async () => {
  const s = memoryStore();
  const { replies } = await say(s, "मैं आत्महत्या करना चाहता हूँ");
  assert.ok(replies.some((r) => r.includes("14416")));
});

test("triage does not misfire on substrings", () => {
  assert.equal(triage("my village road").urgency, "Medium");
  assert.equal(triage("work has begun").reason, "no keyword matched");
  assert.equal(triage("बिजली नहीं है 3 दिन से").urgency, "High");
});

test("unknown short text returns the menu, not a case", async () => {
  const s = memoryStore();
  const r = await say(s, "ok thanks");
  assert.equal(r.caseRow, undefined);
  assert.match(r.replies[0], /Send your area number/);
});

test("webhook parsing", () => {
  const msgs = parseWebhook({ entry: [{ changes: [{ value: {
    contacts: [{ wa_id: "9199", profile: { name: "Ram" } }],
    messages: [{ id: "wamid.1", from: "9199", type: "audio", audio: { id: "m1", mime_type: "audio/ogg" } }],
  } }] }] });
  assert.deepEqual(msgs[0], { id: "wamid.1", from: "9199", name: "Ram", type: "audio", text: "", mediaId: "m1", mediaType: "audio/ogg" });
});

test("every number is 10-digit mobile, landline or short code", () => {
  const bad = [];
  for (const a of AREAS) for (const x of [...a.police, ...a.offices, ...a.health])
    if (!/^(\d{10}|0\d{3}-\d{7}|\d{3,5})$/.test(x.phone)) bad.push(`${a.id}: ${x.name || x.role} ${x.phone}`);
  assert.deepEqual(bad, []);
});

test("Hindi typed in English letters is understood", () => {
  assert.equal(triage("aag lagi hai ghar me").urgency, "Critical");
  assert.equal(triage("Galudih me 3 din se bijli nahi hai").urgency, "High");
  assert.equal(triage("pension nahi mila").urgency, "Medium");
});

test("critical case reply includes the local police number", async () => {
  const s = memoryStore();
  const { replies } = await say(s, "aag lagi hai Telco me");
  assert.match(replies[0], /Telco PS: \*9431706493\*/);
});

// ---- Simple requests, complaints routing, status, login ----
import { normalizePhone, makeToken, readToken } from "../lib/citizen.js";
import { createComplaint } from "../lib/bot.js";

test("'Potka thana number' gives only Potka police numbers", async () => {
  const s = memoryStore();
  const { replies, caseRow } = await say(s, "Potka thana number");
  assert.equal(caseRow, undefined);
  assert.match(replies[0], /Potka PS: 9431706525/);
  assert.doesNotMatch(replies[0], /BDO/);
});

test("'hospital' with no area asks the area, then answers", async () => {
  const s = memoryStore();
  const r1 = await say(s, "hospital ka number");
  assert.match(r1.replies[0], /Which area/);
  const n = AREAS.findIndex((a) => a.id === "chakulia") + 1;
  const r2 = await say(s, String(n));
  assert.match(r2.replies[0], /MOIC Chakulia: 8809433772/);
  assert.match(r2.replies[0], /Ambulance: 108/);
});

test("BDO request uses the remembered area", async () => {
  const s = memoryStore();
  await say(s, "dumaria");
  const { replies } = await say(s, "BDO ka number");
  assert.match(replies[0], /BDO Dumaria: 7992348451/);
});

test("'phone chori ho gaya' is a complaint, routed to the nearest police station", async () => {
  const s = memoryStore();
  const { caseRow, replies } = await say(s, "Sakchi me mera phone chori ho gaya");
  assert.ok(caseRow);
  assert.equal(caseRow.police_station, "Sakchi PS");
  assert.match(replies[0], /Nearest police station: Sakchi PS: \*9431706491\*/);
});

test("case status and extra photo by case number", async () => {
  const s = memoryStore();
  const { caseRow } = await say(s, "Musabani me 2 hafte se paani nahi aa raha hai");
  assert.equal(caseRow.police_station, "Musabani PS");
  const r = await say(s, `status ${caseRow.id}`);
  assert.match(r.replies[0], /Status: \*New\*/);
  await say(s, caseRow.id, { type: "image", mediaId: "M9", mediaType: "image/jpeg" });
  const c = await s.getCase(caseRow.id);
  assert.equal(c.history.at(-1).media_id, "M9");
  const other = await handleMessage({ from: "919999999999", type: "text", text: caseRow.id }, s);
  assert.match(other.replies[0], /not found/);
});

test("website complaint creates a case and a citizen", async () => {
  const s = memoryStore();
  const { row } = await createComplaint(s, { phone: "919800000009", name: "Asha", text: "Road broken near school for months", areaId: "ghatshila", channel: "web", type: "text" });
  assert.equal(row.channel, "web");
  assert.equal(row.police_station, "Ghatshila PS");
  const people = await s.listCitizens({});
  assert.equal(people[0].cases, 1);
});

test("OTP: correct code works once, wrong code and limits", async () => {
  const s = memoryStore();
  const code = await s.createOtp("919800000001");
  assert.equal(await s.checkOtp("919800000001", "000000" === code ? "111111" : "000000"), false);
  assert.equal(await s.checkOtp("919800000001", code), true);
  assert.equal(await s.checkOtp("919800000001", code), false);
  for (let i = 0; i < 4; i++) assert.ok(await s.createOtp("919800000001"));
  assert.equal(await s.createOtp("919800000001"), null);
});

test("phone numbers and login tokens", () => {
  assert.equal(normalizePhone("98765 43210"), "919876543210");
  assert.equal(normalizePhone("+91-9876543210"), "919876543210");
  assert.equal(normalizePhone("09876543210"), "919876543210");
  assert.equal(normalizePhone("12345"), null);
  const t = makeToken("919876543210");
  assert.equal(readToken(t), "919876543210");
  assert.equal(readToken(t.replace("9198", "9199")), null);
});

test("invalid numbers are hidden from citizens", async () => {
  const s = memoryStore();
  const { replies } = await say(s, "Potka thana number");
  assert.doesNotMatch(replies[0], /943120269/);
});

test("schemes: S lists schemes, a scheme name gives details, a scheme problem is a complaint", async () => {
  const s = memoryStore();
  assert.match((await say(s, "S")).replies[0], /मंईयां सम्मान/);
  const a = await say(s, "ayushman card kaise banega");
  assert.match(a.replies[0], /14555/);
  assert.equal(a.caseRow, undefined);
  assert.match((await say(s, "pension")).replies[0], /सर्वजन पेंशन/);
  const c = await say(s, "pension nahi mila 6 mahine se");
  assert.ok(c.caseRow);
});

test("scheme search", async () => {
  const { searchSchemes, SCHEMES } = await import("../lib/schemes.js");
  assert.ok(searchSchemes({ q: "kisan" }).some((x) => x.id === "pm-kisan"));
  assert.ok(searchSchemes({ level: "Jharkhand" }).every((x) => x.level === "Jharkhand"));
  for (const x of SCHEMES) assert.match(x.link, /^https:\/\//);
});

test("after R, a bare place name is noted and the bot waits for the problem", async () => {
  const s = memoryStore();
  await say(s, "R");
  const a = await say(s, "Potka");
  assert.doesNotMatch(a.replies[0], /JH-\d{4}/);
  assert.match(a.replies[0], /Potka/);
  const b = await say(s, "5 din se paani nahi aa raha hai gaon mein");
  assert.match(b.replies[0], /JH-\d{4}-\d{4}/);
});

test("Hinglish violence is Critical and tells them to call 112", async () => {
  const s = memoryStore();
  const { replies } = await say(s, "mere padosi ko maar rahe hain, chaku hai, jaldi madad karo");
  assert.match(replies[0], /112/);
  assert.equal(triage("goli chali hai").urgency, "Critical");
});

test("self-harm in Hinglish gets Tele MANAS first", async () => {
  const s = memoryStore();
  const { replies } = await say(s, "main jeena nahi chahta, sab khatam karna hai");
  assert.match(replies[0], /14416/);
});
