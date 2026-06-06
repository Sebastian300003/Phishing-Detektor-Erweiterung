import test from "node:test";
import assert from "node:assert/strict";
import { findLookalikeBrand, levenshteinDistance } from "../src/core/lookalike.js";

const brands = [{ name: "PayPal", domains: ["paypal.com", "paypal.de"] }];

test("calculates levenshtein distance", () => {
  assert.equal(levenshteinDistance("paypal", "paypa1"), 1);
});

test("detects lookalike brand domain", () => {
  const result = findLookalikeBrand("paypa1.example", brands);

  assert.equal(result.brandName, "PayPal");
});

test("does not flag known brand domain", () => {
  assert.equal(findLookalikeBrand("paypal.de", brands), null);
});
