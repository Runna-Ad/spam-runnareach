/**
 * ai_writer_down: the health alarm for an AI writer that keeps failing.
 *
 * 2026-12-17: Anthropic retired claude-sonnet-4-5-20250929 on 2026-11-30. Every
 * call got 404 not_found_error for 17 days, every first draft fell back to a
 * template the autopilot never sends, and no alarm fired. The fixtures below are
 * the real rows: first-draft times from pitches (path + fallback_reason) and
 * research failures from audit_log (first and last of each day), 2026-11-27 to
 * 2026-12-15. Each ordinary template state gets its own silent test.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { __test__, structuredCall } from "../lib/anthropic/client.ts";
import {
  AI_CAP_HIT_PREFIX,
  RESEARCH_AUDIT,
  aiWriterDown,
  findProblems,
  handleHealthCheck,
  isModelNotFound,
  type HealthRouteDeps,
  type HealthSnapshot,
} from "../lib/reports/health.ts";

process.env.ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY ?? "test-key";

const HOUR = 3_600_000;
const at = (s: string) => new Date(`2026-${s}Z`);
const iso = (s: string) => at(s).toISOString();

type AiWriter = NonNullable<HealthSnapshot["aiWriter"]>;
type Draft = AiWriter["drafts"][number];

/** Healthy everywhere else, so only ai_writer_down can fire. */
function snap(now: Date, aiWriter: HealthSnapshot["aiWriter"]): HealthSnapshot {
  return {
    now: now.toISOString(),
    appUrl: "https://app.test",
    autopilot: { enabled: true, stage: "veto", updatedAt: new Date(now.getTime() - 0.2 * HOUR).toISOString() },
    inboxes: [{ id: "ib-1", email: "pedro@runnareach.com", paused: false, dailyCap: 10, tokenOk: true, error: null, pausedReason: null, pausedSince: null }],
    pending: [],
    recentSends: [],
    tickErrors: [],
    learning: { dueRootSends: [], writerArms: [] },
    heartbeats: [],
    aiWriter,
  };
}

const writer = (drafts: Draft[], researchFailures: AiWriter["researchFailures"] = []): AiWriter => ({ drafts, researchFailures });
const ai = (s: string): Draft => ({ at: iso(s), path: "claude", fallbackReason: null, criticRan: true });
/** AI-written, but the AI review never ran on it (decision.critic null). */
const unreviewed = (s: string): Draft => ({ at: iso(s), path: "claude", fallbackReason: null, criticRan: false });
const failed = (s: string, reason: string): Draft => ({ at: iso(s), path: "template", fallbackReason: reason, criticRan: false });
const other = (s: string, path: string | null, fallbackReason: string | null = null): Draft => ({ at: iso(s), path, fallbackReason, criticRan: false });

/** The health check's runs (0053): 13:25 every day, and 15:25-23:25 on weekdays. */
function healthRuns(from: string, to: string): Date[] {
  const out: Date[] = [];
  const start = Math.floor(at(from).getTime() / HOUR) * HOUR + 25 * 60_000;
  for (let t = start; t <= at(to).getTime(); t += HOUR) {
    const d = new Date(t);
    const h = d.getUTCHours();
    const weekday = d.getUTCDay() >= 1 && d.getUTCDay() <= 5;
    if (h === 13 || (weekday && h >= 15 && h <= 23)) out.push(d);
  }
  return out;
}

// ── The real outage ──────────────────────────────────────────────────────────

/** pitches.decision.fallback_reason of all 37 outage drafts (one distinct value; the writer keeps 200 chars of the error). */
const REASON_404 =
  'unknown: 404 {"type":"error","error":{"type":"not_found_error","message":"model: claude-sonnet-4-5-20250929 was not found. It was retired on 2026-11-30. See https://platform.claude.com/docs/en/about-claude/mod';

