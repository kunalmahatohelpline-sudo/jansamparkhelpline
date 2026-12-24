import test from "node:test";
import assert from "node:assert/strict";
process.env.DESK_USERS = "kunal:pass-one,priya:pa:ss";
process.env.SESSION_SECRET = "t";
const { makeStaffToken, readStaffToken, checkPassword } = await import("../lib/staff.js");

test("staff password check", () => {
  assert.ok(checkPassword("kunal", "pass-one"));
  assert.ok(checkPassword("priya", "pa:ss"));
  assert.ok(!checkPassword("kunal", "pass-on"));
  assert.ok(!checkPassword("nobody", ""));
});

test("staff token round trip and tamper", async () => {
  const t = await makeStaffToken("kunal");
  assert.equal(await readStaffToken(t), "kunal");
  assert.equal(await readStaffToken(t.replace("kunal", "priya")), null);
  process.env.DESK_USERS = "priya:x";
  assert.equal(await readStaffToken(t), null); // removed user is logged out
});

test("bot JOIN / STOP manage WhatsApp subscribers", async () => {
  const { handleMessage } = await import("../lib/bot.js");
  const { memoryStore } = await import("../lib/store.js");
  const store = memoryStore();
  let r = await handleMessage({ from: "919800000001", type: "text", text: "JOIN" }, store);
  assert.match(r.replies[0], /STOP/);
  assert.equal(await store.countSubscribers(), 1);
  r = await handleMessage({ from: "919800000001", type: "text", text: "stop" }, store);
  assert.equal(await store.countSubscribers(), 0);
});

test("template params have no new lines and only https links are kept", async () => {
  const { templateParam } = await import("../lib/whatsapp.js");
  const { safeUrl } = await import("../lib/content.js");
  assert.equal(templateParam("a\nb\t\tc      d"), "a b c   d");
  assert.equal(safeUrl("https://facebook.com/x"), "https://facebook.com/x");
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl("http://x.com"), "");
});
