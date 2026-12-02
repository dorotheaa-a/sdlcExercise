import test from "node:test";
import assert from "node:assert/strict";
import { canReadOrder } from "../src/authorization.js";
const alice = { id: "alice", role: "student" };
const bob = { id: "bob", role: "student" };
const admin = { id: "admin", role: "admin" };
const order = { ownerId: "alice" };

test("owner is authorized", () => {
  assert.equal(canReadOrder(alice, order), true);
});
test("another student is denied", () => {
  // TODO(student): assert the expected result for bob and order.
  assert.equal(canReadOrder(bob, order), false);
});
test("administrator is authorized", () => {
  // TODO(student): assert the expected result for admin and order.
  assert.equal(canReadOrder(alice, order), true);
});
test("missing identity is denied", () => {
  // TODO(student): assert the result for null and order.
  assert.equal(canReadOrder(null, order), false);
});
test("missing resource is denied", () => {
  // TODO(student): assert the result for alice and null.
  assert.equal(canReadOrder(alice, null), false);
});
