/**
 * computeCostUsd must bill cached prompt tokens: writes at 1.25× input price,
 * reads at the model's read price. They used to be dropped, so the daily cap
 * undercounted.
 */

import assert from "node:assert/strict";
import test from "node:test";
import { ANTHROPIC_DEFAULT_MODEL, ANTHROPIC_HAIKU_MODEL, computeCostUsd } from "../lib/anthropic/client.ts";

const SONNET = "claude-sonnet-5-5"; // $2 in / $10 out / $0.10 cache read per MTok
const HAIKU = "claude-haiku-4-5"; // $1 in / $5 out per MTok, cache read 0.1× input

test("plain input + output", () => {
  assert.equal(computeCostUsd(SONNET, 1_000_000, 1_000_000), 12);
  assert.equal(computeCostUsd(HAIKU, 1_000_000, 1_000_000), 6);
});

test("cache writes cost 1.25× the input price; reads the model's read price", () => {
  assert.equal(computeCostUsd(SONNET, 0, 0, 1_000_000, 0), 0.1);
  assert.equal(computeCostUsd(SONNET, 0, 0, 0, 1_000_000), 2.5);
  assert.equal(computeCostUsd(HAIKU, 0, 0, 1_000_000, 0), 0.1);
  assert.equal(computeCostUsd(HAIKU, 0, 0, 0, 1_000_000), 1.25);
  // a typical cached pitch call: 300 fresh + 4,500 cached-read + 600 out
  assert.equal(computeCostUsd(SONNET, 300, 600, 4_500, 0), 0.00705);
});

test("both models the app calls have a price (an unknown model is billed as the default)", () => {
  // The fallback hides a missing price: this pins that both are real entries.
  assert.notEqual(computeCostUsd(ANTHROPIC_DEFAULT_MODEL, 1_000_000, 0), computeCostUsd(ANTHROPIC_HAIKU_MODEL, 1_000_000, 0));
  assert.equal(computeCostUsd(ANTHROPIC_DEFAULT_MODEL, 1_000_000, 0), 2);
  assert.equal(computeCostUsd(ANTHROPIC_HAIKU_MODEL, 1_000_000, 0), 1);
});
