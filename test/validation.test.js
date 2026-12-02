import test from "node:test";
import assert from "node:assert/strict";
import { isValidSearch } from "../src/validation.js";

test("normal search is valid", () => {
  assert.equal(isValidSearch("Security"), true);
});
test("search boundaries and type", () => {
  assert.equal(isValidSearch("a".repeat(80)), true);   // max length
  assert.equal(isValidSearch("a".repeat(81)), false);  // one over
  assert.equal(isValidSearch(""), false);              // blank
  assert.equal(isValidSearch(null), false);            // null
});
test("legitimate punctuation and Unicode", () => {
  assert.equal(isValidSearch("O'Reilly"), true);
  assert.equal(isValidSearch("ハイキュー"), true);
});