const AI_WRITTEN_11_27 = ["11-27T16:15:13", "11-27T16:15:27", "11-27T16:45:30", "11-27T16:45:54", "11-27T17:00:38", "11-27T17:15:33", "11-27T17:30:26", "11-27T17:45:31", "11-27T18:00:26"];
const TEMPLATE_404 = [
  "12-02T15:45:05", "12-02T15:45:06", "12-02T16:00:05", "12-02T16:00:07", "12-02T16:15:06",
  "12-04T17:00:07",
  "12-07T17:00:05", "12-07T17:45:04", "12-07T18:15:04",
  "12-08T15:00:06", "12-08T15:00:08",
  "12-09T15:30:04", "12-09T15:30:05", "12-09T15:45:06", "12-09T15:45:08", "12-09T16:00:05", "12-09T16:00:07",
  "12-09T16:00:09", "12-09T16:15:05", "12-09T16:30:05", "12-09T16:30:07", "12-09T16:45:05", "12-09T16:45:06",
  "12-10T15:15:04", "12-10T17:00:06", "12-10T17:45:05", "12-10T18:15:04", "12-10T19:00:05",
  "12-11T16:15:06", "12-11T16:30:07", "12-11T16:45:06", "12-11T17:15:05",
  "12-14T16:30:05", "12-14T17:00:07", "12-14T17:00:09", "12-14T17:15:04",
  "12-15T01:15:06",
];
/** audit_log structured_research rows with a 404: first and last of each day. */
const RESEARCH_404_DAYS = [
  ["12-01T15:15:51", "12-01T15:18:39"], ["12-02T15:30:35", "12-02T15:31:45"], ["12-03T16:30:32", "12-03T16:47:32"],
  ["12-04T16:45:36", "12-04T16:45:55"], ["12-07T13:15:34", "12-07T13:16:59"], ["12-08T14:45:37", "12-08T15:46:14"],
  ["12-09T14:45:40", "12-09T14:47:49"], ["12-10T16:00:47", "12-10T16:02:32"], ["12-11T15:45:36", "12-11T16:48:37"],
  ["12-13T13:15:37", "12-13T13:19:22"], ["12-14T01:15:31", "12-14T01:16:09"],
];

const OUTAGE = writer(
  [...AI_WRITTEN_11_27.map(ai), ...TEMPLATE_404.map((t) => failed(t, REASON_404))],
  RESEARCH_404_DAYS.flat().map((t) => ({ at: iso(t), reason: REASON_404 })),
);

test("the fixture is the real outage: 37 first drafts in a row, all the same 404", () => {
  assert.equal(TEMPLATE_404.length, 37);
  assert.ok(isModelNotFound(REASON_404));
});

test("on the 2026-12-01..12-15 data it fires at the first run after the first 404, and every day after", () => {
  // Before anything failed: the last drafts the writer tried were AI-written.
  assert.equal(aiWriterDown(snap(at("12-01T13:25:00"), OUTAGE)), null);

  // Research hit the 404 at 15:15 on 12-01, a day before the first broken draft.
  const first = aiWriterDown(snap(at("12-01T15:25:00"), OUTAGE));
  assert.ok(first, "fires at 12-01 15:25");
  assert.equal(first.kind, "ai_writer_down");
  assert.equal(first.title, "The AI writer is down");
  assert.match(
    first.detail,
    /^2 AI call\(s\) in the last 24h got 404 not_found_error \(0 first draft\(s\), 2 research run\(s\)\), the latest 2026-12-01 15:18 UTC\./,
  );
  assert.match(first.detail, /Anthropic does not know the model claude-sonnet-4-5-20250929/);
  assert.match(first.detail, /Latest error: unknown: 404 .*retired on 2026-11-30/);
  assert.match(first.stops, /no new company is emailed/);
  assert.match(first.action, /lib\/anthropic\/client\.ts/);

  // The daily 13:25 run, weekends included, from 12-02 to 12-15.
  const daily = healthRuns("12-02T00:00:00", "12-15T23:59:00").filter((d) => d.getUTCHours() === 13);
  assert.equal(daily.length, 14);
  for (const run of daily) assert.ok(aiWriterDown(snap(run, OUTAGE)), `fires at ${run.toISOString()}`);
});

