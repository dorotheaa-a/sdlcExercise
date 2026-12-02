import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startFixture } from "../fixtures/http.js";
import { error } from "node:console";
let lab;
before(async () => {
  lab = await startFixture();
  console.log(`Integration transport: ${lab.transport}`);
});
after(async () => { if (lab) await lab.close(); });

test("health endpoint is available", async () => {
  const res = await lab.request("/health");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});
test("public books are available", async () => {
  const res = await lab.request("/api/books");
  assert.equal(res.status, 200);
  assert.equal((await res.json()).length, 3);
});
test("owner receives their own order", async () => {
  const alice = await lab.request("/api/orders/5001", "alice");
  // TODO(student): assert status and returned order identity.
  // Also verify Bob can read his order and admin can read either order.
  assert.equal(alice.status, 200);
  assert.equal((await alice.json()).id, 5001);

  const bob = await lab.request("/api/orders/5002", "bob");
  assert.equal(bob.status, 200);
  assert.equal((await bob.json()).id, 5002);

  const admin = await lab.request(`/api/orders/5001`, "admin");
  assert.equal(admin.status, 200);
  assert.equal((await admin.json()).id, 5001);
});
test("missing and invalid identities are denied", async () => {
  const missing = await lab.request("/api/orders/5001");
  const invalid = await lab.request("/api/orders/5001", "unknown");
  assert.equal(missing.status, 401);
  assert.equal(invalid.status, 401);
  assert.deepEqual(await missing.json(), {error: "authentication required"});
  assert.deepEqual(await invalid.json(), {error: "authentication required"});
});
test("disallowed order access returns no protected record", async () => {
  const res = await lab.request("/api/orders/5002", "alice");
  // TODO(student): assert denial status and exact generic body.
  assert.equal(res.status, 403);
  assert.deepEqual(await res.json(), {error:"forbidden"});
});
test("administrator policy is enforced", async () => {
  const allowed = await lab.request("/api/admin/summary", "admin");
  const denied = await lab.request("/api/admin/summary", "bob");
  // TODO(student): assert both status codes and bodies.
  assert.equal(allowed.status, 200);
  assert.equal(denied.status, 403)
  assert.notEqual(await allowed.json(), null);
  assert.deepEqual(await denied.json(),{error: "forbidden"});

});
test("invalid search is rejected; normal search succeeds", async () => {
  const invalid = await lab.request("/api/search?q=");
  const valid = await lab.request("/api/search?q=Security");
  // TODO(student): assert invalid and valid responses.
  assert.equal(valid.status, 200);
  // Check missing q, repeated q, and an 81-code-point query too.
  const cases = [
    "/api/search?q=",                                // blank
    "/api/search",                                   // missing q
    "/api/search?q=a&q=b",                           // repeated q
    `/api/search?q=${"a".repeat(81)}`,               // 81 code points
  ];
  for (const path of cases) {
    const res = await lab.request(path);
    assert.equal(res.status, 400, path);
  }

  const max = await lab.request(`/api/search?q=${"a".repeat(80)}`);
  assert.equal(max.status, 200);
});

test("unknown resource returns a controlled error", async () => {
  const res = await lab.request("/api/orders/9999", "alice");
  // TODO(student): assert status and exact generic body.
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), {error: "not found"});
});

test("internal errors do not disclose implementation details", async () => {
  const broken = await startFixture({ listBooks: () => { throw new Error("fixture internal detail"); } });
  try {
    const res = await broken.request("/api/books");
    const text = await res.text();
    // TODO(student): assert status and exact generic body, no internal detail.
    assert.equal(res.status, 500);
    assert.deepEqual(JSON.parse(text), {error: "internal error"});
    assert.ok(!text.includes("fixture internal detail"));
  } finally { await broken.close(); }
});
