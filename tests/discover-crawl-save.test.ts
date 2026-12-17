/**
 * Discovery crawl, end to end through runCrawlWith (lib/discover/crawl-stage.ts)
 * against a fake Supabase that behaves like PostgREST on the two points that
 * broke production from 2026-10-27:
 *
 *   1. A select returns at most 1000 rows (Supabase's default max rows), so a
 *      preload of "every prospect we already have" silently stops at 1000.
 *      With 2053 prospects, a listing whose domain sits past row 1000 looked
 *      new, and the one-shot insert then hit prospects_tenant_id_domain_key and
 *      failed the WHOLE run (brave_search 29 of 31 runs failed, week of 11-30).
 *   2. Google Places rejects a locationBias circle wider than 50 000 m with
 *      HTTP 400 "Invalid circle" (developers.google.com/maps/documentation/
 *      places/web-service/text-search). Every Mexican state bias was 60-200 km,
 *      so all 79 Mexico runs since 11-02 failed.
 *
 * The CSV upload (lib/discover/upload-actions.ts) had the same preload and
 * insert; both now go through lib/discover/known-prospects.ts.
 *
 * crawl-stage.ts and upload-actions.ts import Next, "@/" aliases and
 * extensionless paths that node cannot load here, so a loader hook (as in
 * tests/benchmark-review-ui.test.ts) loads fuzzy-dedupe, known-prospects,
 * chain-filter and google-places for real and stubs the rest (the other
 * sources, the user and the db come from globalThis.__crawl).
 */

import assert from "node:assert/strict";
import { register } from "node:module";
import test from "node:test";

const u = (p: string) => new URL(p, import.meta.url).href;
const CRAWL = u("../lib/discover/crawl-stage.ts");
const UPLOAD = u("../lib/discover/upload-actions.ts");
const PLACES = u("../lib/discover/sources/google-places.ts");
const DEDUPE = u("../lib/discover/fuzzy-dedupe.ts");
const KNOWN = u("../lib/discover/known-prospects.ts");

/** Imports loaded for real, by parent. Anything in STUB_SRC is stubbed; the rest (zod) loads normally. */
const REAL: Record<string, Record<string, string>> = {
  [CRAWL]: {
    "./fuzzy-dedupe": DEDUPE,
    "./known-prospects": KNOWN,
    "./chain-filter": u("../lib/discover/chain-filter.ts"),
    "./sources/google-places": PLACES,
  },
  [UPLOAD]: { "./fuzzy-dedupe": DEDUPE, "./known-prospects": KNOWN },
  [PLACES]: { "../fuzzy-dedupe": DEDUPE },
};
const STUB_SRC: Record<string, Record<string, string>> = {
  [CRAWL]: {
    "next/cache": "export const revalidatePath = () => {};",
    "@/lib/audit/log": "export const writeAuditLog = async () => {};",
    "./sources/brave-search":
      "export const braveIsAvailable = () => true;\n" +
      "export const searchBrave = (...a) => globalThis.__crawl.searchBrave(...a);",
    "./sources/yellowpages-ca":
      "export const searchYellowPagesCA = (...a) => globalThis.__crawl.searchYellowPagesCA(...a);",
    "./sources/denue":
      "export const searchDenue = async () => ({ ok: false, error: 'stub' });\n" +
      "export const denueIsAvailable = () => false;\n" +
      "export const deriveMexicoStateCode = () => '0';\n" +
      "export const MEXICO_STATE_CODES = {};",
    "./sources/claude-search":
      "export const searchWithClaude = async () => ({ ok: false, error: 'stub' });\n" +
      "export const claudeSearchIsAvailable = () => false;",
  },
  [UPLOAD]: {
    "next/cache": "export const revalidatePath = () => {};",
    "@/lib/auth": "export const requireUser = async () => globalThis.__crawl.user;",
    "@/lib/supabase/server": "export const createClient = async () => globalThis.__crawl.db;",
  },
};

const hooks = `
const REAL = ${JSON.stringify(REAL)};
const STUB_SRC = ${JSON.stringify(STUB_SRC)};
export async function resolve(spec, ctx, next) {
  const parent = ctx.parentURL;
  if (parent in REAL && REAL[parent][spec]) return { url: REAL[parent][spec], shortCircuit: true };
  if (parent in STUB_SRC && spec in STUB_SRC[parent]) {
    return { url: "stub:" + encodeURIComponent(parent) + "|" + encodeURIComponent(spec), shortCircuit: true };
  }
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (!url.startsWith("stub:")) return next(url, ctx);
  const [parent, spec] = url.slice(5).split("|").map(decodeURIComponent);
  return { format: "module", source: STUB_SRC[parent][spec], shortCircuit: true };
}`;
register("data:text/javascript," + encodeURIComponent(hooks));

