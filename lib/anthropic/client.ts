import Anthropic from "@anthropic-ai/sdk";
import https from "node:https";
import type { z } from "zod";

// No-keep-alive agent — prevents "Connection error" on Vercel warm starts.
// The Anthropic SDK uses agentkeepalive by default, which pools TCP connections
// across requests. On serverless warm starts the pooled socket is dead (Vercel/AWS
// closed it while idle) and the next request hits ECONNRESET → "Connection error."
// Disabling keep-alive forces a fresh TCP handshake per request (a few ms slower)
// but is completely reliable in stateless serverless environments.
const NO_KEEPALIVE_AGENT = new https.Agent({ keepAlive: false });

/**
 * Single shared Anthropic client. Pinned to a named Sonnet so behavior
 * changes are explicit (and we can decide when to upgrade). Per-call
 * timeout 20s — research/score/pitch are interactive and shouldn't block
 * longer than that.
 *
 * Sonnet 5.5 since 2026-12-17: the pinned Sonnet 4.5 snapshot was retired
 * by Anthropic on 2026-11-30 and every call to it returned a 404, so every
 * first email fell back to a template the autopilot never sends.
 *
 * For cost-sensitive simple classifications (reply intent, ICP suggest)
 * callers can pass `model: "claude-haiku-4-5"` to override per call.
 */
export const ANTHROPIC_DEFAULT_MODEL = "claude-sonnet-5-5";
export const ANTHROPIC_HAIKU_MODEL = "claude-haiku-4-5";

/**
 * The request fields a model needs on top of model / max_tokens / messages.
 * Spread into every messages.create call: `{ model, ...modelOptions(model), ... }`.
 *
 * Sonnet 5.5 thinks before it answers unless told not to. Every S.P.A.M.
 * prompt was written for Sonnet 4.5, which never did, and a call gives up
 * after 20 s, so thinking stays off: "between_tools" is this model's lowest
 * setting ({type: "disabled"} is a 400 on it). Effort "low" is Anthropic's
 * starting point for writing, classification and extraction.
 *
 * Any other model gets nothing: Haiku 4.5 rejects both fields, and every
 * model but Sonnet 5.5 rejects "between_tools" (Sonnet 5 included), so this
 * is an exact match. Setting WEB_DIVE_MODEL to another model sends it neither.
 *
 * The SDK pinned here (0.40) predates both fields; the API reads the request
 * body as JSON, so they go through untyped.
 */
export function modelOptions(model: string): Partial<Anthropic.MessageCreateParamsNonStreaming> {
  if (model !== "claude-sonnet-5-5") return {};
  const fields: Record<string, unknown> = {
    thinking: { type: "between_tools" },
    output_config: { effort: "low" },
  };
  return fields as Partial<Anthropic.MessageCreateParamsNonStreaming>;
}

/**
 * True when the model declined the request (HTTP 200, stop_reason "refusal",
 * new with the Claude 5 models). The content is then empty or partial and
 * must not be read as an answer. The SDK pinned here has no "refusal" in its
 * stop_reason type, so this compares the plain string.
 */
export function isRefusal(stopReason: unknown): boolean {
  return stopReason === "refusal";
}
// 25s per call — enough for Sonnet to respond under normal conditions.
// Keep well under Vercel's 60s maxDuration since pitch generation makes
// 3 sequential calls (Stage 1 Haiku → Stage 2 Haiku → Stage 3 Sonnet).
const DEFAULT_TIMEOUT_MS = 20_000;
// No retries — each stage failing once is enough signal to fall back to
// the heuristic. With maxRetries=2 a single bad stage burns 45s (3×15s)
// and blows the Vercel function budget before stage 2 even starts.
const DEFAULT_MAX_RETRIES = 0;

// Test seam — null in production, set via __test__.setClient in unit tests.
// Production always gets a fresh client (never a singleton) to avoid stale
// TCP connections on Vercel warm starts. Tests inject a fake to avoid real API calls.
let _testClient: Anthropic | null = null;

// Fresh client per call — Vercel serverless functions are stateless and
// a cached singleton can hold stale TCP connections from prior invocations,
// causing "Connection error" on warm starts.
export function getClient(timeoutMs: number = DEFAULT_TIMEOUT_MS): Anthropic {
  if (_testClient) return _testClient;
  // Trim so a trailing newline (common in copy-paste or env var tooling) never
  // causes "is not a legal HTTP header value" — that error was the real root cause
  // of the "Connection error." that plagued pitch generation on Vercel.
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not set");
  return new Anthropic({
    apiKey,
    timeout: timeoutMs,
    maxRetries: DEFAULT_MAX_RETRIES,
    httpAgent: NO_KEEPALIVE_AGENT,
  });
}

