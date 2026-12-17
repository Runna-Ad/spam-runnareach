/**
 * The two database steps both discovery insert paths share (a source crawl,
 * crawl-stage.ts, and the CSV upload, upload-actions.ts):
 *
 *   - read every prospect the tenant already has, for the name/domain dedupe;
 *   - save the new ones without letting one already-known domain fail them all.
 *
 * Both used to do a plain select and a plain insert. Supabase answers at most
 * 1000 rows per select, so once the tenant passed 1000 prospects (2026-10-27)
 * the dedupe missed every domain past row 1000, and the insert then hit
 * prospects_tenant_id_domain_key and failed the whole run. From then to
 * 2026-12-17 most brave_search, yellowpages_ca and Canadian google_places runs
 * failed that way. Tested in tests/discover-crawl-save.test.ts.
 */

import type { Actor } from "@/lib/actor";
import type { Database } from "@/lib/supabase/types";

type Db = Actor["supabase"];
type ProspectInsert = Database["public"]["Tables"]["prospects"]["Insert"];
export type KnownProspect = { company_name: string; domain: string | null };

/** Supabase's default "max rows": no single select returns more than this. */
export const PROSPECT_PAGE = 1000;

/** Every prospect the tenant already has, read a page at a time. */
export async function loadKnownProspects(
  db: Db,
  tenantId: string,
): Promise<{ ok: true; rows: KnownProspect[] } | { ok: false; error: string }> {
  const rows: KnownProspect[] = [];
  for (let from = 0; ; from += PROSPECT_PAGE) {
    const { data, error } = await db
      .from("prospects")
      .select("company_name, domain")
      .eq("tenant_id", tenantId)
      .order("id")
      .range(from, from + PROSPECT_PAGE - 1)
      .returns<KnownProspect[]>();
    if (error) return { ok: false, error: error.message };
    rows.push(...(data ?? []));
    if ((data ?? []).length < PROSPECT_PAGE) return { ok: true, rows };
  }
}

/**
 * Saves the rows, skipping any whose (tenant_id, domain) is already taken:
 * INSERT ... ON CONFLICT (tenant_id, domain) DO NOTHING. Returns how many were
 * actually saved, so the caller can count the rest as duplicates. Rows without
 * a domain never conflict (Postgres treats NULLs as distinct).
 */
export async function saveNewProspects(
  db: Db,
  rows: ProspectInsert[],
): Promise<{ ok: true; saved: number } | { ok: false; error: string }> {
  if (rows.length === 0) return { ok: true, saved: 0 };
  const { data, error } = await db
    .from("prospects")
    .upsert(rows as never, { onConflict: "tenant_id,domain", ignoreDuplicates: true })
    .select("id");
  if (error) return { ok: false, error: error.message };
  return { ok: true, saved: (data ?? []).length };
}
