/**
 * The model S.P.A.M. writes with, and what every request to it carries.
 *
 * 2026-12-17: Anthropic retired claude-sonnet-4-5-20250929 on 2026-11-30.
 * Every call to it returned a 404, every first email fell back to a template
 * the autopilot never sends, and nothing went out for two weeks. Sonnet 5.5
 * thinks before answering unless told not to, which S.P.A.M.'s prompts and
 * 20 s timeout were never built for, and it can decline a request with a
 * normal 200 response.
 */

import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
import {
  ANTHROPIC_DEFAULT_MODEL,
  ANTHROPIC_HAIKU_MODEL,
  __test__,
  isRefusal,
  modelOptions,
  structuredCall,
} from "../lib/anthropic/client.ts";

process.env.ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY ?? "test-key";

type Sent = Record<string, unknown>;

function installMock(reply: Record<string, unknown>, calls: Sent[]) {
  __test__.setClient({
    messages: {
      create: async (input: Sent) => {
        calls.push(input);
        return reply;
      },
    },
  } as never);
}

const schema = z.object({ ok: z.boolean() });
const answer = { content: [{ type: "text", text: '{"ok":true}' }], usage: { input_tokens: 100, output_tokens: 10 }, stop_reason: "end_turn" };

test("the writer model is Sonnet 5.5, not the retired Sonnet 4.5 snapshot", () => {
  assert.equal(ANTHROPIC_DEFAULT_MODEL, "claude-sonnet-5-5");
  assert.notEqual(ANTHROPIC_DEFAULT_MODEL, "claude-sonnet-4-5-20250929");
});

test("Sonnet 5.5 requests turn thinking off and set low effort; Haiku 4.5 gets neither", () => {
  assert.deepEqual(modelOptions("claude-sonnet-5-5"), {
    thinking: { type: "between_tools" },
    output_config: { effort: "low" },
  });
  // Haiku 4.5 answers a 400 to both fields.
  assert.deepEqual(modelOptions(ANTHROPIC_HAIKU_MODEL), {});
  assert.deepEqual(modelOptions("claude-sonnet-4-6"), {});
});

test("structuredCall sends the Sonnet 5.5 fields, and only to Sonnet 5.5", async () => {
  const calls: Sent[] = [];
  installMock(answer, calls);
  try {
    const sonnet = await structuredCall({ system: "s", user: "u", max_tokens: 50, schema });
    const haiku = await structuredCall({ model: ANTHROPIC_HAIKU_MODEL, system: "s", user: "u", max_tokens: 50, schema });
    assert.equal(sonnet.ok, true);
    assert.equal(haiku.ok, true);
    assert.equal(calls[0]!.model, "claude-sonnet-5-5");
    assert.deepEqual(calls[0]!.thinking, { type: "between_tools" });
    assert.deepEqual(calls[0]!.output_config, { effort: "low" });
    assert.equal(calls[0]!.max_tokens, 50);
    assert.equal(calls[1]!.model, ANTHROPIC_HAIKU_MODEL);
    assert.equal("thinking" in calls[1]!, false);
    assert.equal("output_config" in calls[1]!, false);
  } finally {
    __test__.reset();
  }
});

test("a declined request fails as a refusal, billed, and its text is never read as an answer", async () => {
  const calls: Sent[] = [];
  // Even a parseable partial answer must not be used once the model declined.
  installMock({ ...answer, stop_reason: "refusal" }, calls);
  try {
    const r = await structuredCall({ system: "s", user: "u", max_tokens: 50, schema });
    assert.equal(r.ok, false);
    if (!r.ok) {
      assert.equal(r.reason, "refusal");
      assert.ok(r.usage, "the declined call is still paid for");
      assert.equal(r.usage!.input_tokens, 100);
    }
  } finally {
    __test__.reset();
  }
});

test("isRefusal reads only the refusal stop reason", () => {
  assert.equal(isRefusal("refusal"), true);
  for (const s of ["end_turn", "tool_use", "max_tokens", null, undefined, 0]) assert.equal(isRefusal(s), false);
});