test("the 12-02 drafts alone fire at the first run after the third failure, across two ticks", () => {
  const draftsOnly = writer(OUTAGE.drafts);
  // 15:45:05 and 15:45:06 failed; the tried draft before them is AI-written (11-27). The 404 fires on its own.
  const p = aiWriterDown(snap(at("12-02T15:55:00"), draftsOnly));
  assert.ok(p);
  assert.doesNotMatch(p.detail, /first drafts the writer tried/, "two failures are not a streak yet");
  const streak = aiWriterDown(snap(at("12-02T16:25:00"), draftsOnly));
  assert.ok(streak);
  assert.match(streak.detail, /^The last 3 first drafts the writer tried \(2026-12-02 16:00 UTC to 2026-12-02 16:15 UTC\) all fell back to a template/);
  assert.match(streak.detail, /\n5 AI call\(s\) in the last 24h got 404 not_found_error \(5 first draft\(s\), 0 research run\(s\)\)/);
});

test("through the health route it emails at most once a day and never goes quiet for two days", async () => {
  const sent: Date[] = [];
  const audit: Array<{ kind: string; at: string }> = [];
  let now = at("12-01T00:00:00");
  const deps: HealthRouteDeps = {
    authorize: async () => true,
    tenantIds: async () => ["t1"],
    snapshot: async (_t, when) => snap(when, OUTAGE),
    recentAlerts: async (_t, since) => audit.filter((a) => new Date(a.at) >= since),
    send: async (_t, m) => {
      assert.equal(m.subject, "S.P.A.M. EMERGENCY: The AI writer is down");
      sent.push(now);
      return { sent: 1, failed: [] };
    },
    recordAlert: async (_t, p) => {
      audit.push({ kind: p.kind, at: now.toISOString() });
    },
    capture: () => {},
    now: () => now,
  };
  for (const run of healthRuns("12-01T00:00:00", "12-15T23:59:00")) {
    now = run;
    await handleHealthCheck(new Request("https://app.test/api/reports/health"), deps);
  }
  assert.equal(sent[0]?.toISOString(), "2026-12-01T15:25:00.000Z");
  for (let i = 1; i < sent.length; i++) {
    const gap = (sent[i]!.getTime() - sent[i - 1]!.getTime()) / HOUR;
    assert.ok(gap >= 23.9 && gap <= 48, `gap ${gap}h before ${sent[i]!.toISOString()}`);
  }
  assert.equal(sent.length, 14, sent.map((d) => d.toISOString()).join(", "));
  assert.equal(sent.at(-1)?.toISOString(), "2026-12-15T13:25:00.000Z");
});

test("after the fix: one AI-written draft and a day without a 404 clear it", () => {
  const fixed = writer([...OUTAGE.drafts, ai("12-17T15:00:00")], OUTAGE.researchFailures);
  // 12-16: no new draft yet and no 404 in 24h, but the last 3 the writer tried still failed.
  const before = aiWriterDown(snap(at("12-16T13:25:00"), fixed));
  assert.ok(before);
  assert.doesNotMatch(before.detail, /got 404/);
  assert.match(before.detail, /Latest error: unknown: 404/);
  assert.equal(aiWriterDown(snap(at("12-17T16:25:00"), fixed)), null);
});

test("a streak goes stale after 7 days without the writer trying again", () => {
  assert.ok(aiWriterDown(snap(at("12-21T13:25:00"), OUTAGE)));
  assert.equal(aiWriterDown(snap(at("12-22T13:25:00"), OUTAGE)), null);
});

// ── Not 404: the streak alone ──────────────────────────────────────────────

const CREDIT_400 =
  'unknown: 400 {"type":"error","error":{"type":"invalid_request_error","message":"Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits."}}';
const OVERLOADED = 'rate_limit: 529 {"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}';

test("any failure kept up across two ticks fires, 404 or not (the July credit outage)", () => {
  const w = writer(
    [ai("12-02T15:30:05"), failed("12-02T15:45:05", CREDIT_400), failed("12-02T15:45:06", CREDIT_400), failed("12-02T16:00:05", CREDIT_400)],
    [{ at: iso("12-02T15:31:00"), reason: CREDIT_400 }],
  );
  assert.equal(aiWriterDown(snap(at("12-02T15:55:00"), w)), null, "two failures after an AI-written draft");
  const p = aiWriterDown(snap(at("12-02T16:25:00"), w));
  assert.ok(p);
  assert.doesNotMatch(p.detail, /got 404/);
  assert.match(p.detail, /Latest error: unknown: 400 .*credit balance is too low/);
});