// ── Fake Supabase ────────────────────────────────────────────────────────────

/** Supabase's default "max rows": no single select returns more than this. */
const MAX_ROWS = 1000;
const DUP_MESSAGE = 'duplicate key value violates unique constraint "prospects_tenant_id_domain_key"';

type Row = Record<string, unknown>;
type Res = { data: unknown; error: { message: string } | null };

class Db {
  tables: Record<string, Row[]> = { prospects: [], discovery_runs: [] };
  nextId = 1;
  /** Runs once, right after the first prospects select (another run saving in between). */
  afterProspectSelect: (() => void) | undefined;
  from(table: string) {
    return new Query(this, table);
  }
  id() {
    return `00000000-0000-4000-8000-${String(this.nextId++).padStart(12, "0")}`;
  }
}

class Query implements PromiseLike<Res> {
  op: "select" | "insert" | "upsert" | "update" = "select";
  rows: Row[] = [];
  patch: Row = {};
  filters: ((r: Row) => boolean)[] = [];
  range_: [number, number] | null = null;
  order_: string | null = null;
  single_ = false;
  ignoreDuplicates = false;
  returning = false;
  db: Db;
  table: string;
  constructor(db: Db, table: string) {
    this.db = db;
    this.table = table;
  }
  select() { this.returning = true; return this; }
  insert(v: Row | Row[]) { this.op = "insert"; this.rows = Array.isArray(v) ? v : [v]; return this; }
  upsert(v: Row | Row[], opts?: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.op = "upsert";
    this.rows = Array.isArray(v) ? v : [v];
    if (opts?.onConflict !== "tenant_id,domain") throw new Error(`unexpected onConflict ${opts?.onConflict}`);
    this.ignoreDuplicates = opts?.ignoreDuplicates === true;
    return this;
  }
  update(v: Row) { this.op = "update"; this.patch = v; return this; }
  eq(k: string, v: unknown) { this.filters.push((r) => r[k] === v); return this; }
  order(k: string) { this.order_ = k; return this; }
  range(a: number, b: number) { this.range_ = [a, b]; return this; }
  single() { this.single_ = true; return this; }
  maybeSingle() { this.single_ = true; return this; }
  returns() { return this; }
  then<A = Res, B = never>(ok?: ((v: Res) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve().then(() => this.run()).then(ok, bad);
  }
  run(): Res {
    const all = (this.db.tables[this.table] ??= []);
    if (this.op === "select") {
      let hit = all.filter((r) => this.filters.every((f) => f(r)));
      if (this.order_) {
        const k = this.order_;
        hit = [...hit].sort((x, y) => String(x[k]).localeCompare(String(y[k])));
      }
      const [from, to] = this.range_ ?? [0, Number.MAX_SAFE_INTEGER];
      const out = hit.slice(from, Math.min(to + 1, from + MAX_ROWS));
      if (this.table === "prospects" && this.db.afterProspectSelect) {
        const fn = this.db.afterProspectSelect;
        this.db.afterProspectSelect = undefined;
        fn();
      }
      return { data: this.single_ ? (out[0] ?? null) : out.map((r) => ({ ...r })), error: null };
    }
    if (this.op === "update") {
      for (const r of all.filter((x) => this.filters.every((f) => f(x)))) Object.assign(r, this.patch);
      return { data: null, error: null };
    }
    // insert / upsert: prospects are unique on (tenant_id, domain), like the real table.
    const key = (r: Row) => (r.domain == null ? null : `${r.tenant_id}|${r.domain}`);
    const taken = new Set(all.map(key).filter((k): k is string => k !== null));
    const fresh: Row[] = [];
    for (const r of this.rows) {
      const k = this.table === "prospects" ? key(r) : null;
      if (k !== null && taken.has(k)) {
        if (this.op === "upsert" && this.ignoreDuplicates) continue; // ON CONFLICT DO NOTHING
        return { data: null, error: { message: DUP_MESSAGE } }; // one conflict aborts the statement
      }
      if (k !== null) taken.add(k);
      fresh.push({ id: this.db.id(), ...r });
    }
    all.push(...fresh);
    const data = this.single_ ? { id: fresh[0]?.id } : fresh.map((r) => ({ id: r.id }));
    return { data: this.returning ? data : null, error: null };
  }
}

// ── Harness ──────────────────────────────────────────────────────────────────

const TENANT = "11111111-1111-1111-1111-111111111111";
type Listing = { company_name: string; website_url: string | null; domain: string | null };
const USER = { id: "22222222-2222-2222-2222-222222222222", tenantId: TENANT, role: "admin", email: "x", name: "x" };
type Stubs = {
  searchBrave: (a: unknown) => Promise<unknown>;
  searchYellowPagesCA: (a: unknown) => Promise<unknown>;
  user?: typeof USER;
  db?: Db;
};
const g = globalThis as unknown as { __crawl: Stubs };

function actorFor(db: Db) {
  return { user: USER, supabase: db, system: true } as never;
}

function braveReturns(listings: Listing[]) {
  g.__crawl = {
    searchBrave: async () => ({ ok: true, listings }),
    searchYellowPagesCA: async () => ({ ok: false, error: "not used" }),
  };
}

function seedProspects(db: Db, n: number) {
  for (let i = 1; i <= n; i++) {
    const tag = String(i).padStart(4, "0");
    db.tables.prospects!.push({ id: db.id(), tenant_id: TENANT, company_name: `Known Shop ${tag}`, domain: `known-${tag}.ca` });
  }
}

const listing = (name: string, domain: string): Listing => ({ company_name: name, website_url: `https://${domain}`, domain });

async function crawl() {
  return import("../lib/discover/crawl-stage.ts");
}

// ── 1. A known domain is skipped, never fails the run ────────────────────────

test("a listing already saved past the first 1000 prospects is counted as a duplicate, and the run saves the rest", async () => {
  const { runCrawlWith } = await crawl();
  const db = new Db();
  seedProspects(db, 1500); // production had 2053 when this was written
  braveReturns([
    listing("Bow River Bakery", "bowriverbakery.ca"),
    listing("Known Shop 1400", "known-1400.ca"), // already saved, row 1400
    listing("Prairie Pilates", "prairiepilates.ca"),
  ]);

  const res = await runCrawlWith(actorFor(db), { source: "brave_search", keyword: "bakery calgary", market: "CA" });

  assert.equal(res.ok, true, `run failed: ${JSON.stringify(res)}`);
  assert.ok(res.ok);
  assert.equal(res.candidates_new, 2);
  assert.equal(res.candidates_duplicate, 1);
  const run = db.tables.discovery_runs!.find((r) => r.id === res.run_id)!;
  assert.equal(run.status, "complete");
  assert.equal(run.candidates_new, 2);
  assert.equal(db.tables.prospects!.length, 1502);
  assert.deepEqual(
    db.tables.prospects!.filter((r) => r.discovery_run_id === res.run_id).map((r) => r.domain).sort(),
    ["bowriverbakery.ca", "prairiepilates.ca"],
  );
});

test("a domain another run saved after the duplicate check is skipped on insert, and the counts say so", async () => {
  const { runCrawlWith } = await crawl();
  const db = new Db();
  seedProspects(db, 10);
  // Another discovery run saves prairiepilates.ca between our check and our insert.
  db.afterProspectSelect = () => {
    db.tables.prospects!.push({ id: db.id(), tenant_id: TENANT, company_name: "Prairie Pilates", domain: "prairiepilates.ca" });
  };
  braveReturns([listing("Bow River Bakery", "bowriverbakery.ca"), listing("Prairie Pilates", "prairiepilates.ca")]);

  const res = await runCrawlWith(actorFor(db), { source: "brave_search", keyword: "pilates calgary", market: "CA" });

  assert.equal(res.ok, true, `run failed: ${JSON.stringify(res)}`);
  assert.ok(res.ok);
  assert.equal(res.candidates_new, 1);
  assert.equal(res.candidates_duplicate, 1);
  const run = db.tables.discovery_runs!.find((r) => r.id === res.run_id)!;
  assert.equal(run.status, "complete");
  assert.equal(run.candidates_new, 1);
  assert.equal(run.candidates_duplicate, 1);
  assert.deepEqual(
    db.tables.prospects!.filter((r) => r.discovery_run_id === res.run_id).map((r) => r.domain),
    ["bowriverbakery.ca"],
  );
});

test("a CSV upload with a row already saved past the first 1000 prospects saves the other rows", async () => {
  const { uploadProspects } = await import("../lib/discover/upload-actions.ts");
  const db = new Db();
  seedProspects(db, 1500);
  g.__crawl = { searchBrave: async () => null, searchYellowPagesCA: async () => null, user: USER, db };
  const row = (company_name: string, domain: string | null) =>
    ({ company_name, domain, website_url: null, industry: null, city: null, region: null, market: "CA" as const });

  const res = await uploadProspects({
    icp_id: null,
    rows: [row("Known Shop 1200", "known-1200.ca"), row("Bow River Bakery", "bowriverbakery.ca"), row("No Site Yet", null)],
  });

  assert.equal(res.ok, true, `upload failed: ${JSON.stringify(res)}`);
  assert.ok(res.ok);
  assert.equal(res.candidates_new, 2);
  assert.equal(res.candidates_duplicate, 1);
  assert.equal(db.tables.discovery_runs!.find((r) => r.id === res.run_id)!.status, "complete");
  assert.equal(db.tables.prospects!.length, 1502);
});

test("a run with only new businesses still saves all of them", async () => {
  const { runCrawlWith } = await crawl();
  const db = new Db();
  braveReturns([listing("Bow River Bakery", "bowriverbakery.ca"), listing("Prairie Pilates", "prairiepilates.ca")]);
  const res = await runCrawlWith(actorFor(db), { source: "brave_search", keyword: "calgary", market: "CA" });
  assert.ok(res.ok);
  assert.equal(res.candidates_new, 2);
  assert.equal(res.candidates_duplicate, 0);
  assert.equal(db.tables.prospects!.length, 2);
});

// ── 2. Google Places location bias stays inside Google's limit ───────────────

type PlacesBody = { textQuery: string; locationBias?: { circle: { center: unknown; radius: number } } };
const placesBodies: PlacesBody[] = [];
/** A placeholder, never a real key: the source only checks that one is set. */
const PLACEHOLDER_PLACES_KEY = ["placeholder", "for", "tests"].join("-");

/** Stands in for places.googleapis.com: 400 "Invalid circle" past 50 km, like the real API. */
function fakeGoogle() {
  process.env["GOOGLE_PLACES_API_KEY"] = PLACEHOLDER_PLACES_KEY;
  globalThis.fetch = (async (_url: string, init?: { body?: string }) => {
    const body = JSON.parse(init?.body ?? "{}") as PlacesBody;
    placesBodies.push(body);
    const r = body.locationBias?.circle.radius;
    if (r !== undefined && (r < 0 || r > 50_000)) {
      return new Response(JSON.stringify({ error: { code: 400, message: "Invalid circle", status: "INVALID_ARGUMENT" } }, null, 2), { status: 400 });
    }
    const n = placesBodies.length;
    return new Response(
      JSON.stringify({
        places: [{ name: `places/${n}`, displayName: { text: `Spa Ejemplo ${n}`, languageCode: "es" }, websiteUri: `https://spa-ejemplo-${n}.mx`, businessStatus: "OPERATIONAL" }],
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  }) as typeof fetch;
}

test("Google Places runs for every Mexican state send a circle Google accepts (50 km or less)", async () => {
  const { runCrawlWith } = await crawl();
  fakeGoogle();
  const failed: string[] = [];
  for (let i = 1; i <= 32; i++) {
    const code = String(i).padStart(2, "0");
    const db = new Db();
    const res = await runCrawlWith(actorFor(db), { source: "google_places", keyword: "spa", location: code, market: "MX" });
    if (!res.ok) failed.push(`${code}: ${res.error.slice(0, 80)}`);
  }
  assert.deepEqual(failed, []);
  for (const b of placesBodies) {
    if (b.locationBias) assert.ok(b.locationBias.circle.radius <= 50_000, `${b.textQuery}: ${b.locationBias.circle.radius} m`);
  }
});

test("Nuevo León still biases toward Monterrey, at Google's 50 km maximum", async () => {
  const { runCrawlWith } = await crawl();
  fakeGoogle();
  placesBodies.length = 0;
  const res = await runCrawlWith(actorFor(new Db()), { source: "google_places", keyword: "spa", location: "19", market: "MX" });
  assert.ok(res.ok, JSON.stringify(res));
  const bias = placesBodies[0]!.locationBias!.circle;
  assert.deepEqual(bias.center, { latitude: 25.6866, longitude: -100.3161 });
  assert.equal(bias.radius, 50_000);
  assert.equal(placesBodies[0]!.textQuery, "spa Nuevo León, Mexico");
});

test("searchGooglePlaces itself never sends a circle wider than Google allows", async () => {
  const { searchGooglePlaces } = await import("../lib/discover/sources/google-places.ts");
  fakeGoogle();
  placesBodies.length = 0;
  const res = await searchGooglePlaces({ query: "spa Sonora, Mexico", locationBias: { lat: 29.073, lng: -110.9559, radiusMeters: 200_000 } });
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(placesBodies[0]!.locationBias!.circle.radius, 50_000);
});