/**
 * True if Claude is configured. Use this to gate code paths instead of
 * calling claudeIsAvailable() and catching — keeps the heuristic
 * fallback decision explicit.
 */
export function claudeIsAvailable(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export type ClaudeUsage = {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens: number;
  cache_creation_input_tokens: number;
  cost_usd: number;
};

/**
 * Token pricing per 1M tokens, checked 2026-12-17.
 * Source: anthropic.com/pricing — update when this drifts.
 * cache_read_per_mtok when it isn't 0.1× input (Sonnet 5.5: $0.10 on $2).
 */
const PRICING: Record<string, { input_per_mtok: number; output_per_mtok: number; cache_read_per_mtok?: number }> = {
  "claude-sonnet-5-5": { input_per_mtok: 2, output_per_mtok: 10, cache_read_per_mtok: 0.1 },
  "claude-haiku-4-5": { input_per_mtok: 1, output_per_mtok: 5 },
};

/**
 * USD for one call. `input_tokens` from the API EXCLUDES cached tokens, which
 * are billed separately: cache writes at 1.25× the input price (5-min TTL),
 * cache reads at the model's read price (0.1× input unless PRICING says).
 * Leaving them out made every cached call look cheaper than it was, so the
 * daily cap undercounted.
 */
export function computeCostUsd(
  model: string,
  input_tokens: number,
  output_tokens: number,
  cache_read_input_tokens = 0,
  cache_creation_input_tokens = 0,
): number {
  const p = PRICING[model] ?? PRICING[ANTHROPIC_DEFAULT_MODEL]!;
  const cost = (input_tokens / 1_000_000) * p.input_per_mtok +
    (cache_creation_input_tokens / 1_000_000) * p.input_per_mtok * 1.25 +
    (cache_read_input_tokens / 1_000_000) * (p.cache_read_per_mtok ?? p.input_per_mtok * 0.1) +
    (output_tokens / 1_000_000) * p.output_per_mtok;
  // 6 decimal places matches the cost_tracking column precision (numeric(10,6)).
  return Math.round(cost * 1_000_000) / 1_000_000;
}

/**
 * A system-prompt block. Set `cache: true` on the large *static* portion of a
 * prompt (voice rules, rubric, taxonomy) to add an Anthropic prompt-cache
 * breakpoint there: the first call in a run writes the cache (1.25× input
 * price once), every subsequent call within the 5-min TTL reads it at 0.1×.
 * Only mark blocks that are byte-identical across calls, and only when the
 * cached prefix clears the model minimum (512 tokens Sonnet 5.5, 2048 Haiku
 * 4.5) — below that the API silently ignores cache_control.
 */
export type SystemBlock = { text: string; cache?: boolean };

export type StructuredCallInput<T> = {
  /** Optional model override; defaults to ANTHROPIC_DEFAULT_MODEL (Sonnet 5.5). */
  model?: string;
  /**
   * System prompt — domain-level instructions. Pass a string for a plain
   * (uncached) prompt, or an array of blocks to mark the static prefix
   * `cache: true` for prompt caching. Blocks are concatenated in order.
   */
  system: string | SystemBlock[];
  /** User prompt — task-specific request, fully resolved. */
  user: string;
  /** Max output tokens. Pitch ~600. Score/research ~1200. */
  max_tokens: number;
  /** Zod schema the JSON response must conform to. */
  schema: z.ZodType<T>;
  /**
   * Optional per-call client timeout (ms). Defaults to 20s. Bump it for
   * longer single-call generations (e.g. the Gary ICP wizard runs one Sonnet
   * call with a large grounding prompt) — keep it under the Vercel function
   * maxDuration so the action still returns.
   */
  timeoutMs?: number;
};

export type StructuredCallResult<T> =
  | { ok: true; data: T; usage: ClaudeUsage; raw: string; model: string }
  | { ok: false; error: string; usage: ClaudeUsage | null; reason: "auth" | "rate_limit" | "timeout" | "parse" | "refusal" | "unknown" };

/**
 * One-shot call that asks Claude for JSON conforming to a Zod schema.
 *
 * Strategy:
 *   - Append a strict JSON-only instruction to the system prompt.
 *   - Parse the assistant's text response as JSON.
 *   - Run it through Zod. If parse fails, the call returns ok=false
 *     with reason="parse" so the orchestrator can fall back to the
 *     heuristic.
 *
 * Doesn't write to cost_tracking — caller does that with the returned
 * usage so it can also write entity_id/entity_type.
 */
export async function structuredCall<T>(
  input: StructuredCallInput<T>,
): Promise<StructuredCallResult<T>> {
  const model = input.model ?? ANTHROPIC_DEFAULT_MODEL;
  const client = getClient(input.timeoutMs);

  // Build the system prompt as content blocks. Caller blocks come first (with a
  // cache breakpoint on any block flagged `cache: true`); the JSON-only
  // instruction is a separate *trailing, uncached* block so the cached prefix
  // stays byte-stable even if we tweak that instruction later. A plain string
  // system is wrapped in a single uncached block — behaviour identical to before.
  const callerBlocks: Anthropic.TextBlockParam[] =
    typeof input.system === "string"
      ? [{ type: "text", text: input.system }]
      : input.system.map((b) => ({
          type: "text",
          text: b.text,
          ...(b.cache ? { cache_control: { type: "ephemeral" as const } } : {}),
        }));
  const system: Anthropic.TextBlockParam[] = [
    ...callerBlocks,
    {
      type: "text",
      text:
        "\n\nRespond ONLY with valid JSON matching the requested schema. " +
        "No prose, no markdown fences, no leading or trailing text.",
    },
  ];

  let response: Awaited<ReturnType<typeof client.messages.create>>;
  try {
    response = await client.messages.create({
      model,
      ...modelOptions(model),
      max_tokens: input.max_tokens,
      system,
      messages: [{ role: "user", content: input.user }],
    });
  } catch (err) {
    const reason = classifyErr(err);
    // Log cause for diagnostics but NEVER include it in the returned error string —
    // cause messages can contain the raw API key value (e.g. "X is not a legal HTTP header value").
    const cause = err instanceof Error && (err as { cause?: unknown }).cause instanceof Error
      ? ((err as { cause?: unknown }).cause as Error).message
      : "";
    // Scrub any token-shaped string from the cause before logging.
    const safeCause = cause.replace(/sk-ant-[A-Za-z0-9_-]{20,}/g, "[REDACTED]");
    // The HTTP status and the API's error type carry no secret. Without them the
    // log read "reason=unknown" for 17 days while every call was a 404 for a
    // retired model (2026-11-30 to 2026-12-17).
    const status = err instanceof Anthropic.APIError ? ` status=${err.status ?? "none"}` : "";
    const apiType = err instanceof Anthropic.APIError ? errorType(err.error) : "";
    console.error(`[structuredCall] model=${model} reason=${reason}${status}${apiType ? ` type=${apiType}` : ""} cause=${safeCause || "(none)"}`);
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      usage: null,
      reason,
    };
  }

  const text = response.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();
  const usage: ClaudeUsage = {
    input_tokens: response.usage.input_tokens,
    output_tokens: response.usage.output_tokens,
    cache_read_input_tokens: response.usage.cache_read_input_tokens ?? 0,
    cache_creation_input_tokens: response.usage.cache_creation_input_tokens ?? 0,
    cost_usd: computeCostUsd(
      model,
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens ?? 0,
      response.usage.cache_creation_input_tokens ?? 0,
    ),
  };

  // A declined request is billed like any other (usage above) but has no answer to read.
  if (isRefusal(response.stop_reason)) {
    console.error(`[structuredCall] model=${model} reason=refusal`);
    return { ok: false, error: "The model declined this request (stop_reason refusal)", usage, reason: "refusal" };
  }

  let parsedJson: unknown;
  // Be lenient — trim accidental code fences if Claude slips up.
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  try {
    parsedJson = JSON.parse(cleaned);
  } catch (firstErr) {
    // A parse failure used to end the call, which threw away a finished,
    // already-paid-for generation. On 2026-07-22 a genuinely good Spanish
    // pitch ("estética orozco: cada cita que entra por whatsapp") was
    // discarded this way and the prospect got the generic fallback template
    // instead. The cause is almost always a stray quote or a literal newline
    // inside a string value — the model's prose, not its structure. Repair
    // that mechanically and try once more before giving up.
    try {
      parsedJson = JSON.parse(repairJsonStrings(cleaned));
    } catch {
      return {
        ok: false,
        error: `JSON parse failed: ${parseErrorWithoutModelText(firstErr)}`,
        usage,
        reason: "parse",
      };
    }
  }

  const zodResult = input.schema.safeParse(parsedJson);
  if (!zodResult.success) {
    return {
      ok: false,
      error: `Schema validation failed: ${zodResult.error.issues.map((i) => `${i.path.join(".")}:${i.message}`).join("; ")}`,
      usage,
      reason: "parse",
    };
  }

  return {
    ok: true,
    data: zodResult.data,
    usage,
    raw: text,
    model,
  };
}