test("one tick of failed drafts is a blip: silent; the next tick failing too fires", () => {
  const blip = [ai("12-09T15:30:05"), ai("12-09T15:45:05"), ...["16:00:05", "16:00:40", "16:01:15", "16:01:50"].map((t) => failed(`12-09T${t}`, OVERLOADED))];
  assert.equal(aiWriterDown(snap(at("12-09T16:25:00"), writer(blip))), null);
  assert.equal(aiWriterDown(snap(at("12-09T16:25:00"), writer([...blip, ai("12-09T16:15:05")]))), null);
  assert.ok(aiWriterDown(snap(at("12-09T16:25:00"), writer([...blip, failed("12-09T16:15:05", OVERLOADED)]))));
});

test("healthy history (October to November) never fired: silent at every run", () => {
  // 485 AI-written first drafts 2026-10-17..11-27 (pitches.decision). At their real times:
  // the 4 that fell back to a template because the AI call failed (never two in a row) and
  // the 8 the AI review never ran on (at most two in a row, each pair inside one tick).
  // AI-written, reviewed drafts at every tick around them.
  const drafts: Draft[] = [
    failed("10-17T06:15:57", "unknown: Request timed out."),
    failed("10-18T09:30:42", "parse: Schema validation failed: pain_id:Required"),
    failed("10-20T09:15:21", "parse: Schema validation failed: pain_id:Required"),
    failed("10-21T09:49:36", "hallucinated_pain: Claude returned unknown pain_id 44444444-4444-4444-4444-444444444045"),
    ...["10-24T11:00:27", "10-27T15:00:26", "10-27T15:00:43", "10-28T15:45:35", "10-29T17:00:23", "10-29T17:45:28", "10-29T17:45:54", "11-05T17:30:28"].map(unreviewed),
  ];
  for (let t = at("10-16T00:00:00").getTime(); t < at("11-06T00:00:00").getTime(); t += HOUR / 4) {
    drafts.push({ at: new Date(t).toISOString(), path: "claude", fallbackReason: null, criticRan: true });
  }
  for (let t = at("10-16T00:25:00").getTime(); t < at("11-06T00:00:00").getTime(); t += HOUR) {
    assert.equal(aiWriterDown(snap(new Date(t), writer(drafts))), null, new Date(t).toISOString());
  }
});

// ── The review model failing (decision.critic null) ─────────────────────────

test("a retired review model: drafts AI-written but never reviewed, across ticks, fire", () => {
  // The writer works, the AI review (CRITIC_MODEL, a second model) fails on every draft:
  // each is saved as path "claude" with critic null, held "AI review did not run", never sent.
  const drafts = [ai("12-09T15:30:05"), unreviewed("12-09T15:45:05"), unreviewed("12-09T15:45:30"), unreviewed("12-09T16:00:05")];
  assert.equal(aiWriterDown(snap(at("12-09T15:55:00"), writer(drafts))), null, "two, then a reviewed draft");
  const p = aiWriterDown(snap(at("12-09T16:25:00"), writer(drafts)));
  assert.ok(p);
  assert.match(p.detail, /^The last 3 first drafts the writer tried \(2026-12-09 15:45 UTC to 2026-12-09 16:00 UTC\) were AI-written but never reviewed: the AI review call failed/);
  assert.doesNotMatch(p.detail, /Latest error/, "the review's error is not stored; the action points to the logs");
  assert.match(p.action, /ANTHROPIC_HAIKU_MODEL reviews/);
  assert.match(p.action, /never reviewed, search the Vercel logs/);

  const mixed = aiWriterDown(snap(at("12-09T16:25:00"), writer([...drafts.slice(0, 3), failed("12-09T16:00:05", OVERLOADED)])));
  assert.ok(mixed);
  assert.match(mixed.detail, /all failed: 1 fell back to a template because the AI call failed, 2 were AI-written but never reviewed/);
  assert.match(mixed.detail, /Latest error: rate_limit: 529/);
});

// ── Ordinary templates: silent ───────────────────────────────────────────────

const CAP = `${AI_CAP_HIT_PREFIX} (spent $3.02 of $3.00)`;
const hourly = (n: number, make: (s: string) => Draft) =>
  Array.from({ length: n }, (_, i) => make(`12-09T${String(15 + i).padStart(2, "0")}:00:05`));

