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