/** The API's error type ("not_found_error", "overloaded_error"…) from an APIError body, or "". */
function errorType(body: unknown): string {
  if (typeof body !== "object" || body === null) return "";
  const inner = (body as { error?: unknown }).error;
  const type = typeof inner === "object" && inner !== null ? (inner as { type?: unknown }).type : undefined;
  return typeof type === "string" ? type.replace(/[^a-z_]/g, "").slice(0, 40) : "";
}

function classifyErr(err: unknown): "auth" | "rate_limit" | "timeout" | "unknown" {
  if (!(err instanceof Error)) return "unknown";
  const m = err.message.toLowerCase();
  // Check cause as well — Anthropic SDK wraps fetch errors as "Connection error."
  // but the real cause (ENOTFOUND, ECONNRESET, etc.) is in err.cause.message.
  const cause = (err as { cause?: unknown }).cause;
  const mc = cause instanceof Error ? cause.message.toLowerCase() : "";
  if (m.includes("401") || m.includes("authentication") || m.includes("invalid api key")) {
    return "auth";
  }
  if (m.includes("429") || m.includes("rate limit") || m.includes("overloaded")) {
    return "rate_limit";
  }
  if (m.includes("timeout") || m.includes("aborted") || mc.includes("timeout") || mc.includes("aborted")) {
    return "timeout";
  }
  return "unknown";
}

