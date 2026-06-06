import test from "node:test";
import assert from "node:assert/strict";
import { calculateScore, getRiskLevel } from "../src/core/scoring.js";

const thresholds = { medium: 30, high: 65 };

test("calculates finding score", () => {
  assert.equal(calculateScore([{ score: 10 }, { score: 25 }]), 35);
});

test("maps score to risk level", () => {
  assert.equal(getRiskLevel(0, thresholds), "low");
  assert.equal(getRiskLevel(30, thresholds), "medium");
  assert.equal(getRiskLevel(65, thresholds), "high");
});