const NOTHING_TO_WRITE = "no_case_studies: No case studies and no pains — nothing to compose.";

test("templates that never called the AI are silent: budget cap, no API key, nothing to write, no website", () => {
  const now = at("12-09T22:25:00");
  const cases: Array<[string, Draft[]]> = [
    ["budget cap spent", hourly(6, (s) => failed(s, CAP))],
    ["no API key (template, no reason)", hourly(6, (s) => other(s, "template"))],
    ["nothing to write about (no_case_studies)", hourly(6, (s) => failed(s, NOTHING_TO_WRITE))],
    ["no website (website_template)", hourly(6, (s) => other(s, "website_template"))],
    ["no website, AI-written, no review (website_claude)", hourly(6, (s) => other(s, "website_claude"))],
    ["a decision without a path", hourly(6, (s) => other(s, null))],
  ];
  for (const [name, drafts] of cases) {
    assert.equal(aiWriterDown(snap(now, writer([ai("12-09T14:00:05"), ...drafts]))), null, name);
  }
  assert.equal(aiWriterDown(snap(now, null)), null, "not read (null)");
  assert.equal(aiWriterDown(snap(now, writer([]))), null, "nothing drafted");
  assert.deepEqual(findProblems(snap(now, writer(hourly(6, (s) => failed(s, CAP))))), []);
});

test("a template that never called the AI neither counts nor breaks a streak", () => {
  const drafts: Draft[] = [
    ai("12-09T14:00:05"),
    failed("12-09T15:00:05", OVERLOADED),
    failed("12-09T15:05:05", CAP),
    other("12-09T15:10:05", "website_template"),
    failed("12-09T15:15:05", OVERLOADED),
    other("12-09T15:20:05", "template"),
    failed("12-09T15:22:05", NOTHING_TO_WRITE),
  ];
  assert.equal(aiWriterDown(snap(at("12-09T15:25:00"), writer(drafts))), null, "two AI failures");
  assert.ok(aiWriterDown(snap(at("12-09T16:25:00"), writer([...drafts, failed("12-09T16:00:05", OVERLOADED)]))));
});

// ── One 404 is enough ────────────────────────────────────────────────────────

test("a single 404 in the last 24h fires, even while drafts are AI-written; older or other errors do not", () => {
  const now = at("12-09T16:25:00");
  const healthyDrafts = [ai("12-09T15:00:05"), ai("12-09T15:15:05"), ai("12-09T16:00:05")];
  const p = aiWriterDown(snap(now, writer(healthyDrafts, [{ at: iso("12-09T13:15:00"), reason: REASON_404 }])));
  assert.ok(p);
  assert.match(p.detail, /^1 AI call\(s\) in the last 24h got 404 not_found_error \(0 first draft\(s\), 1 research run\(s\)\), the latest 2026-12-09 13:15 UTC/);
  assert.equal(aiWriterDown(snap(now, writer(healthyDrafts, [{ at: iso("12-08T16:00:00"), reason: REASON_404 }]))), null, "25h ago");
  assert.equal(aiWriterDown(snap(now, writer(healthyDrafts, [{ at: iso("12-09T16:00:00"), reason: CREDIT_400 }]))), null, "a 400 in research");
  assert.equal(aiWriterDown(snap(now, writer(healthyDrafts, [{ at: iso("12-09T17:00:00"), reason: REASON_404 }]))), null, "a row after now");
});

test("isModelNotFound reads the stored '<reason>: <status> <body>' and nothing else", () => {
  for (const r of [REASON_404, "unknown: 404 Not Found", 'unknown: {"type":"not_found_error"}', "404 page not found"]) assert.ok(isModelNotFound(r), r);
  for (const r of [
    null,
    "",
    CREDIT_400,
    OVERLOADED,
    "unknown: Request timed out.",
    "parse: Schema validation failed: pain_id:Required",
    "hallucinated_pain: Claude returned unknown pain_id 44444444-4444-4444-4444-444444444045",
    "unknown: 4040 tokens",
    `${AI_CAP_HIT_PREFIX} (spent $4.04 of $3.00)`,
  ]) {
    assert.equal(isModelNotFound(r), false, String(r));
  }
});