// Test seam — restores the ability to inject a fake client in unit tests.
/**
 * A JSON.parse error without the model's own words. V8 quotes a snippet of the
 * input ("Unexpected token 'M', "...": Maria Lope"... is not valid JSON") and the
 * old message appended `Raw: <first 200 chars>`. Callers store or log this text
 * (learning_insights, decision records, Vercel logs), and the model's output can
 * quote prospect replies, so cut at the first quote: what remains names the
 * failure, never the content. Fail closed: no pairing of quotes.
 */
export function parseErrorWithoutModelText(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  const cut = message.split('"')[0]!.replace(/[\s,.:;]+$/, "").trim();
  return cut || "invalid JSON";
}

// In production _testClient is always null (never set), so getClient() creates
// a fresh Anthropic instance per call with no stale TCP connections.
export const __test__ = {
  reset() { _testClient = null; },
  setClient(c: Anthropic | null) { _testClient = c; },
};

/**
 * Repair the two ways an LLM reliably breaks its own JSON.
 *
 * Both failures happen INSIDE string values — the model's prose, not its
 * structure — so the fix is a single pass that tracks whether we are inside a
 * string and escapes what would otherwise terminate it early:
 *
 *   1. A stray double quote:  "body": "he said "no" and left"
 *      A quote only legitimately CLOSES a string when the next non-whitespace
 *      character is one of , } ] : — otherwise it belongs to the prose.
 *   2. A literal newline:     "body": "line one
 *                                      line two"
 *      JSON forbids raw control characters in strings; they must be \n.
 *
 * This is deliberately conservative: anything it cannot confidently repair is
 * left alone, the second parse fails, and the caller falls back exactly as
 * before. It can only turn a guaranteed failure into a possible success.
 *
 * Exported for tests — every case below is one that actually reached prod.
 */
export function repairJsonStrings(raw: string): string {
  let out = "";
  let inString = false;
  let escaped = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;

    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      out += ch;
      escaped = true;
      continue;
    }

    if (ch === '"') {
      if (!inString) {
        inString = true;
        out += ch;
        continue;
      }
      // Closing quote only if the next meaningful char continues the JSON.
      let j = i + 1;
      while (j < raw.length && /\s/.test(raw[j]!)) j++;
      const next = raw[j];
      if (next === undefined || next === "," || next === "}" || next === "]" || next === ":") {
        inString = false;
        out += ch;
      } else {
        // Mid-prose quote the model forgot to escape.
        out += '\\"';
      }
      continue;
    }

    if (inString && (ch === "\n" || ch === "\r" || ch === "\t")) {
      out += ch === "\n" ? "\\n" : ch === "\r" ? "\\r" : "\\t";
      continue;
    }

    out += ch;
  }

  return out;
}