test("an API key in a stored error never reaches the email", () => {
  // Built at runtime: a fake key, never a real one.
  const fakeKey = ["sk", "ant", "api03", "A".repeat(32)].join("-");
  const leaky = `unknown: 404 {"type":"error","error":{"type":"not_found_error","message":"${fakeKey}"}}`;
  const p = aiWriterDown(snap(at("12-09T16:25:00"), writer([], [{ at: iso("12-09T16:00:00"), reason: leaky }])));
  assert.ok(p);
  assert.ok(!p.detail.includes(fakeKey));
  assert.match(p.detail, /\[REDACTED\]/);
});

// ── Pins: what the alarm reads is what the app writes ────────────────────────

test("a real SDK 404 becomes a reason isModelNotFound catches (structuredCall, then the writer's '<reason>: <error>')", async () => {
  const body = { type: "error", error: { type: "not_found_error", message: "model: claude-sonnet-4-5-20250929 was not found. It was retired on 2026-11-30." } };
  __test__.setClient({
    messages: {
      create: async () => {
        throw new Anthropic.NotFoundError(404, body, undefined, {} as never);
      },
    },
  } as never);
  const error = console.error;
  console.error = () => {};
  try {
    const r = await structuredCall({ system: "s", user: "u", max_tokens: 10, schema: z.object({ ok: z.boolean() }) });
    assert.equal(r.ok, false);
    if (r.ok) return;
    const stored = `${r.reason}: ${r.error.slice(0, 200)}`;
    assert.ok(isModelNotFound(stored), stored);
    assert.match(stored, /model: claude-sonnet-4-5-20250929/);
  } finally {
    console.error = error;
    __test__.reset();
  }
});

const source = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("the writer's fallback reasons and paths are the ones the rule reads", () => {
  const writerSrc = source("lib/pitches/pitch-stage.ts");
  assert.ok(writerSrc.includes(`claudeFallbackReason = \`${AI_CAP_HIT_PREFIX} (spent`), "budget-cap reason");
  assert.match(writerSrc, /claudeFallbackReason = `\$\{reviewed\.reason\}: \$\{reviewed\.error/, "AI failure reason");
  assert.match(writerSrc, /path: method === "claude" \? "claude" : "template"/);
  assert.match(writerSrc, /fallback_reason: claudeFallbackReason/);
  assert.match(writerSrc, /\n\s+critic,\n/, "the decision stores composeWithReview's critic as is");
  assert.match(source("lib/pitches/website-pitch-stage.ts"), /path: method === "claude" \? "website_claude" : "website_template"/);
  // decision.critic (with its model) exists only when the AI review ran at least once.
  assert.match(source("lib/pitches/review.ts"), /const critic: CriticVerdict \| null = reviewed\s*\?\s*\{\s*model: CRITIC_MODEL,/);
  // The composer's "nothing to write about" refusal never calls the AI; stored as "<reason>: <error>".
  assert.match(source("lib/pitches/claude-composer.ts"), /reason: "no_case_studies",\s*usage: null/);
  assert.ok(isModelNotFound(NOTHING_TO_WRITE) === false);
});

test("research's audit row is the one the snapshot reads", () => {
  const research = source("lib/research/structured-research-stage.ts");
  assert.ok(research.includes(`action: "${RESEARCH_AUDIT.action}"`));
  assert.ok(research.includes(`kind: "${RESEARCH_AUDIT.kind}"`));
  assert.ok(research.includes(`${RESEARCH_AUDIT.reasonKey}: claudeFallbackReason`));
  assert.match(research, /claudeFallbackReason = `\$\{claudeResult\.reason\}: \$\{claudeResult\.error/);
  const snapshot = source("lib/reports/snapshot.ts");
  assert.ok(snapshot.includes("path:decision->>path, reason:decision->>fallback_reason, critic_model:decision->critic->>model"));
  assert.ok(snapshot.includes('.is("parent_pitch_id", null).gte("created_at", iso(AI_DOWN_LOOKBACK_DAYS))'));
  assert.ok(snapshot.includes("reason:metadata->>${RESEARCH_AUDIT.reasonKey}"));
  assert.ok(snapshot.includes('.eq("metadata->>kind", RESEARCH_AUDIT.kind)'));
});
