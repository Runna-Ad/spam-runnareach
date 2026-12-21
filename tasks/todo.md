# S.P.A.M. — Current Todo

Plan file: `/Users/work/.claude/plans/users-work-downloads-spam-partner-deck-spicy-sparkle.md`
Deck: `/Users/work/Downloads/SPAM_Partner_Deck.pdf`

---

## STOPPED by Pedro (2026-12-21 17:07:15 UTC, 11:07 Calgary)
"stop spam for the time being". Inbox pedro@runnareach.com paused (reason names Pedro) and autopilot switched off (autonomy_state.enabled=false); audit rows sender_inbox.paused + autopilot.switched_off. Checked 17:17:30 UTC: 0 sends, 0 pitches, 0 AI calls since. Reply check still runs. No alarm email while stopped.
To restart (only on Pedro's word):
- [ ] Settings → Sending → Resume (or audit row sender_inbox.resumed first, then paused=false)
- [ ] autonomy_state.enabled=true
- [ ] Review the 10 drafts the kill switch pulled back from approved
- [ ] Decide first: PR #89, and which of the reply audit's five fixes (tasks/audit-2026-12-17-replies.md). PR #87 shipped 12-21 (below)

## Not sending: AI model retired + bounce pause (2026-12-17, branch fix/retired-sonnet-model)
Two causes. (1) claude-sonnet-4-5-20250929 retired 2026-11-30 → every Sonnet call 404 → templates → 0 first emails since 12-02. (2) inbox_bounces breaker paused pedro@runnareach.com 2026-12-14 13:15 UTC (ottawapropertymgt.ca mailbox full; bluemoonboutique.ca Microsoft 365 tenant with no mailboxes; 168 sends / 3 bounces since 11-19). Lesson 2026-12-17.
Pedro's calls (2026-12-17): replace with Sonnet 5.5 (not 4.6); restart the inbox right after the fix is live.
Done when:
- [x] D1 every Sonnet call sends claude-sonnet-5-5 + thinking between_tools + effort low (modelOptions, lib/anthropic/client.ts); grep: no old id in lib/app/scripts
- [x] D2 refusal = failure: structuredCall reason "refusal", plus deep research, AI search, web dive, fact research (tests/anthropic-model.test.ts, tests/web-dive-dive.test.ts)
- [x] D3 prices $2/$10/$0.10 cache read in computeCostUsd (tests/cost.test.ts fails 3/3 on old code)
- [x] D4 tsc, lint, npm test 1902/1902, npm run build exit 0 (all after the last edit)
- [x] D5a live: cost_tracking rows sub_category claude-sonnet-5-5 (follow-ups 16:00:40 and 16:07:06 UTC, ~$0.008 each), 0 [structuredCall] errors on dpl_AxTokoyXccUGj1XDE8CuaLoXR9Ap
- [x] D5b a new first draft with decision.path claude: 2 re-drafts 17:15:18 and 17:15:29 UTC (Sonnet 5.5 compose, Haiku critic pass 0.92 / 0.80, gate pass)
- [x] D6 inbox resumed 15:57:19 UTC (sender_inbox.resumed audit row under Pedro's id, cap 10); sends 16:00:41 (EN) and 16:07:07 (ES), 16:05 reply poll ok, 0 bounces
Not doing here: Haiku 4.5 → Haiku 5.5; prompt rewrites; web_search tool version.
Next Step: S.P.A.M. is stopped (12-21). Pedro decides PR #89 (alarm) and the reply audit fixes before any restart; PR #87 shipped 12-21.
Follow-ups (Pedro decides):
- [x] Re-draft the 37 outage-template prospects (28 with one draft + 9 whose one re-draft the outage ate): Pedro "Yes, rescue them", then "ship it"; PR #88 merged 17:12:38 UTC as f74ccf4, dpl_5ib6Dq9nniuZNss25DGkszjXZ5Dt READY; first tick 17:15: 2 re-drafts, both AI-written and reviewed, tick no error. The rest go at up to 10/day.
- [ ] Deferred from PR #88's review: the 500-row re-draft scan now starts at 1 day old and could fill with young writing rejections (76 rejected first drafts in 30 days today, far below 500)
- [ ] Health alarm when every new draft falls back to a template / an AI call returns not_found_error: PR #89 (branch claude/youthful-feynman-e43c91), CI green, not deployed. Ship only after an AI-written reviewed first draft exists (true since 17:15 UTC 12-17), or it fires once for the old outage
- [x] Discovery sources: brave/yellowpages/CA Places runs aborted on "duplicate key prospects_tenant_id_domain_key" (the dedupe read stopped at 1000 rows), MX Places on "HTTP 400 Invalid circle" (radius over 50 km). PR #87 shipped on Pedro's "ship it" 2026-12-21: squash-merged 17:28:56 UTC as eb10e5d, dpl_EYQVDUsz2ngMzdED4wMCw8r3P4ze READY, no migration. Checked before merging: prospects_tenant_id_domain_key is a full UNIQUE (tenant_id, domain) constraint (so ON CONFLICT DO NOTHING matches it); only trigger is BEFORE UPDATE; typecheck + npm test 1913/1913 on the PR merged with f74ccf4. After (17:36 UTC): 0 runtime errors since 17:29; heartbeats ok on the new build (autopilot-tick 17:30, send-queue 17:30, web-dive 17:33, replies-poll 17:35); still stopped, 0 sends / pitches / AI calls / discovery runs since 17:07.
- [ ] Prove PR #87 live: no discovery run happens while the autopilot is off. On the first run after restart (or one started by hand in /discover), check discovery_runs: status complete, no "duplicate key" / "Invalid circle" error. A week after: the new-per-run query in PR #87's description.
- [ ] DENUE (Mexico government directory): needs a new free INEGI token + the one-line User-Agent change; Pedro decides whether to keep it
- [ ] Reply audit 2026-12-17 (`tasks/audit-2026-12-17-replies.md`): 5 human replies in 911 emails, 0 interested, free check 0 uses since June; five free fixes ranked (1 seed test, 2 strip marketing/phishing signals, 3 ask for a reply in under 80 words, 4 write to owners in 2-3 industries, 5 Pedro's 2-minute Gmail search in pedro@runnareach.com). Pedro picks
## Review (2026-12-17)
Shipped PR #85 as c7d902f. Checks: tsc, lint, 1902/1902 tests, build, CI 3/3; reviewer agent: 0 critical/serious, 4 refusal improvements applied, prefix-match suggestion rejected (Sonnet 5 rejects between_tools). Tech debt: @anthropic-ai/sdk 0.40.1 has no types for thinking between_tools / output_config (one documented cast in modelOptions).

## Sending paused: Safe Browsing flag on runna-check.vercel.app (2026-11-13, PR #79, branch fix/link-host-lock)
pedro@runnareach.com paused since 2026-11-11 15:30 UTC. Google blocked all 4 first emails because the link address is flagged as phishing (its main page opened the sign-in page). Diagnosis in lessons.md 2026-11-13.
- [x] Ship PR #79 (Pedro's "ship it" 2026-11-13): merged 16:47 UTC as 67e3844, dpl_Far14nErJZ1dptWbYa66ZwVMGBti Ready; live: runna-check `/`, `/sign-in`, `/dashboard` → 404, `/r/<code>` → 302, `/api/unsubscribe` → its page, ownership file → 200; spam-runnareach unchanged
- [x] Search Console (Runna Advertising account): property https://runna-check.vercel.app/ verified (HTML file, keep `public/googlef5439ad9e6d54e3a.html`); issue "Deceptive pages", samples `/` and `/sign-in?next=/dashboard`; review requested 2026-11-13 ~17:00 UTC ("Request submitted successfully")
- [x] Google's review: runna-check cleared (Transparency Report clean 11-17, still clean 11-19)
- [x] Google cleared runna-check (Transparency Report "No unsafe content found", Search Console "No issues detected", read 2026-11-17 16:30 UTC)
- [x] Inbox resumed 2026-11-17 16:31 UTC at daily_cap 10 (Pedro: "Resume at 10/day"), `sender_inbox.resumed` audit row under Pedro's id; first sends 16:37 (follow-up) and 16:40 (first email), 16:45 reply poll: 0 bounces, 0 NDRs
- [x] ~~Thu 11-19: raise daily_cap to 30~~ not done: the inbox paused again 11-19 15:15 UTC (2 hard bounces in 22 sends, both site typos of info@: nfo@sundialhotel.com, inf0@theheroacademy.ca). Lesson 2026-11-19
- [x] Inbox resumed 2026-11-19 16:35:39 UTC at daily_cap 10 (Pedro: "Resume + fix"), `sender_inbox.resumed` audit row under Pedro's id; first send 16:37 (reception@mllawcorp.ca), 0 bounces as of 16:45 UTC
- [x] Typo fix PR #83 shipped (Pedro's "ship it" 2026-11-19): merged 16:50 UTC as e7d826b, dpl_AT4Ur7sqHMSHqEgbqQLrneqtcZvs Ready (production, aliases runna-check + spam-runnareach). `dropRoleTypos` in lib/research/email-utils.ts, applied in scraper.ts
  - Review: CI typecheck + lint + tests pass (1896/1896); the Sundial-shaped scrape test fails on the old code; live: spam-runnareach /sign-in 200, runna-check / 404, ownership file 200; 0 runtime errors since 16:50 UTC. Not checked live: the scraper path itself (runs on the next research batch). Existing contact rows unchanged; the 3 typo addresses were already suppressed
- [ ] Raise daily_cap back to 30 after a clean stretch at 10/day (manual; scheduled tasks are refused)
- [ ] Optional, Pedro decides: re-pitch Sundial Hotel, The Hero Academy, Atwood Law at their real info@ (suppressed for a year by their own typo)
- [x] 4 do-not-contact rows from 2026-11-11 removed (Pedro's OK, 2026-11-13 ~18:00 UTC); the 4 companies back to `pitched` (no cooldown), follow-ups still paused, their bounce events flagged `sender_block`; audit `prospect.status_changed` under Pedro's user id
- [x] PR #80 shipped (Pedro's "ship it" 2026-11-13): merged 17:29 UTC as b4cc3bd, dpl_GwZetMdnWY6JfKxn3zorAbvvES6y Ready; first reply poll on it 17:35 UTC ok, no error, 4 restored addresses still off do-not-contact. Gmail refusing to send our email (`isSenderSideBlock`) now pauses follow-ups only; breaker still counts it and its reason names it. 5.7.520 forwarding refusals stay hard bounces (the mail will keep failing). Not checked live: the new breaker wording (shows only on a new trip)
- [ ] Optional, Pedro decides: re-pitch the 4 companies once runna-check is clean (none of them ever received the first email)

## Only say what we can prove (CrushCamp hard no, 2026-11-09) — BUILT on feat/proven-facts, not committed

Why (Pedro, 2026-11-09): CrushCamp replied "Squarespace is already fully mobile optimized… remove us". Pedro: "whatever we claim we are 100% sure its correct and if not default to offering services in general", then "option 1 but with a deeper search than just checking their website… do a deep dive on the web and if we cant find anything other than the website fine but look 1st".

What went wrong (measured 2026-11-09, prod):
- The phone-setting check (`detectViewport`, lib/research/site-crawl/detectors.ts:519) accepts only `width=device-width`. CrushCamp's tag is `initial-scale=1` (standard Squarespace). 26 of 574 crawled sites read "no phone setting"; 16 of those are working Squarespace / Duda / WordPress sites (1 real case: Patient Networks, `width=1024`; 9 had no tag).
- Research's "Poor mobile conversion" pain had as evidence a sentence our own AI wrote (the deep-research pitch hook). The writer may state an evidence_quote as seen unless `isAdviceQuote` catches it; this one wasn't caught. The site showed Mindbody booking + a Momence shop, and nothing compared the two.
- Stock prompt lines "We work with [industry] businesses on exactly this" / "We do this kind of work for…" (claude-composer.ts:400, :408): one of them is in 73 of 81 problem-led first emails since 2026-10-15.
- "Hi Sweat,": `sweat` is in the 60k-word names list, so `emailGreetingName` greeted it.
- 19 of 81 problem-led first emails since 2026-10-15 contain "I didn't see / no hay…" wording (a claim built on something the crawler did NOT find).
- The follow-up "pain" note, the nudge and reply drafts also read research pains (followup-composer.ts:156-175, nudge/route.ts:159, send-reply-action.ts:338, poll/route.ts:651).

Rule after this change: an email says something about the business only when we can show where it came from (their site, or another web page about them, with the link and the exact text). Absences and research guesses are never said. No proven problem → the capability (showcase) email.

Parts:
1. Phone-setting check: a viewport tag counts as phone-ready unless it sets a fixed pixel width.
2. Greeting: never a name from a one-word address (sweat@, alexandra@); first.last@ and real full names still greet.
3. One "proven facts" list (new pure module) that every writer gets: site facts of kind "seen" + web facts that passed the source check. No absences, no research pains, no pitch hook; what_they_do with guess clauses removed (likely, suggests, appears, probably, seems, "No visible…", "Tech:").
4. Web deep dive (new): once per prospect, right before its first draft (only prospects we will email), stored 60 days in a new table (migration 0055). Claude web search, same pattern as weekly fact research (lib/benchmarks/research.ts). A fact is kept only when: its URL is one the search returned, a citation from that URL contains the quoted text, every number in the fact is in the quote, and the quote or URL ties to THIS business (its domain, or its name + city). Fails closed. Cost recorded like fact research. Not enough AI budget left → the prospect waits for the next day (look first).
5. Choosing the email: problem-led only when a proven fact shows a problem or an opening; otherwise the capability email, which may open with one proven fact. Forced capability emails are left out of the first-vs-follow-up showcase test.
6. Prompts (EN + ES): remove the two stock experience lines; claims about the business only from proven facts.
7. Send gate (code, not the AI reviewer): `absence_claim` ("I didn't see", "couldn't find", "no vi", "no encontré"…) and `track_record_claim` ("we work with [X]s", "we do this kind of work for", "trabajamos con…") hold the email.
8. Same proven-facts list in the follow-up writer, nudge, reply drafts and the website pitch path.

Done when (each item names its proof):
- D1 `npm test` green + new tests: CrushCamp's tag and the Duda/WordPress tags read phone-ready, `width=1024` does not (new test fails on today's code).
- D2 Test: sweat@ → team greeting; john.smith@ → "John".
- D3 Test: CrushCamp's stored research + crawl give a proven-facts list with no "mobile" item and no research pain.
- D4 Test: the web-dive keep-check drops a fact whose quote is not in a citation, whose URL the search didn't return, or that names another business; keeps a cited, matching one.
- D5 Sample run (real Claude, nothing saved or sent) on 10 recent prospects incl. CrushCamp: every kept web fact opened and checked by me against its page; cost per prospect measured.
- D6 Test: no proven problem → capability email; send gate holds both new codes on today's CrushCamp email text.
- D7 Parity sweep: every writer that reads research listed with the facts source it now uses.
- D8 `npm run typecheck`, `npm run lint`, `npm run build` clean; reviewer agent pass on the diff.
- Not doing: no paid service; no rewrite of stored crawl rows (absences stop reaching writers anyway); no change to the $3 daily AI cap without Pedro's word.

Cost (measured): Claude web-search calls today (weekly fact research, Sonnet, 4 searches) cost $0.20-0.22 each. First drafts last week: 10-24/day. Busy-day AI spend: $2.77-2.93 of the $3 cap. A dive on every first draft ≈ +$2-4/day (Sonnet); Haiku estimated about half (not measured).

Decisions (Pedro, 2026-11-09): Claude web search for the deep dive; raise `ANTHROPIC_DAILY_USD_CAP` from $3 to $5 at ship (not before; the sample run measures the real cost first). Built here as one change with a reviewer (parts 3, 5, 6, 8 share the writer files, so splitting them would mean merges).

Progress (branch feat/proven-facts, nothing committed):
- [x] Part 1: `viewportPhoneReady` in detectors.ts; site-facts.ts re-reads stored viewport tags (old rows fixed at read time). Tests: tests/site-crawl-detectors.test.ts (2 new, failed on old code), tests/site-facts.test.ts.
- [x] Part 2: one-word addresses never greet by name (greeting-name.ts); greeting tests updated (sweat@, lake@, cullen@, juan@ → team).
- [x] Part 3a: lib/pitches/proven-facts.ts (`provenFacts`, `hasProvenHook`, `cleanWhatTheyDo`) + tests/proven-facts.test.ts (CrushCamp fixture).
- [x] Part 3b (proveInputs on both paths; composer/critic payloads carry web_facts + hooks): wire into pitch-stage.ts (generatePitchWith ~L176-450 AND rewritePitchWithAngleWith ~L877-936): GeneratorInputs.pains = [] for writers; site_facts = seen-only proven; web_facts added; what_they_do cleaned; composer no_case_studies check (claude-composer.ts:130) allows proven facts; critic (review.ts:72, :243) and gate (gate.ts:183-190) drop pain quotes.
- [x] Part 5 (countsForShowcaseTest in lib/learning/outcomes.ts, tested): no hasProvenHook → showcase "first" forced, `decision.showcase_forced = true`; learner (lib/autopilot/learn.ts:242) skips forced for writer.showcase.
- [x] Part 6 (v3.5; showcase prompts untouched): prompts: remove intro "We work with [industry]…" + proof "We do this kind of work for…" (claude-composer.ts:400,408 + ES pack); FACTS rules → proven facts; bump PITCH_PROMPT_VERSION; showcase prompt hashes pinned in tests/site-facts-writer.test.ts.
- [x] Part 7 (tests/proven-claims-gate.test.ts, fails on old code): gate codes absence_claim + track_record_claim (block, writer-fixable) in send-gate.ts; test on CrushCamp's sent body.
- [x] Part 8 (helper agent; plus its 10 findings fixed: curly quotes, more absence patterns, track-record noun rule, showcase opener v2 "Small teams get a lot more done…", gate numbers from cleaned what_they_do only, no benchmarks without a pain, rewrite-angle directive, breakup template, no-repeat line): follow-up pain mode (followup-composer.ts:156-175), nudge (nudge/route.ts:159), reply drafts (send-reply-action.ts:338, poll/route.ts:651): proven facts, no research pains.
- [x] Web dive (merged from the worker's worktree as a patch; webFactsFor wired into both draft paths; `match` → pitched after a draft; match counted as pitches waiting in maybeStartDiscovery; cost type web_research): worker running in its own worktree (brief tasks/briefs/web-dive.md, local mode, uncommitted). Merge its diff, then wire `webFactsFor` into pitch-stage beside siteFactsFor.

Checks (2026-11-09, after the last edit): `npx tsc --noEmit -p .` clean; `npm run lint` 0 errors; `npm test` 1823/1823; `npm run build` exit 0 (route /api/research/web-dive listed).
Noticed by the web-dive worker, still open: `match` is not in lib/today/queries.ts or lib/analytics/queries.ts; the discovery run summary says "N pitched" for prospects still waiting for checks (lib/discover/run-summary.ts); PAST_PIPELINE (lib/prospects/status.ts) has no `match`, so a hand-picked pipeline re-run researches a waiting prospect again; lib/anthropic/cost-tracking.ts:65 comment says the default cap is $5 (code default $6).
Known gaps (re-review 2026-11-09): a prospect whose first draft failed twice shows "Waiting for checks" like one still on its way (nothing reads autopilot.first_draft_gave_up); a tenant with no autonomy_state row is never drafted by the tick; cleanWhatTheyDo fails closed and drops real descriptions ("Panadería sin gluten", "The only kosher deli", "Not-for-profit daycare"): vaguer emails, never wrong ones; the no-website email still asks for a call ("Worth a quick chat?") instead of the free check.
Known gaps: reply drafts are not gated by the send check (a person approves each one; pre-existing); a web fact's one-line summary is the AI's wording (its quote is checked word for word); free-check link still pre-fills from the research pain label; `match` missing from /companies filters, funnel and Today lists; no alarm for prospects stuck in `match`.
Sample run (Pedro, needs .env.local; nothing saved or sent):
  node --env-file=.env.local --experimental-strip-types scripts/web-dive-samples.ts d11d3a47-7808-4194-9ccf-f8c5e1622ad6 1fe788e0-3a12-4b52-aedf-6a9de30c9688 c074a635-9ebe-40c7-934f-da9d955368e5 322065bf-e369-42f3-a91a-b03c0538b1ad 612e521a-2728-409a-bac8-f01fbf7df6bd cc19ed1a-e6c0-4bc0-93e5-2812e5b76a67 88be40da-cc68-4118-80c2-4854d4f720b1 13c0664f-db9a-434e-b0d4-44e0846a68e4 874ad756-e3c5-4ebb-a6a0-c3ea5a99bf60 dbbfe3a8-08a1-49bf-9254-65152d630455
Ship order: code deploy (Pedro "ship it") → migration 0055 → ANTHROPIC_DAILY_USD_CAP 3 → 5 in Vercel.

Sample run (Pedro, 2026-11-09, 10 prospects, $1.94, $0.19 each): 9 facts kept, 0 fit to send (3 employee reviews labelled "problem", an auto-written aggregator summary, 2 pages now 404, a 2020 article on a dead site, Birdeye template text). Reviewer (2026-11-09): fix-then-merge, 5 blocking.
Decision (Pedro, 2026-11-09): "Ship it switched off": the web search ships behind WEB_DIVE_ENABLED (unset = off, $0); the site look still runs before every first email.

Before switching the web search on (branch feat/web-dive-tighten from main 885affe, 2026-11-09, nothing committed yet):
- [x] Name in the QUOTE (match.ts tieToBusiness): the title alone counts only on their own social profile (match.ts isOwnProfile, see the review line below); the city counts only from the quote; possessives ("CrushCamp's") count. The listicle probe ("…CrushCamp, Fit Lab…" + a Fit Lab quote) is dropped; its CrushCamp line is kept. Tests: tests/web-dive-keep.test.ts.
- [x] Writers and the critic see quote + url + hook only, never the dive's `fact` sentence (claude-composer.ts webFactsPayload; prompt "A web fact is its quote and nothing more"); pitch-v3.6-2026-11-09. `kind` checked coarsely against the quote (match.ts kindFromQuote, EN + ES): no cue word → kept as "context". Tests: tests/site-facts-writer.test.ts, tests/web-dive-keep.test.ts.
- [x] Source rules (match.ts blockedSource): Indeed /cmp/ pages, Glassdoor, Comparably, Kununu = employee reviews; Wheree, Tracxn, ZoomInfo, Birdeye, Cylex, Canpages, CompaniesUp, RocketReach, SignalHire, Owler, Crunchbase, Manta, Bizapedia, Hotfrog, Brownbook, Cybo = auto profiles. Whole sites also go in the search tool's blocked_domains (plain hostnames only). page_age kept (research.ts readEvidence) and stored as page_date; problem needs ≤ 365 days, opening ≤ 180, re-checked at draft time.
- [x] The page still loads before a draft uses it (usable.ts pageCheckWith on the crawler's fetch): HTTP 200, same host, path and query (no redirect to a login wall, a jobs list, another job or another site), no "not found / expired" in the title or the visible text. Fails closed: a site that blocks robots (Yelp 403, LinkedIn 999) is not used.
- [x] Budget (run.ts budgetStop): MIN_CAP_LEFT_USD $1; the dive's own rolling-24h ceiling DIVE_BUDGET_24H_USD $2 (a dive starts while ≤ $1.70 spent by dives, from cost_tracking entity_type web_research). Tests: tests/web-dive-dive.test.ts.
- [x] webFactsFor(db, tenant, prospect) re-matches every stored fact to the prospect's CURRENT name, city and domain (usable.ts usableNow), then checks the page; both draft paths call it after the prospect loads. storedWebFacts is the raw read. Tests: tests/web-dive-usable.test.ts.
- [x] Reviewer (Opus, 2026-11-10): fix-then-merge, 1 blocking, fixed: a hashtag/search/explore page (youtube.com/hashtag/crushcamp, x.com/hashtag/…, reddit.com/search/…, instagram.com/explore/tags/…) counted as their own profile, so a quote naming nobody passed. Now only a social site whose path STARTS with the domain label (or company/pages/c/user + label) is their profile (match.ts isOwnProfile); a bare directory slug (yelp.com/biz/crushcamp) never is. Also fixed from its optional list: praise is not a problem ("can't wait", "no wait", "never disappointed"; bare "late/slow/never" no longer count), "second to none" / "new moms" are not openings; quotes shaped like an absence ("doesn't offer online booking", "no cuenta con") are dropped (absence_claim); the page check compares the query (indeed viewjob?jk=) and reads the visible text for "this job has expired / this page isn't available"; Spanish, abbreviated and month-year page dates read; the dive's spend read is tested with mixed rows and shares one constant with the dive (WEB_DIVE_COST_ENTITY); the rewrite's 45 s deadline counts from the action's start; a stage test drives both draft paths through webFactsFor.
- [ ] Known, not fixed (grade these in the sample): a name that is the start of another business's name ("CrushCamp Kids in Calgary…") still matches; a quote naming two businesses ("Fit Lab, near CrushCamp in Calgary, just opened…") is kept for CrushCamp; the source list is a deny-list (an unlisted aggregator gets through unless its text is shaped like an absence). The ceiling is "about $2": a long-context dive (~$0.40) or a hand call beside the cron can end a few cents over.
- [ ] Not built (optional): the showcase email opening with one proven fact.
- [ ] Pedro: one more real sample with the "Sample run" command above (same 10 ids). Until this branch is merged, run it from the worktree with the main folder's env file: `cd /Users/runna/Projects/S.P.A.M/.claude/worktrees/sharp-joliot-466ee2 && node --env-file=/Users/runna/Projects/S.P.A.M/.env.local --experimental-strip-types scripts/web-dive-samples.ts` followed by the same 10 ids as the "Sample run" line; grade every line marked "WOULD REACH A DRAFT"; the script prints the cost per prospect. Expect fewer facts than last time (the page check drops sites that block robots). Also check no dive comes back "failed (call failed: 400 …)": that would mean the search tool rejected blocked_domains.
Sample run #2 (Pedro, 2026-11-10, same 10 ids, tightened code): 10 dives, 0 failed (blocked_domains accepted), $2.2457 total, $0.2246 per prospect ($0.185-0.280, 13-25 s each). 27 candidates: 1 kept, 26 dropped (quote_not_in_citation 14, name_not_in_quote 9, number_not_in_quote 1, quote_too_short 1, not_tied_to_business 1). The kept fact, graded on its page by Claude: Allen & Associates' own Yellow Pages blurb, "has been servicing the Dawson Creek area for over 50 years", true and theirs, a context fact. 0 problem or opening facts, so 0 of the 10 first emails would change: with no problem or opening the capability email goes out, and it does not use web facts (item 6 not built). Found and fixed: "Cook Roberts LLP" never matched "Cook Roberts" (LLP, LP, PC, PLLC, SAPI de CV added to the legal endings); HTML entities ("Allen &amp; Associates") decoded in names, quotes, titles and what is stored.
Recommendation (Claude, 2026-11-10): keep WEB_DIVE_ENABLED off. On this evidence it would spend about $2 a day of the AI budget and change no email.
Checks (2026-11-10, after the review fixes and the sample fixes): tsc clean, eslint clean, `npm test` 1882/1882, `npm run build` exit 0.
Checks (2026-11-10, after the review fixes, before the sample): `npx tsc --noEmit -p .` clean; `npx eslint .` clean; `npm test` 1879/1879; `npm run build` exit 0.

### Review (2026-11-09)
- D1 phone setting: tests/site-crawl-detectors.test.ts (failed on old code) ✓
- D2 greeting: sweat@ → team, john.smith@ → John (tests/greeting-rule.test.ts) ✓
- D3 CrushCamp's stored crawl + research → no absence, no research pain, no hook → capability email (tests/proven-facts.test.ts) ✓
- D4 web-dive keep check: 15 tests incl. same name in another city ✓ (title-only tie gap deferred, see above)
- D5 real sample (Pedro): 10 prospects, $1.94, 0 of 9 kept facts fit to send → web search ships OFF ✓
- D6 no proven hook → showcase forced; gate holds CrushCamp's sent body on absence + track record + greeting ✓
- D7 parity: first draft, rewrite, autopilot rewrite/re-draft, follow-up, nudge, reply drafts, no-website pitch, templates, exemplars all read proven facts only; reply drafts are not gated (a person approves each) ✓
- D8 after the last edit: tsc 0, lint 0 errors, npm test 1852/1852, npm run build 0; independent review twice (fix-then-merge → all blocking fixed) ✓
Prompt versions: pitch-v3.5-2026-11-09, showcase-v2-2026-11-09, website-v3-2026-11-09.
Ship notes: approved/scheduled pitches written under the old rules are re-checked at send and go back to drafts (one-word greetings, the two new codes); that is expected.

Next Step: PR #76 open (d5b9ca0). Pedro's "ship it" → deploy, apply 0055, cap $3 → $5 only when the web search is switched on (with it off, the cap can stay at $3).

## Thank-you for wrong-person replies + sign-off footer (branch feat/forwarded-thank-you, 2026-11-09)

Why (Pedro, 2026-11-09): Desloges reception forwarded our email to management and the reply only got a "Wrong person" flag; Pedro wants a quick thank-you. Footer: the full Mexico City address looked off on Canadian emails; CASL still needs an address, so Pedro chose a Canadian address on English emails and a sign-off line first.

- [x] wrong_person replies get a thank-you draft (approved by a person, like every reply draft); nudge cron skips them; "Write a thank-you / Write a reply" button for replies with no draft; department names never greeted
- [x] Footer: "Runna Advertising · Mexico · Canada · runnik.ca" (ES: México · Canadá · runna.com.mx), then the address, then unsubscribe; contact email only when no website
- [x] Tests: npm test 1733/1733, tsc, eslint clean
- [x] Calgary mailing address on English emails: `4550 112 Ave SE, Calgary, AB, Canada` (Pedro, 2026-11-09), in `SENDER_DEFAULTS.mailingAddressEn`
- [ ] Optional: postal code for the Calgary address
- [x] Shipped 2026-11-09 (PR #74, c97eb49); real AI thank-you checked in prod (greeted Adele by her signed name, no pitch) and sent 17:04 UTC
- [ ] Inbox: the reply panel is hidden below ~1000px window width (pre-existing); show it as a drawer or stack it under the list

## runna-hunter audit (2026-11-09)

Funnel, last 30 days: 159 emails carried the link, 0 could auto-run (S.P.A.M. never sends `size`; the Hunter auto-runs only with industry + size + timesink); 22 clicks on 7 emails, 15 from one scanner; 0 real scans since 2026-06-25. A complete test link worked end to end (both test rows deleted on Pedro's OK, 2026-11-09). 55 of 159 links say `industry=other` (logistics, outdoor retail, colleges, industrial, distributors; "panadería" and "asesoría fiscal" are mapping misses).

- [x] Email links start the audit without the size answer (2–10 + size switch); a scan saves only after a real interaction (runna-hunter PR #1, f13ab88, verified live 2026-11-09)
- [x] Week of 2026-11-16: compare tracked clicks with `hunter_scans` rows carrying `ref` (is anyone getting through now?): answered by the 2026-12-17 reply audit: 0 scans since 2026-06-25, 0 with a pitch code, while 18 first emails show a click since 10-19 (many look like link scanners)
- [ ] Abuse guards: limit /api/generate and /api/recommend by their own calls, cap payload size, fail closed; contact form trap field + per-IP cap + save the lead before emailing; scan.js re-checks every redirect, ports 80/443 only
- [ ] Contact form sends `ref` (the saved scan now holds the final findings, done in PR #1)
- [ ] Honesty: Flash/table/analytics detection false positives; http fallback for http-only sites; benchmark stats from the approved library; La Comer proof MX only; Pedro decides whether the "no named clients" pitch rule covers the Hunter
- [ ] Catalog rebuilt from `lib/runna/capabilities.ts` (Daily Briefings, paid media strategy, email/lifecycle, brand identity, video studio missing); new industries for logistics, manufacturing/industrial, distribution, education
- [ ] Model id out of the code (env), current model, tested after the swap; Spanish leftovers on the CA page (tab title, logo label, first "Analizando" frame)
- [ ] Pedro: runna-hunter is a PUBLIC repo (survey 2026-10-29) and its catalog names clients

## AI showcase email (branch feat/showcase-email, 2026-10-29)

Why (Pedro, 2026-10-29, from a TCN "AI with compliance built in" email): an email that opens on "want to use AI but not sure where it helps?" and shows real builds, picked for the prospect's industry, with how the AI learns from their own data. Test: "as first email and in the other half as a follow up email."

Decisions: plain text, same length rules as the first email; builds described by what they do, never by name (2026-07-22 override); the CTA stays the free check. The test is the ORDER: arm `first` = showcase → pain-led nudge → breakup; arm `followup` = today's first email → showcase → breakup. Half and half (uniform among active arms), so the learner's retire rule can still end a loser automatically.

- [x] `lib/runna/builds.ts`: the build library (EN + ES, industries, universal flag) + `pickBuilds` (pure)
- [x] `INTERNAL_NAMES`: every build's product name (Greenlight, Brookbook, SnapTrack, MatchBot, Command Center…)
- [x] Learner `writer.showcase` (arms `followup` champion, `first` challenger): seeded, chosen half and half, scored by `learnFromOutcomes`, shown on /learning
- [x] Composer: showcase variant prompt (`SHOWCASE_PROMPT_VERSION`), builds in the payload, `builds_used` checked against the offer; no benchmarks, guidance or exemplars on it
- [x] Critic: builds in its payload; a past-work sentence must match one; relevance = their industry / what they do
- [x] Pitch stage: arm chosen (a rewrite keeps the held draft's arm); decision record carries the arm, builds offered and used
- [x] Follow-up step 2: `followup` arm → showcase follow-up; `first` arm → pain-led nudge; fallback recorded on the sent event (no silent fallback)
- [x] Exemplars never mix the two styles; presend guardrail picks the newest prompt among guidance-arm drafts only
- [x] Tests for each piece; `npm test`, typecheck, lint, build

Verification: unit tests (library rules: no digits, no banned words, no product names; pickBuilds per industry; arm choice half and half; follow-up mode per arm); one real showcase email EN + ES per arm through the composer + critic + gate with a test prospect (not sent), shown to Pedro before any ship.
- [x] Reap: code-health + security reviews; fixed: false "learns" claims, unreviewed showcase follow-up, advice quote in the pain note, internal-name gate vs the prospect's own name, fallback dilution, silent arms read, length, CTA wording, subjects implying work done for them, dealer map for dealerships
- [ ] Follow-ups from the security review (pre-existing for the pain prompt too): escape ``` in payload strings, cap what_they_do (~400 chars), a gate rule that blocks any URL other than the tracked Hunter link
- [ ] Pedro: Runna-Ad/greenlight, runna-barcode-studio, runna-hunter, runna-pitch, runna-website are PUBLIC repos; greenlight and barcode-studio docs name clients, barcode-studio documents an unauthenticated download link (survey 2026-10-29)
- [x] Pedro read the sample emails (`scripts/showcase-samples.ts`, five runs). Run 5: Spanish first email pass 0.92, law-firm showcase follow-up pass on its first try, pilates first email held 0.72 (goes to the approval queue). Pedro: "Commit as is".
- [x] Reviewer tags each issue (`about`); in a showcase email code never lets `offer` or `set_wording` hold it (criticVerdict). Showcase follow-ups get one rewrite with the gate's and the reviewer's reasons (reviseShowcaseFollowup)
- [ ] Optional, Pedro declined for now (2026-10-29): count what a tool would catch or prevent ("before someone slips through") as `offer`, not `this_business`; print each issue's tag in the sample script
- [ ] Not enforced: house style says subjects are lower case; the showcase writer sometimes capitalizes ("where AI fits at Core Lab Pilates"). Reviewer calls it polish only
- [ ] PR from feat/showcase-email, then ship on Pedro's "ship it": merge, deploy READY. No migration: the arms seed themselves on the first pitch.

Next Step: open the PR when Pedro says so.

## Quiet hours: Vercel CPU (branch perf/quiet-hours-cron, 2026-10-26)

Why: Vercel's free team hit 75% of its 4h Fluid Active CPU. pg_cron woke this app ~2,300 times a week.

- [x] 0053: tick and reply poll keep their pace in the send window; outside it, close / evening / morning / pre-window runs (polls 1,008 → 252 a week, ticks 672 → 183)
- [x] Health check reads several schedules per job; autopilot_stopped counts missed scheduled ticks, not hours
- [x] Sentry includeLocalVariables off (measured 0.95s vs 0.67s CPU per cold start)
- [x] Review fixes: Monday 01:15 digest tick, 23:15 close tick (UTC-day breakers), 14:45 pre-window tick (kill switch), /inbox reply asks Gmail for unread mail first, unsubscribe page says "within 24 hours"
- [x] BOUNCE_REPAIR_WINDOW_MS widened to 26h (Pedro, 2026-10-26: keeping dead addresses off sends wins over a /compliance removal sticking)
- [x] Calendar sync and health check: hourly 15–23 UTC on weekdays + once a day at 13:05 / 13:25 (168 → 52 a week each, Pedro 2026-10-26)
- [x] Docs carry the new pace (project-state.md tick + scheduler lines, briefs/_core-context.md)
- [ ] Ship (Pedro said "ship it" 2026-10-26), in this order: merge, deploy READY, THEN apply 0053 and verify the twelve schedules. Tell the batch 9 conductor that 0053 is taken.
- [ ] After ship: read `net._http_response` for the first quiet runs (23:05 poll, 23:15 tick, 23:25 health, 01:15 tick)
- [ ] Not checked: per-project CPU and the reset date (Vercel dashboard Usage page, needs Pedro's login)

Not fixing (review 2026-10-26): dropping the 13:05 pg_cron poll because vercel.json also polls at 13:00 (Vercel's free plan fires that cron at a fixed random minute inside the hour, so it can land after the 13:15 tick).

## Phase 0 — Foundation (shipped)

### Code scaffolding (complete)
- [x] Create tasks/ folder + seed lessons.md / research.md / todo.md
- [x] Log PEDRO_OVERRIDE about hallucinated prior handoff
- [x] Root configs (package.json, tsconfig, next.config, postcss, .gitignore, .env.local.example)
- [x] Directory structure (app/, components/, lib/, supabase/)
- [x] globals.css with Tailwind 4 @theme tokens + Geist fonts + Rünna brand palette
- [x] Root layout.tsx + redirect page.tsx
- [x] Dashboard layout shell (Sidebar, Topbar, UserMenu)
- [x] lib/utils.ts + lib/supabase/ (browser, server, service-role, actions, types)
- [x] UI primitives: Button, Card, Chip, EmptyState, Kbd
- [x] Keyboard shortcut registry (inside sidebar ⌘\)
- [x] 14 placeholder route page.tsx files
- [x] Supabase migrations: 0001 schema (~28 tables, RLS, pgvector), 0002 rebrand, 0003 refresh case studies
- [x] seed.sql (tenant, brands, services, pain taxonomy, ICPs, prompts, blackouts)
- [x] Case studies refreshed: 20 active rows from real Rünna 2026 ESP deck
- [x] /design showcase route
- [x] README.md
- [x] Auth flow: sign-in, sign-up, email domain allowlist, Pedro exception
- [x] Playwright + auth screenshot utility
- [x] Typecheck + Next 16 proxy convention + end-to-end green
- [x] Git init + several commits

---

## Active slice — /case-studies CRUD

Build grid of all 20 seeded cases with click-to-edit drawer, using data already in DB.

### Scope (agreed with Pedro)
- Drawer-based edit (not /[id] page) — 20 fixed cases, drawer lets you bounce between them
- Update only — no create/delete this slice (seed is fixed; prevents accidental portfolio damage)
- EN/ES completeness chips as indicators only — no "Translate with Claude" button yet (Anthropic key not in)
- Logo-or-initials fallback (all 20 rows have null logo_url, confirmed)

### Tasks
- [x] Add Drawer UI primitive (radix-dialog right-side sheet)
- [x] Add Input, Textarea, Label primitives
- [x] Server actions: list case studies w/ pain tags + services, updateCaseStudy, updatePainTags
- [x] CaseStudyGrid component (cards with logo/initials, hero metric, pain chips, EN/ES chips)
- [x] CaseStudyEditDrawer (form covering all EN/ES fields + pain tag selector + measurable results)
- [x] Wire app/(dashboard)/case-studies/page.tsx to real data
- [x] Typecheck + lint + dev-server smoke test (Playwright: 20 cards + drawer verified)
- [x] Log lessons + commit

### Verification (done)
- /case-studies renders 20 cards with hero metric + pain tag chips + EN/ES chips ✓
- All 20 show "ES missing" chip (no Spanish translations in seed) ✓
- Cards with testimonials show a quote icon in the top-right ✓
- Click card → drawer opens with all fields populated ✓
- Typecheck passes, lint clean on new code, dev server renders without errors ✓

### Slice Review

**What worked:**
- Scope stayed tight — drawer edit, update-only, no create/delete. 20 cases of fixed portfolio data didn't need more.
- `deriveCompleteness()` utility made it cheap to compute EN/ES coverage once and reuse on both the card and the page header stats.
- BilingualSection component inside the drawer (EN + ES side-by-side with a small "ES needed" chip) is the right UX for this case — Pedro can paste Spanish translations next to the English copy without context-switching.
- Playwright smoke test caught zero visual regressions and confirmed card count in one script.

**What didn't:**
- Spent ~45 min on the supabase-js 2.47 typing quirk before accepting the `as never` cast. Should have cast after 10 min and moved on — the cast is documented in lessons.md, and generated types will wipe it.
- Next.js dev server in the worktree needed `.env.local` copied — should have been first action, not a mid-slice debug. Logged as lesson.

**What I'd do differently:**
- Before writing mutations against supabase-js, run a 1-line test mutation to catch typing issues before writing 250 lines of component code on top.
- Add a `bootstrap-worktree` step that copies `.env.local` automatically when a new worktree is created.

**Tech debt introduced:**
- Two `as never` casts in `lib/case-studies/actions.ts` (flagged with comments referencing the lesson). Remove when generated types land.
- Drawer animations use custom CSS keyframes in `globals.css` instead of `tailwindcss-animate`. Fine for now; if we add more Radix overlays we should pull in the plugin.
- Measurable results uses a simple Input-based row editor. Fine for 3-5 rows per case; if cases grow to 10+ rows we'd want drag-to-reorder.

---

## Active slice — /icp CRUD

Build grid + drawer for managing Ideal Customer Profiles. 2 Alberta ICPs seeded. Unlike case studies, ICPs grow over time → full CRUD (create + update + soft-delete).

### Scope (agreed with Pedro, 2026-04-24)
- Grid of all ICPs with active-filter toggle (show inactive off by default)
- Click card → edit in drawer (same pattern as case-studies)
- "+ New ICP" button → drawer in create mode
- Soft delete only (`is_active = false`) — past pitches/opportunities may reference an inactive ICP
- Reusable `<TagInput>` primitive for 6 array fields (industry_tags, geo_regions, business_types, google_places_types, search_keywords, excluded_keywords)
- Places reachable-pool preview stubbed in this slice → shows "Google Places API key required" state until Google Cloud creds land

### Tasks
- [x] Add types for icps to lib/supabase/types.ts (existing Partial<Row> was fine for reads; writes use `as never` cast per 2026-04-23 lesson)
- [x] Build TagInput primitive (pill editor with Enter/comma/backspace)
- [x] Build Select primitive (market + language enum dropdowns)
- [x] Server actions + queries: list, create, update, softDelete ICP
- [x] IcpGrid + IcpCard (name, market flag, geo/industry chips, size range, active toggle)
- [x] IcpEditDrawer (Identity / Targeting / Geo / Size & Revenue / Keywords / Places sections)
- [x] Places reachable-pool preview stub (disabled w/ "Google Places API key required")
- [x] Wire app/(dashboard)/icp/page.tsx to real data + active filter
- [x] Typecheck + lint + Playwright smoke (2 cards, edit drawer, create drawer all verified)
- [x] Log lessons + commit

### Verification (done)
- /icp renders the 2 seeded Alberta ICPs ✓
- "+ New ICP" opens drawer in create mode with sensible defaults (market=CA, language=en, is_active=true) ✓
- Editing a tag-pill field: type + Enter adds pill, × button removes, comma-paste splits ✓
- Archive button in edit drawer footer (hidden in create mode) ✓
- Places preview button disabled with "Google Places API key required" state ✓
- Typecheck passes, lint clean on new code, dev server renders without errors ✓

### Slice Review

**What worked:**
- Reusing the case-studies drawer pattern made this slice fast — same Drawer, same Section/Field helpers, same save/error flow.
- Applied the supabase-js typing lesson immediately — `as never` casts on insert/update from the start, no rabbit hole this time.
- `TagInput` is genuinely reusable — clean API (`value` + `onChange`), Enter/comma/backspace/paste all work, × per pill. Already eyeing it for /settings/users (invite by email list) and the Phase 1 Discovery keyword tuning.
- Soft delete via `is_active=false` + UI filter toggle scales — ICPs never disappear from history.

**What didn't:**
- First draft of `lib/icp/actions.ts` had a stray `RUNNA_CA_BRAND_ID_PLACEHOLDER: never = null as never` line from a thought mid-write. Caught and removed before commit. Low impact but sloppy — should write actions start-to-finish in one pass.
- Places-preview stub is UX-only — no state handling for "preview in progress" or "preview failed". Acceptable since the button is disabled, but worth flagging.

**What I'd do differently:**
- Before writing a drawer with 6 TagInput fields, draft the FormState shape on paper first. Had to reshuffle `updateField` generic twice to satisfy the 4 different value types (string / string[] / boolean / enum).

**Tech debt introduced:**
- 3 `as never` casts in `lib/icp/actions.ts` (insert, update, soft-delete). Same rationale as case-studies — removable when generated types land.
- Places preview button is a no-op. Ticket to wire: add Places API integration in Phase 1 Discovery slice, then flip `placesKeyConfigured` flag in `icp-edit-drawer.tsx`.

---

## Active slice — /settings (Profile, Sending, Users + invite accept)

Three Phase-0 settings pages under a shared sub-nav, plus a public invite
accept route. Scope approved 2026-04-24.

### Scope
- `/settings/layout.tsx` — sub-nav tabs: Profile · Sending · Users
- `/settings/profile` — edit full_name, timezone (common-list Select + "Other…"), avatar_url
- `/settings/sending` — list sender_inboxes, +Add drawer (email/display_name/linkedin/daily_cap/paused), Gmail OAuth connect button **stubbed** until Google creds land
- `/settings/users` — members list + pending invitations + invite form + role change + remove (hard delete w/ confirm dialog). Email delivery **not wired** — Pedro copies the invite link manually
- Public `/invite/[token]/page.tsx` accept flow
- New `<ConfirmDialog>` primitive for destructive actions
- Self-protection: current admin can't demote themselves (prevents zero-admin lockout)

### Tasks
- [x] Update tasks/todo.md
- [x] Build /settings/layout.tsx with sub-nav
- [x] Build ConfirmDialog primitive
- [x] Build /settings/profile (full_name, timezone with common-list Select + Other, avatar_url)
- [x] Build /settings/sending (list + drawer + Gmail OAuth stub)
- [x] Build /settings/users (members + invitations + invite form + role change + remove w/ confirm)
- [x] Build public /invite/[token] accept-invite route (new account + signed-in paths)
- [x] Server actions for all pages + types extension (invitations, sender_inboxes, brand_instances)
- [x] Typecheck + lint + Playwright smoke across all 3 pages + invite accept form
- [x] Log review + commit

### Verification (done)
- /settings sub-nav active-tab state works ✓
- Profile renders with avatar fallback, role/tenant chips, editable fields ✓
- Sending shows empty state + "+ New sender inbox" + disabled "Connect Gmail" ✓
- Users: 2 members, invite form works, copy-link banner appears after invite ✓
- /invite/[token] renders full accept-invite form (email locked, name + password) ✓
- Typecheck + lint clean; Lucide-icon RSC crash caught + logged as a lesson ✓

### Slice Review

**What worked:**
- ConfirmDialog primitive is tight (80 LOC) and already reused from two delete paths (sender inbox + member remove).
- Splitting invite accept into "new user" (password form) vs "current user" (single button) keeps each branch simple.
- `listPendingInvitations` filters accepted + expired at query time so the UI never has to worry about stale rows.
- Last-admin protection lives in the server action (not the UI) so it's uncheatable.

**What didn't:**
- Lost ~10 min on the Lucide-icon RSC crash — the dev-log "Functions cannot be passed to Client Components" error made it obvious, but the visible symptom was a redirect to sign-in and I screenshot-debugged first. Log dev output before screenshots next time.

**What I'd do differently:**
- Start with the client-component RSC boundary check as an explicit step before writing any layout.tsx that forwards non-primitive props.

**Tech debt introduced:**
- Invite email is not actually sent — Pedro copies the link manually. Ticket: wire Postmark (or SES) transactional send when the account lands, plus accept-notification to the inviter.
- `removeMember` leaves a one-line window where the profile is deleted but the auth user might linger if `admin.auth.admin.deleteUser` fails. Logged error surfaces to the admin; a nightly cleanup job would close the gap properly.

---

## Active slice — ⌘K Command Palette

Topbar button already exists (text "Search or run command" with ⌘ K kbd) —
wire it. Use cmdk library (already installed).

### Scope
- `<CommandPalette>` client component using cmdk
- Global ⌘K (Cmd/Ctrl) listener to toggle open
- Topbar button click → opens the palette
- Sources: nav items (static), case studies (client_name), ICPs (name), members
- Navigation-only — selecting a case study or ICP lands on its page (no
  drawer-deep-link in v1; defer to a separate slice if needed)

### Tasks
- [x] Server action: fetch searchable items once per palette open
- [x] CommandPalette component (cmdk + Dialog wrapper + keyboard shortcut)
- [x] Wire Topbar button + global ⌘K listener
- [x] Typecheck + lint + Playwright smoke
- [x] Log review + commit

### Verification (done)
- ⌘K opens palette; Topbar button opens palette; ESC closes ✓
- "ford" surfaces all 3 Ford case studies ranked first ✓
- Enter navigates to /case-studies ✓
- "alberta" surfaces the Alberta DTC ICP + team members ✓
- Lazy-loads DB items on first open, cached for the session ✓

### Slice Review

**What worked:**
- `cmdk` is exactly the right primitive — 150 LOC to render the whole palette with fuzzy match, keyboard nav, groups, and ARIA.
- Single-source `loadPaletteItems` server action keeps all the joins in one place; cached via `loadedRef` on the client so re-opens are instant.
- `CommandPaletteProvider` context lets the Topbar button + global keyboard listener share state without a heavier store.
- Nav items are built client-side from the same `NAV_SECTIONS` registry the sidebar uses — no duplication.

**What didn't:**
- Cmdk's default fuzzy scoring is loose — "alberta" surfaces "Blues Real" as the first case-study hit because it includes "a"/"l"/"b". Functionally fine but surprising. Could tighten with a custom `filter` prop later; for now the right result is still in the list.

**What I'd do differently:**
- Pre-seed nav results and load DB items async in the background so first keystroke is instant even before `loadPaletteItems` returns. Current "Loading…" placeholder flashes for ~300ms on first open.

**Tech debt introduced:**
- No deep-link to open a case-study / ICP drawer directly from the palette — selecting a case study lands on /case-studies and the user has to click the card. Small follow-up: add `?edit=<id>` support to case-studies + icp grids.

---

## Active slice — Phase 1a (Discovery scaffolding, no-creds path)

Phase 1 total is ~20 hrs in the plan but 90% blocked on Google Cloud /
SerpAPI / BuiltWith / Unipile / Postmark / Slack creds. This slice (1a)
ships everything that doesn't need creds so Pedro can hand-curate
prospects today and Slice 1b plugs real engines into the scaffolding
when creds land.

### Scope
- `/compliance` page: Do-not-contact CRUD + blackout calendar viewer (both tables already seeded/ready)
- `/discover` page: run-history list, source-availability indicators, CSV
  upload path (the only discovery source that works without creds is
  `manual_upload`)
- `/companies` page: prospects list with filters (status, market, ICP),
  sort (score, created_at), empty state
- Pure utilities in `lib/discover/`:
  - `fuzzy-dedupe.ts` — name + domain normalization + similarity score
  - `role-email.ts` — detect info@ / sales@ / hello@ / support@ patterns
  - `mx-verify.ts` — `dns.resolveMx` wrapper for email-domain validation
  - `blackout.ts` — is-blackout-date check backed by `blackout_dates`
- Manual CSV upload → `prospects` rows with `discovery_source='manual_upload'`, dedupe on domain, role-email auto-flag

### Out of scope (defer to 1b when creds land)
- Google Places API integration
- Industry directory crawler (needs designing per-directory selectors)
- SerpAPI / Google search operator harvester
- BuiltWith / competitor mining
- Unipile / LinkedIn scraper
- Nightly cron runs
- Slack hot-lead webhook

### Tasks
- [x] Update tasks/todo.md
- [x] Types extension (prospects + discovery_runs + do_not_contact_list + blackout_dates + brand_instances)
- [x] Pure utilities (fuzzy-dedupe, role-email, mx-verify, blackout, csv parser)
- [x] Server queries + actions (DNC, prospects, runs, manual upload)
- [x] /compliance page (DNC CRUD + blackout calendar grouped by month)
- [x] /discover page (6 source cards w/ availability state + run history + CSV upload drawer)
- [x] /companies page (prospects table + search + status/market/ICP filters + 5 sort modes)
- [x] Typecheck + lint clean; Playwright smoke green (4 prospects upload + 1 MX filter)
- [x] Log review + commit

### Verification (done)
- /compliance: 14 seeded blackouts render grouped by month; DNC add → table updates ✓
- /discover: sources show ready/blocked w/ blockers stated; CSV upload inserts 4 rows; run shows complete in history ✓
- /companies: 4 uploaded prospects render with flags + missing-domain red flag chip; market=MX filter narrows to Smoke Four ✓

### Slice Review

**What worked:**
- Pure utilities are tiny and standalone — `fuzzy-dedupe`, `role-email`, `mx-verify`, `blackout`, `csv` total ~250 LOC and have zero external deps. Easy to unit-test later.
- Source-availability metadata in a separate `source-meta.ts` file lets the client palette + future cron + this UI all share one source of truth.
- CSV upload UX with file-drop + preview table + per-row errors + dedupe count keeps the trust loop tight — Pedro can see what'll happen before clicking Import.
- Reusing existing primitives (Drawer, ConfirmDialog, Chip, Select, Input) made all three pages fast to assemble.

**What didn't:**
- Lost ~5 min on a server-only-import-bleeding-into-client-bundle issue. `lib/discover/runs-queries.ts` exported both server queries AND the client-safe `SOURCE_META` constant — importing from `<DiscoverPage>` (client) dragged `next/headers` into the client bundle and crashed with "You're importing a component that needs `next/headers`". Fixed by splitting into `runs-queries.ts` (server) + `source-meta.ts` (client-safe).

**What I'd do differently:**
- Default rule: any `lib/<domain>/` module that contains BOTH server-only queries and shared types/constants gets split into two files (`queries.ts` server, `types.ts` or `meta.ts` client-safe) up front.

**Tech debt introduced:**
- Manual CSV upload doesn't yet run MX-verify per row — `mx-verify.ts` is written but not wired. Easy add when Pedro wants email-domain validation; today the only red-flag is `missing_domain`.
- DNC matching is set up at the table level but not yet enforced at send-time — that gate lives in Phase 4 (send queue). The data is captured correctly in the meantime.
- /discover "Run discovery" buttons for blocked sources are present-but-disabled stubs. Slice 1b will replace them with real source runners (Google Places, SerpAPI, BuiltWith, Unipile) when creds land.

---

## Active slice — Prospect detail page (/companies/[id])

Click on any /companies row → opens a detail page with editable Overview,
Research notes, and Activity log. Also adds a "Scrape website" stub
button (real scraper lands as the next slice). Uses a separate
`prospect_research` table (not JSONB on prospects).

### Scope
- New migration: `0004_prospect_research.sql` creating `prospect_research`
  table (1:1 with prospects, FK + RLS)
- Server queries + actions for read/write of research + status transitions
- /companies/[id] page with tabs: Overview · Research · Activity
- Click-through from /companies list rows
- ConfirmDialog for status transitions to terminal states (won / lost / suppressed)
- "Scrape website" button stub that reads "scraper lands in next slice"

### Tasks
- [x] Update tasks/todo.md
- [x] Migration: prospect_research table (file written, awaiting Pedro to apply via SQL editor)
- [x] Apply migration (auto-apply via REST not possible — Pedro pastes SQL once)
- [x] Types extension
- [x] Queries (getProspect, getProspectResearch, listProspectActivity)
- [x] Actions (updateProspect, upsertResearch, transitionStatus, scrapeWebsiteStub)
- [x] Build /companies/[id] page + ProspectDetail client (3 tabs)
- [x] Wire click-through from /companies
- [x] Status transitions w/ ConfirmDialog (terminal states only — won/lost/suppressed)
- [x] Typecheck + lint clean; Playwright smoke captures all 3 tabs
- [x] Log review + commit

### Verification (done)
- Click /companies row → lands on /companies/[id] ✓
- Overview: editable form with company info, location, scoring; saves ✓
- Research: gracefully shows "table not yet created" empty state w/ migration link until Pedro applies 0004 ✓
- Activity: shows "Added to pipeline" entry ✓
- Status select w/ confirm dialog when going to won/lost/suppressed ✓
- Schema-cache error gracefully detected (PGRST205) — page never crashes ✓

### Slice Review

**What worked:**
- The 3-tab layout (Overview / Research / Activity) maps cleanly to how
  the data gets used at different stages of the pipeline.
- "Research table missing" empty state with a direct link to the SQL
  editor is way better UX than an opaque 500. Pedro can self-serve.
- Reused the entire `<ConfirmDialog>` + tag-pill + drawer-form pattern —
  zero new primitives needed.
- Status transitions are gated server-side; the UI just calls the action
  and the server enforces who can do what.

**What didn't:**
- Tried to auto-apply migrations via REST — Supabase doesn't expose a
  generic SQL endpoint. `apply-0004.mjs` is left as a stub that prints
  the SQL editor URL. Should just commit the script as a no-op until we
  add a `pg` dependency for direct connections.

**What I'd do differently:**
- Add `pg` as a dep next time we need to apply DDL — it's worth one tiny
  dependency to remove Pedro's "paste SQL" step.

**Tech debt introduced:**
- `apply-0004.mjs` doesn't actually apply anything. Could replace with a
  `pg`-based applier in a follow-up.
- Activity feed is hand-rolled from prospects + research timestamps. Real
  audit_log integration lands when we wire write-side hooks (probably
  Phase 4 or a dedicated slice).
- Pain points editor stores `pain_label` (free text) — eventually we want
  it to pick from `pain_taxonomy.id`. Add a combobox in the next iteration.

---

## Active slice — Site scraper (Cheerio)

Wires the "Scrape website" button on the prospect detail page. Fetches
the prospect's homepage + key pages, extracts what_they_do / tech stack /
contact links / social, writes into `prospect_research`. Pure code, no
external creds. When Anthropic credits land, Claude consumes this scraped
output as input for higher-quality research.

### Scope
- `lib/research/scraper.ts` — pure scraping logic
  - `fetchHtml(url)` — Node fetch, polite UA, 15s timeout, follows redirects
  - `parseSite(html, baseUrl)` — cheerio extraction
  - `detectTechStack(html)` — fingerprint matching against ~15 known platforms
    (Shopify, Klaviyo, Webflow, WordPress, HubSpot, Stripe, GA, Meta Pixel, etc.)
  - `extractWhatTheyDo($)` — og:description / meta description / h1+first paragraph
  - `extractContacts($)` — mailto: links + plaintext email scan
  - `extractSocials($)` — known social-domain hrefs
- `lib/research/scrape-action.ts` — replaces `scrapeWebsiteStub`. Calls scraper,
  upserts `prospect_research` with method='scraped', sets last_scraped_at.
- Prospect detail UI: refresh research display after successful scrape.

### Out of scope (future)
- Multi-page crawl (about, pricing, contact) — homepage only for v1
- Robots.txt respect — add when scaling to nightly cron
- Storage of raw HTML (saved as text in DB column for now; move to Storage later)
- JS-rendered SPAs (no headless browser this slice — Cheerio sees only server-rendered HTML)

### Tasks
- [x] Update tasks/todo.md
- [x] Build scraper.ts (fetch + cheerio + 19 tech fingerprints + extractors)
- [x] Build scrape-action.ts replacing stub
- [x] Wire detail page to real action with `router.refresh()` + key remount
- [x] Test against real domain (shopify.com — clean detection, no false positives)
- [x] Typecheck + lint clean on app code; Playwright E2E smoke green
- [x] Log review + commit

### Verification (done)
- shopify.com end-to-end smoke: Shopify detected, what_they_do filled,
  6 socials + 2 key pages + 1 email found, 3 evidence URLs, status auto-bump
  raw → researched ✓
- Form fields re-mount after scrape (key={research?.updated_at}) so Pedro
  sees the scraped values ready to edit ✓
- Tightened fingerprints — no false positives (Shopify scrape returns
  ['Shopify'] alone, not also WooCommerce/WordPress)
- Network failures (parked domain, timeout, 404) surface friendly errors

### Slice Review

**What worked:**
- 19 fingerprints cover the real platforms we'll hit in DTC + agency
  prospecting. Asset-URL + meta-generator matching is way more accurate
  than substring-on-html.
- Merge logic preserves human edits — only fills empty fields, unions
  tech_stack arrays, strips prior `[Scraped …]` blocks before appending.
- Polite UA + 15s timeout + 2 MB cap = sane defaults for cron use later.
- The `key={research?.updated_at}` remount trick was the right fix for
  the prop-vs-state-after-server-action issue.

**What didn't:**
- First fingerprint pass had false positives — Shopify's marketing copy
  mentioned "WooCommerce" and "WordPress" and matched my too-loose regex.
  Fixed with tighter asset-URL + meta-generator patterns.
- runna.agency timed out — the domain is parked at Namecheap with no site
  deployed yet. Scraper handled it correctly (network error surfaced).

**What I'd do differently:**
- For v2: respect robots.txt (parse + cache per-host).
- Add 2-3 internal-page crawl (about, pricing) to enrich `what_they_do`.
- Save raw HTML to Storage (currently truncated/discarded after parse).

**Tech debt introduced:**
- No retry on transient errors (single attempt). Phase 1b cron should
  add exponential backoff.
- Tech fingerprints are statically defined — eventually we'd want a
  config table so non-engineers can extend them.

### Verification
- Click "Scrape website" on a prospect with a real domain → research fields
  populate (what_they_do, tech_stack, contact emails, evidence URLs)
- Tech fingerprints work on a known case (e.g. shopify.com → ["Shopify"])
- Existing manual research isn't clobbered if user already had notes
  (merge: scraper fills empty fields only, doesn't overwrite)
- Failure cases (404, timeout, NXDOMAIN) surface friendly error to UI
- Typecheck + lint clean

## Active slice — F→A→C→E (no-creds quartet, 2026-04-25)

Pedro picked the recommended order: type generation → research stub → bulk
actions → utility tests. Sequenced because each one builds on the previous
and gets us closer to "credits land = 1 line swap per phase" cleanliness.

### Scope (agreed with Pedro)

**F — Generate Supabase types from DB (~30 min)**
- DONE = `lib/supabase/database.types.ts` exists + reflects current schema
- DONE = `createClient<Database>()` typed in both server + browser clients
- DONE = at least the most-touched 5 tables (prospects, prospect_research,
  scores, audit_log, icps) no longer need `as never` on update/insert
- DONE = typecheck passes; nothing visually changes in the app

**A — Stub `research-action.ts` (~1.5 hrs)**
- DONE = `lib/research/structured-research-action.ts` exists with
  `runStructuredResearch(prospectId)` server action
- DONE = heuristic body extracts pain-point candidates from scraped notes +
  cross-references `pain_taxonomy` evidence_phrases — populates
  `prospect_research.pain_points` with `{pain_id, pain_label, evidence_quote}`
- DONE = decision-maker stub: best email from `prospect_research.notes`
  (already extracted by scraper) → row in `prospect_contacts`
- DONE = clear "PHASE 2 SWAP POINT" comment marking the Claude line
- DONE = button on prospect detail Research tab → "Run structured research"

**C — Bulk actions on `/companies` (~1.5 hrs)**
- DONE = checkbox column in companies table, header checkbox = select all visible
- DONE = floating action bar appears when ≥1 selected, shows count
- DONE = bulk actions: Set status (raw/researched/pitched/suppressed),
  Score selected (calls scoreProspect on each in parallel),
  Unscored selected → run scrape + score chain
- DONE = optimistic updates with router.refresh on success
- DONE = audit_log captures bulk operations as one entry per prospect

**E — Tests for utilities (~1 hr)**
- DONE = `tests/csv.test.ts` covers: header detection, comma/semicolon
  delimiter, quoted fields, missing required cols, oversized rows
- DONE = `tests/mx-verify.test.ts` covers: valid CDMX/state names,
  RFC-style validation if present, edge case city names
- DONE = `tests/fuzzy-dedupe.test.ts` covers: domain-normalized match
  (www. prefix, http(s)://), name+city collision, false-positive guards
- DONE = `tests/blackout.test.ts` covers: weekend skipping, public
  holidays per market, blackout windows
- DONE = `npm test` runs all suites, all green

### Verification

After each slice ships:
- typecheck + lint clean
- relevant smoke screenshot taken
- single commit per slice with clear message
- lessons.md updated if anything bit me

### Credentials still blocked (waiting on Pedro)
- [ ] Supabase: ANON + SERVICE_ROLE keys live (connection works — Phase 0 unblocked)
- [ ] Anthropic API key + $100/mo limit
- [ ] Google Cloud (Places API + Gmail API + OAuth consent + OAuth client + restricted Places key)
- [x] Domains locked: runna.agency (primary) + runnareach.com (outreach secondary)
- [ ] Name sender #1 Runna CA principal + buy both domains + add runnareach.com to Rünna Workspace + DNS (SPF/DKIM/DMARC)
- [ ] Postmark or SES account
- [ ] Cal.com account
- [ ] Slack hot-lead webhook URL
- [ ] CRON_SECRET + TOKEN_ENCRYPTION_KEY (`openssl rand -hex 32`)

---

## Active slice — Phase 2 swap point #1: pitch generator (Claude) — 2026-04-27

Pedro: "go pitch 1st". Anthropic credits live (verified with a test
call to claude-sonnet-4-5-20250929 at 2.6s, ~21+13 tokens).

### Scope (Pedro confirmed: pitch first, my defaults for the rest)

Build shared Anthropic infrastructure THEN wire the pitch generator
swap point end-to-end. Heuristic stays as fallback when API fails or
spend cap is hit.

DONE looks like:
1. `lib/anthropic/client.ts` — single SDK instance + 15s timeout +
   retry (3x with backoff) + cost-tracking + structured JSON output
   helper that runs Zod-validated parsing on responses.
2. `lib/anthropic/cost-tracking.ts` — write to `cost_tracking` table
   per call (model, input_tokens, output_tokens, cost_usd, action,
   prospect_id?). Daily-cap guard via `ANTHROPIC_DAILY_USD_CAP` env
   (default $5).
3. `lib/pitches/claude-composer.ts` — drop-in replacement for
   `composePitchHeuristic`. Same `GeneratorInputs → ComposedPitch`
   shape. System prompt + user prompt template + Zod schema for
   response. Returns `method: "claude"` instead of `"heuristic"`.
4. `lib/pitches/actions.ts::generatePitch` — flips method based on
   `process.env.ANTHROPIC_API_KEY` presence + daily-cap state.
   Falls back to heuristic if Claude errors or cap is hit.
5. UI surface — pitch detail "How was this composed?" expander shows
   the actual prompt + reasoning when method=claude (transparency).
6. Browser verify — generate a real pitch on the Demo · Quebec Pet
   Food prospect, screenshot, confirm copy quality > heuristic.
7. Tests — mock the SDK and verify:
   - Successful Claude response parses + persists correctly
   - Malformed JSON falls back to heuristic
   - Rate-limit error falls back to heuristic + logs warning
   - Daily cap hit falls back to heuristic + emits hint

### Defaults Pedro implicitly approved with "go"

- Model: **claude-sonnet-4-5** (latest snapshot pinned in client config)
- Streaming: **yes** for pitch — server action streams body so the UI
  can show progressive reveal (Phase 4 follow-up if not in this slice)
- Cost cap: **$5/day** default, configurable via env
- Mock SDK in unit tests: **yes** (don't burn credits on test runs)

### Out of scope this slice

- Other 4 swap points (research, score, reply, ICP suggest) — separate
  slices once pattern is proven on pitch.
- Streaming UI — backend ready, but UI may render full-result first
  if the streaming integration is messy. Plumbing must support it.
- A/B variants — still single output. Phase 3 may add.

### Verification

- typecheck + lint clean
- npm test 99/99 still green + new mocked tests
- Browser screenshot of a Claude-generated pitch
- cost_tracking row appears in DB after generation
- Heuristic fallback tested by toggling ANTHROPIC_API_KEY off

---

## Active slice — Pitch quality 4-layer fix (2026-04-27)

Pedro caught a real quality bug after the first Claude pitch landed: the
prospect's pain was "checkout breaks on iPhone Safari" but the chosen
case study was Pet's Club (packaging design — wrong fit). Audit revealed
case_study_pain_tags is mostly empty, so the generator silently fell
back to "first available case study," and Claude only saw
`client_name + industry + hero_metric` — not the result description, so
it couldn't reason about semantic fit.

Pedro: "hagamos los 4 niveles del fix"

### Scope (all 4 layers, in order)

**Layer 1 — Richer Claude context (~10 min)**
- Add `result_description_en/es`, `testimonial_quote_en/es`, and
  `measurable_results[]` to the candidates_cases payload.
- Update system prompt: "if no case clearly addresses the prospect's
  pain, prefer case_study_id=null over forcing a bad bridge."

**Layer 2 — Allow `case_study_id: null` in response (~15 min)**
- Migration 0006: drop NOT NULL from `pitches.case_study_id`.
- Update zod response schema to allow null.
- Update generator types to mirror.
- Body template branches: if null, skip the "We helped X" line; lean on
  prospect's pain framing + soft CTA only.
- Heuristic generator gets a small NULL-friendly path too (it currently
  always picks something — make it return null when no case has any
  pain_strength).

**Layer 3 — Auto-tag empty case_study_pain_tags (~30 min)**
- One-time script `scripts/audit-case-pain-tags.mjs` that uses
  claude-haiku to score each (case, pain) pair from 0.0–1.0.
- Inserts pairs with strength ≥ 0.4 into `case_study_pain_tags`.
- Skips pairs that already exist (idempotent).
- Cost cap ~$0.10 total (20 cases × 15 pains × $0.0003 each at haiku
  rates with caching). Reports to console + audit_log.

**Layer 4 — Capture rejection reasons + downrank (~30 min)**
- Extend pitches detail UI: when rejecting, dropdown with reason kinds
  (`wrong_case`, `wrong_pain`, `tone_off`, `wrong_contact`, `other`)
  in addition to the free-text reason.
- transitionPitchStatus stores reason_kind in metadata.
- Generator reads recent rejection counts per (case_study_id, pain_id)
  and applies a downrank to that pair's effective strength
  (e.g. -0.1 per rejection in last 30 days, capped at 0).
- audit_log gets pitch.rejected with reason_kind so /today activity
  feed sees the signal.

### Verification

After each layer:
- typecheck + lint clean
- npm test green (add tests as needed for layers 2 + 4)

End-to-end after all 4:
- Re-run pitch on Demo · Quebec Pet Food (mobile checkout pain)
- Expected: Claude either picks a case that ACTUALLY addresses
  checkout/conversion, OR returns null + writes a generic-but-honest
  pitch
- Reject the pitch with reason_kind=wrong_case, regenerate, and confirm
  the previous case has a downrank applied next time

### Out of scope (future)

- Vector embeddings for semantic case matching — heuristic+LLM is
  enough for now
- Per-tenant tag strength learning — needs more rejection data first
- A/B variants — Phase 3 separate slice

---

## Phase 0 Review (to be filled when Phase 0 complete)

### What worked
_TBD_

### What didn't
_TBD_

### What I'd do differently
_TBD_

### Tech debt introduced
_TBD_

---

## 🔴 Next session checklist — updated priority order (2026-05-23)

> ❌ NEVER auto-insert contacts from scraping — prospects are being reset, this plan is cancelled.
> ❌ Notable clients tier filter (plan file) — parked until after reset + audit.

### OPERATIONAL (do first)

### 1. 📧 Email sender inbox
- Connect Gmail OAuth in /settings/sending (GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET already in Vercel)
- Configure runnareach.com SPF, DKIM, DMARC records
- Warm-up period before ANY live sends (cold domain = spam folder — critical)
- Wire the inbox to the pitch send queue

### 2. 🗑️ Company reset
- Clean DELETE of ALL test prospect rows — they were all test data
- Keep discovery_runs history if any (optional)
- ⚠️ CONFIRM WITH PEDRO BEFORE RUNNING — do not delete without explicit "yes"

### PRODUCT

### 3. 🔍 UX/UI audit
- Screen-by-screen punch list before touching anything
- Flag: inconsistent spacing, stale labels, disabled states that should be live, mobile breakpoints
- Cross-reference with live build at spam-runnareach.vercel.app
- Output a ranked list — don't fix anything during the audit pass

### 4. ✂️ Code reaper
- Dead imports, commented-out blocks, stubs with no callers, stale `as never` casts
- `npx tsc --noEmit` baseline is 64 errors — reduce where possible
- Remove `as never` where generated types now cover them

### 5. 🎨 Design God Mode + Huashu
- Ask Pedro to clarify "Huashu" before starting (specific design system? reference brand? visual direction?)
- Full visual pass: typography hierarchy, color token consistency, spacing, hover/focus states
- Target: Nike meets Vercel — dark, sharp, zero clutter

### 6. 📚 Learning section
- Ask Pedro to define scope before building: internal training? prospect-facing? agent docs?
- Build /learning route once scope confirmed

### 7. 📊 Analytics
- Pitch funnel metrics, cost tracking, Claude vs template breakdown, ICP match rates, funnel by status
- Decision needed: custom Supabase queries vs PostHog/Amplitude


---

## SESSION LOG — 2026-05-23 (Evening)

### Priority list (Pedro's order — do not change):
- [x] ✅ #1 Sender inbox — Gmail OAuth setup (pedro@runnareach.com connected, Runna Outreach brand, 30/day cap)
- [x] ✅ #2 Company reset — deleted all test prospects + cascading data (opportunities, contacts, research, pitches, replies)
- [x] ✅ #3 UX/UI audit — full screen-by-screen sweep + critical fixes deployed
- [x] ✅ #4 Code reaper — DONE: 68 → 0 TS errors. as-never casts across all supabase mutations, pitches query fix, dashboard name-casing, noUncheckedIndexedAccess char fix. Deployed 2026-05-25.
- [x] ✅ #5 Design God Mode + Huashu — DONE 2026-05-25. Full audit + implement: colored pipeline stages, hash-based case study avatars, discover button hierarchy, sidebar gradient + active indicator, user avatar gradient, ICP card improvements, learning empty states. 0 TS errors maintained.
- [x] ✅ #6 Learning section — built (prompt version control, A/B, Sunday proposals, diff view, approve/reject/rollback)
- [ ] ⏳ #7 Analytics — pitch funnel metrics, cost tracking, Claude vs template breakdown

---

### What was done this session:

**Gmail OAuth (#1)**
- Added `RUNNA_OUTREACH` brand_code enum + brand instance in DB
- Built `/api/auth/google/connect` + `/api/auth/google/callback` routes
- Added error surfacing (banner on /settings/sending for gmail_error + gmail_connected params)
- Root cause of `invalid_client`: Google client secret was misread from screenshot (`I` vs `l`), then after fixing that, original secret was gone (Google only shows it once). Reset secret in GCP console, updated Vercel with `printf` (no trailing newline), tested with curl → `invalid_grant` (correct), deployed → ✅ connected
- Debug endpoint `/api/auth/google/debug-creds` created + deleted after diagnosis

**Company reset (#2)**
- SQL: `DELETE FROM opportunities WHERE tenant_id = '...'` first (RESTRICT FK), then `DELETE FROM prospects WHERE tenant_id = '...'` (cascades contacts, research, pitches, replies)
- ICPs preserved (already updated to correct ones)
- Prompt variants, case studies, notable clients, brands — all untouched

**UX/UI audit (#3)**
- Full sweep: dashboard, discover, companies, pitches, funnel, opportunities, inbox, analytics, learning, settings/sending, settings/users, icp, case-studies, notable-clients, compliance, design
- Fixed: name casing (PEDRO → Pedro) in dashboard greeting + users table
- Fixed: "When Phase 4 sends pitches" → "When pitches are sent" in inbox empty state  
- Fixed: Phase chip removed from topbar + all PhasePlaceholder pages (Opportunities, Analytics, etc.)
- NOT fixed (intentional behavior, not bugs): Funnel empty columns, blocked source buttons, Brave Search "ready" chip
- Still open (minor): SnapPad "saales yoy" typo, "pool not computed" on ICP cards, activity log showing 15 stale entries

---

### Next session — start here:
**#4 Code reaper** — 68 TS errors currently. Goals:
- Remove dead imports + unused variables
- Replace `as never` casts with proper types where possible
- Delete stub/placeholder code that's been superseded
- Target: get TS errors to 0 or as close as possible
- Run `npx tsc --noEmit 2>&1 | grep "error TS"` to see current list

After reaper → #5 Design God Mode (wait for Pedro) → #7 Analytics

---

## SESSION LOG — 2026-05-25

### What was done this session:

**Design deployment catch**
- All Design God Mode + huashu-design changes were sitting uncommitted from previous session
- Committed 34 files + deployed via Vercel CLI (`vercel --prod --yes`)

**huashu-design second pass (P0 + P1)**

*P0 — Embarrassing empty states fixed:*
- Funnel: replaced 7× "Empty." void with guided pipeline-journey empty state (colored stage dots + CTA) when total=0; per-column contextual hints when individual columns empty
- Learning: status dots on every prompt row (green glow = champion, amber = active/not set, gray = inactive)
- Companies: Building2 icon + "Go to Discover" primary CTA button
- Pitches: Sparkles icon + "Go to Companies" secondary CTA button

*P1 — 120% detail:*
- Dashboard greeting: purple→pink left-border bar + radial brand glow (color-mix ~8% opacity)
- Learning page title: text-xl → text-2xl + tracking-tight

**Notable client tier filtering**
- Confirmed all code was already written from previous session (migration SQL, NotableClient type with tier, size filter in actions.ts)
- Pedro applied `0010_notable_clients_tier.sql` migration via Supabase dashboard
- All current clients (Ford, La Comer, DiDi, Aeromexico) default to 'enterprise' tier
- SMB prospects now get empty notable_clients → capability-focused pitch, no enterprise name-drops

### Still open:
- [ ] ⏳ #7 Analytics — pitch funnel metrics, cost tracking, Claude vs template breakdown
- [x] ⏳ #1C — Language + market detection in scraper (ALREADY DONE — detectLanguage + detectMarket in scraper.ts, write-back in scrape-action.ts)
- [ ] Minor: "saales yoy" typo in SnapPad case study (must fix in DB directly)

### Next session — start here:
Pick up with **#7 Analytics** (biggest remaining feature) or **#1C scraper** (smaller, self-contained).
Run `npx tsc --noEmit` first to confirm baseline is still 0 errors.

---

## Session 2026-05-26 — Analytics (#7)

### Completed
- [x] Created `lib/analytics/queries.ts` — 6 server queries: pipeline counts, pitch stats, cost summary, daily spend (14d sparkline), reply intents, ICP leaderboard
- [x] Built `app/(dashboard)/analytics/page.tsx` — replaced PhasePlaceholder with real data
  - Top-line KPI strip (prospects, pitches sent, reply rate, deals won)
  - Pipeline funnel (horizontal bars with stage colors + conversion rates strip)
  - Pitch quality panel (avg quality score, auto-rejected %, Claude vs heuristic acceptance bar)
  - AI spend panel (total + 30d, 14-day SVG sparkline, cost by category bars, per-pitch estimate)
  - Reply signals panel (wants_meeting / wants_info / hard_no highlights + all intents bars)
  - ICP leaderboard table (prospects / pitched / replied / won / reply rate per ICP)
  - Per-category cost footer strip
- [x] TS: 0 errors (was 0 baseline, still 0)
- [x] Build: clean
- [x] Deployed: https://spam-runnareach.vercel.app

### Review
What worked: Server component with parallel Promise.all for all 6 queries — fast initial load, no client JS bundle overhead. CSS-only bars + SVG sparkline = zero new dependencies. `.returns<T[]>()` pattern cleanly solves the Supabase `never` inference issue.
What to improve later: Add date range selector (last 7d / 30d / all time) — currently all-time except sparkline. Could also add case-study leaderboard when pitch volume grows.
Tech debt: `perPitchUsd` estimate uses cost_tracking "pitch" category rows as proxy for sent pitches — works for now but slightly off if pitches are drafted without sending.

### Next priorities
- [x] #1C — Language + market detection in scraper (already implemented)
- [ ] Minor — "saales yoy" typo in SnapPad DB (direct DB fix)

---

## Session 2026-05-26 — Discovery Pipeline Overhaul + Pitch Quality

### Completed
- [x] EmailBodyPreview component — live CTA button preview in pitch editor (mirrors buildHtmlBody, React JSX)
- [x] Gmail multipart/alternative — text/plain + text/html parts. 👉 CTA lines render as dark pill button to recipient
- [x] Stuck runs UX — "Close N stuck runs" button in run history (closeStuckRuns marks >15min running → failed)
- [x] Pitch voice fixes: (a) "Hi {first_name}" fallback → "Hi {company} team," never "Hi there,", (b) mandatory Runna one-liner intro as step 2, (c) CTA rewritten to explain Inefficiency Hunter tool
- [x] Discovery pipeline overhaul:
  - Removed Anymail+Hunter from runCrawl (was ~80s/source → Vercel 504 → Yelp/Brave never ran)
  - Contact enrichment moved to processSingleProspect, score-gated ≥70 only
  - pruneRunToTop30: after pipeline keep top 30 by match_score, hard-delete rest
  - Scraper already auto-saves contact emails found on site (kept)
- [x] Anymail key refreshed in Vercel
- [x] Deployed: https://spam-runnareach.vercel.app

### Where things stand (updated 2026-05-29)
Full pipeline live and correct:
  Pass 1: Scrape → Structured Research → **SnapVerify** (free, all prospects) → Initial Score
  < 35: suppressed. ≥ 35 → Pass 2: Deep Research → Structured Research → Final Score
  < 40: suppressed. 40–69: needs_review. ≥ 70: **Anymail → Hunter** → Pitch → Prune to top 30

All sources (YP CA / Google Places / Yelp / Brave / DENUE) complete in ~60s total.
Warmup live: Day 1 sent 5/5 emails, pedro@runnareach.com.
19 Alberta test prospects still in DB (below 30 cap).

### Backlog (priority order):
- [x] SnapVerify Tier 1 — built + wired into Pass 1 of pipeline
- [x] notable_clients tier column — migration 0010_notable_clients_tier.sql applied ✓
- [x] Language + market detection in scraper (Task 1C) — confirmed done ✓
- [x] Code reaper — 47 files cleaned, deployed (commit d254ebc)
- [ ] **Deploy verify-email edge function** (one manual step, Pedro runs):
  ```bash
  supabase login
  supabase link --project-ref ybbrpqzbedaxsmotgtkh
  supabase functions deploy verify-email
  ```
- [ ] Test SnapVerify end-to-end on 3 prospects (rvsnappad.com, adornboutique.ca, pieceonpeace.com)
- [ ] Run a fresh full discovery run to confirm all sources fire post-reap
- [ ] Companies page — sort by match_score DESC (highest scored first, not discovery order)
- [ ] Pain point quality audit — every pain must have a real evidence_quote, not AI-inferred
- [ ] Inbox warming — pedro@runnareach.com (self-hosted warmup active, confirm Day 2+ firing)
- [ ] Rename "duplicate" counter → "filtered" in run history UI
- [ ] Delete/archive the 19 Alberta test prospects if they're just noise
- [ ] UX/UI full audit (screen by screen)

---

## Session Wrap-Up — 2026-05-29

### What shipped
- ✅ Warmup engine live: Day 1 complete, pedro@runnareach.com, 5/5 emails sent to buddy inboxes
- ✅ Postmaster Tools sync wired (daily cron, auto-pause on reputation drop)
- ✅ Full code reap: 47 files, `as never` casts removed, typed routes, analytics dashboard, invite emails, ICP prospect counts, search debounce, stuck-run recovery, email prompt updated (7-step structure)
- ✅ Pipeline restructured: SnapVerify moved to Pass 1 (free, all prospects), Anymail+Hunter strictly ≥70
- ✅ Crawl-time Anymail/Hunter removed (was burning credits on unscored prospects — wrong design)
- ✅ notable_clients tier filter applied (SMB prospects don't see Ford/La Comer)
- ✅ Deployed: https://spam-runnareach.vercel.app (commit d254ebc)
- ✅ Task 1C (language + market detection in scraper) — confirmed already done, marked complete

### Critical failures logged to lessons.md
1. Reaper removed active Hunter/Anymail as "dead code" without checking .env.local
2. Crawl-time Anymail/Hunter was wrong design (credits burned pre-scoring) — now fixed
3. Supabase migration ran against wrong project (SnapPad instead of S.P.A.M)
4. Pipeline diagram documented a bug as intentional design

### Next session — start here (priority order)
1. Deploy verify-email edge function (see Backlog above for exact commands)
2. Confirm warmup Day 2 fired at 14:00 UTC — check /warmup dashboard
3. Test SnapVerify on 3 real prospects once edge function is deployed
4. Run fresh full discovery run (verify all sources fire: YP / GP / Yelp / Brave / DENUE)
5. Pain point quality audit (evidence_quote must be real scraped text, not AI inference)

---

## SYSTEM: Multi-Project & State Confusion Prevention

Problems this session exposed:
- Claude ran a migration against SnapPad instead of S.P.A.M
- Claude confused "the code does X" with "X is correct design"
- Claude removed active integrations by assuming context instead of checking

### Protocol — SESSION START CHECKLIST (mandatory, every session)
Before touching any code:
1. `cat .env.local | grep SUPABASE_URL` — confirm which Supabase project is active
2. `git log --oneline -3` — confirm we're on the right repo/branch
3. Check mission-control_3.html for the current project's: Vercel URL, Supabase ID, folder
4. State out loud: "Working on: [project], Supabase: [id], Deploy: [url]"

### Protocol — BEFORE REMOVING ANY CODE
- Run: `grep -r "FUNCTION_NAME\|ENV_VAR" .env.local .env* lib/ app/` to confirm whether it's truly unused
- If it's an API integration: check .env.local for the key FIRST. "No key = dead" is wrong.
- If it's business logic: ask Pedro "this looks unused — is X still needed?" before deleting

### Protocol — BEFORE RUNNING ANY SQL
- Print the target Supabase project ref from `.env.local`
- Confirm it matches the project in mission-control for the current task
- S.P.A.M = `ybbrpqzbedaxsmotgtkh` | SnapPad = `brofoxamdozserkamudf`
- If using Supabase MCP: check which project it's connected to (`list_projects`)

### Protocol — PIPELINE DOCUMENTATION
- "The code does X" is not the same as "X is correct"
- If a pipeline step fires paid APIs without a quality gate → call it out as a suspected bug
- Always read comments in the code — if a comment says "TODO" or looks wrong, flag it before documenting

### Protocol — WHAT'S DONE VS IN PROGRESS
- Tasks marked [x] in todo.md = done and shipped
- Tasks marked [ ] = not done, even if discussed or partially implemented
- If unsure: `git log --oneline --all | head -10` to see what commits exist
- Never assume something is done because it was "worked on" in a prior session

---

## Session 2026-07-17 — Critical-fail audit (fake website in pitch, bounced junk emails, MX discovery fails)

### Root causes found
1. **Fake website in sent pitch (Acadian Log Works — lost lead):** `discoverWebsiteViaBrave`
   attached the FIRST Brave result for `"Company" city official website` with no
   name-match and no liveness check → scrape failed (domain has no DNS) → scrape-action
   logged a "website unreachable" pain citing the guessed domain → composer wrote a
   confident email about "their broken site".
2. **Bounces:** scraped emails inserted with no SMTP screen; regex glued postal codes
   (66220store@ — 5 digits, strip threshold was 6) and run-together TLDs
   (godaddy.comreservaciones…); filler@godaddy.com is GoDaddy's builder placeholder and
   wasn't blocklisted.
3. **Yelp still firing:** availability = "YELP_API_KEY set in env" and the key was never
   removed from Vercel.
4. **Brave 402** = quota/subscription exhausted (deep research burns 4-6 queries per
   prospect). **DENUE 406** = INEGI WAF rejecting bot UA / Vercel datacenter IP — runs
   never originate from Pedro's location, so "running from Mexico" changes nothing.

### Fixed (all verified: 170/170 tests, tsc + eslint clean)
- [x] discoverWebsiteViaBrave: company-name token must match domain/title + HEAD liveness
      probe (only DNS ENOTFOUND = dead)
- [x] scraper: DNS failures classified as `dns` error kind
- [x] scrape-action: DNS-dead domain → `domain_dead` flag, NO fabricated pain point;
      "website unreachable" pain now only for verifiable 404/410/5xx
- [x] pipeline: dead domain → clear domain + red_flag `dead_domain` → honest no-website
      pitch lane (extracted `runNoWebsiteLane`)
- [x] email-utils: shared placeholder lists (godaddy/secureserver/wixsite + filler),
      TLD allowlist (`hasValidTld`), glued-digit-prefix check (≥5 digits);
      `hasUsableEmail` enforces all → send path retroactively refuses stored junk
- [x] scraper: uses shared gate; leading-digit strip threshold 6→5
- [x] scrape-action: same-domain scraped emails SMTP-screened via new
      `screenEmailsAgainstSmtp` (drops 550-class); off-domain kept
- [x] Yelp removed from run-all orchestration, crawl-action, source-meta, modal; yelp.ts deleted
- [x] Brave 402 → explicit quota error; DENUE → browser UA + status-specific diagnostics
- [x] firstNameGuess: local-part inference capped at 9 chars (no more "Hi Calgauthier,")
- [x] tests/email-utils.test.ts — 7 suites pinned to the real bounces

### Pedro action items
- [ ] Brave: check billing/usage at api-dashboard.search.brave.com (402 = quota out)
- [ ] DENUE: token may need regenerating at inegi.org.mx; may stay blocked from Vercel IPs
- [ ] Optionally remove YELP_API_KEY from Vercel env (now unused by code)
- [ ] Run scripts/audit-2026-07-17-review.sql in Supabase SQL editor — review unsent
      pitches citing unverified domains + legacy junk contacts
- [ ] Deploy approval pending

### Tech debt
- structured-research contact inserts + composer audit → see audit-agent findings below

### Round 2 — audit-agent findings fixed (same session, all verified: build + 170/170 tests + tsc + lint clean)
- [x] Drip cron: hasUsableEmail + prospect status/cooldown gate at send time (was: null-check only)
- [x] Follow-up cron: same gates (was: suppressed prospects kept getting follow-ups)
- [x] Poll cron: bounces now AUTO-suppress (1y cooldown) + pause sequence; no longer mark the prospect "replied"
- [x] Suppression (single + bulk) now pauses sequences + unschedules queued sends
- [x] Bulk pitch generation skips suppressed/archived/no_match
- [x] structured-research, manual contact, Anymail, Hunter inserts all gated by hasUsableEmail
- [x] Follow-up + nudge composers: factual-integrity rules added (were auto-sending with ZERO anti-fabrication rules)
- [x] Follow-up "We found $X in recoverable revenue" removed — hunter_scans provenance unverifiable = fabricated audit claim
- [x] follow-up/nudge/poll/reply routes: read prospect_research (were reading the never-written legacy "research" table → composed blind)
- [x] Deep research: bails instead of confabulating when scrape+Brave return nothing; Brave queries disambiguated with city
- [x] "Website unreachable" pain additionally requires a company-name token in the domain
- [x] claude-search: returned websites whitelisted against domains Brave actually showed (no hallucinated domains stored)
- [x] Pipeline: final-score failure = error (no more pitching on the structural pre-research score)
- [x] Pipeline: discovered-website domain now used by SnapVerify + enrichment (was stale → good leads auto-suppressed "no contact")
- [x] nameMatchesListing: domain-only (title matching could attach directory domains)
- [x] claude-scorer: composite recomputed from breakdown (model's own total no longer trusted)
- [x] generatePitch advances b_list → pitched (stops janitor TTL suppressing live outreach)
- [x] Watchdog claim made atomic (no double-processing)
- [x] Janitor also closes stuck discovery_runs (>30 min running)
- [x] Google Places: platform/link-in-bio hosts (linktr.ee, business.site, facebook…) no longer stored as "their website" (suffix match; prospect kept, URL dropped)
- [x] DENUE names: legal suffixes stripped (no more "Sa De Cv" greetings)
- [x] Scrape backfills hostname-derived company names from the site's own og:site_name/title
- [x] Heuristic template no longer invents "${company}.com" subjects

### Known-open (deliberate, needs Pedro's call — see session report)
- [ ] Catch-all guessed addresses (snapverify_catchall_guess) still auto-send when they're the only contact
- [ ] Hunter results with confidence 50-69 still inserted (rank 3)
- [ ] Discovery "discovering" phase still one slice — can exceed 120s on 5-keyword ICPs (janitor now cleans up; per-source slicing deferred)
- [ ] LATAM ICP market mapping contradictory (run-all→CA, crawl insert→MX)
- [ ] Suppression is per-prospect, not per-email-address
- [ ] Website-pitch fallback template is English-only (Claude path localizes)

### Round 3 — post-SQL-audit (2026-07-17, cont.)
- [x] INEGI token re-requested via browser → re-sent EXISTING token to petedv31@gmail.com (so token likely valid → 406 = WAF/IP, UA fix is the relevant one)
- [x] Scraper: same-domain TLD-glue repair (info@neeralta.commonday → info@neeralta.com); foreign-domain glue stays rejected (CPA4IT scam-comment gmails). 172/172 tests.
- [x] Cleanup DELETE appended to scripts/audit-2026-07-17-review.sql (Pedro to run)
- [ ] Pedro: compare token vs Vercel `DENUE_API_KEY`; run the DELETE; after deploy bulk re-scrape affected prospects to recover real contacts

### Round 4 — Pedro's six decisions + contact-gate fix (2026-07-17, built; deploy pending)
- [x] Pipeline no-contact gate now uses hasUsableEmail (was creating limbo prospects: gate-passed, no pitch, never suppressed)
- [x] #1 Website-pitch fallback localized — full ES template + localized greeting; "Hi there" removed from the Claude path too
- [x] #2 Hunter results <70 confidence SMTP-screened (free — our own edge fn, no API cost)
- [x] #3 "guessed address" badge on /pitches for catch-all guesses (selected_by plumbed through list + detail queries)
- [x] #4 LATAM retired: removed from the ICP selector (legacy rows still load, labelled "retired"); LATAM now maps to MX EVERYWHERE (was run-all->CA vs crawl->MX); Yellow Pages CA no longer runs for it; Brave/Places/preview all use the resolved market
- [x] #5 Per-email suppression: lib/discover/dnc-check.ts enforced in all 3 send paths (address OR domain, fails open); bounces auto-add the dead mailbox, parsed from the NDR only when positively identified
- [x] New pure lib/replies/bounce-parse.ts + 9 tests pinned to Pedro's real NDRs (caught a regex truncation bug: ana@clinica.mx -> ana@clinica)
- [ ] #6 Discovery per-source slicing — DEFERRED (Pedro: "leave it at the end"). Janitor already auto-closes stuck runs.
- VERIFIED: 180/180 tests, tsc + eslint + next build all clean.
- OPEN QUESTION for Pedro: US market — you said "only Mexico and Canada". US is still in the ICP selector (it has no bug, unlike LATAM). Remove it too?

### Round 5 — pitch integrity + UI honesty (2026-07-21)
- [x] Greeting != recipient (CRITICAL): one shared pickAddressContact() across all 3 composers; regression test on the Waghorn shape
- [x] Glued-domain contacts (julien-cormier.cavfournier@...): rejected by hasUsableEmail (legacy rows unsendable) + repaired at extraction
- [x] Resume in-flight bulk pipeline jobs (getActiveBulkPipelineJob) — the "nothing happens" report
- [x] Pipeline failures no longer hidden behind "done — 0 processed"; worker keeps error reasons
- [x] Status filter: "Active (needs action)" + real "Everything (no filter)"; all 19 statuses listed
- [ ] Pedro: run the two new queries at the bottom of scripts/audit-2026-07-17-review.sql (glued-domain contacts + affected unsent pitches), then re-enrich those prospects
- [ ] Known limit: /companies loads max 500 prospects — silent truncation above that. Offer pagination/indicator.

### Round 6 — automation plan (2026-07-21). Pedro's calls: AUTO-SEND what passes; build the gate first; Brave must go.
- [x] Pre-send verification gate ENGINE built: lib/pitches/send-gate.ts (pure, no DB/network) + 15 tests, every fixture a real failure from this session (Acadian website claim, "Hi Mark"→john.sipos, glued-domain address, catch-all guess, invented metric, name-vs-role-inbox, company-name mismatch)
  Rules: recipient usable AND from verified provenance (catch-all GUESSES never auto-send) · greeting must match the actual recipient · no website claim unless we fetched the site · company name must match the site's own name · any metric must appear in stored evidence · reports ALL failures at once
- [ ] NEXT: wire the gate — dry-run mode first (log PASS/HOLD on every generated pitch, change nothing), so we can prove it agrees with Pedro before it gates anything
- [ ] THEN: review queue shows HOLD reasons; auto-send only PASS
- [ ] Brave removal (task 17): 6 queries/prospect (4 deep-research + 2 SnapVerify) + ~1 website discovery = ~280 prospects/month ceiling on the free tier.
  Replace with data we ALREADY have: people-intel from scraped About/Team sub_page_extracts; reviews/complaints signal from Google Places (VERIFY the reviews-field SKU pricing before wiring — different tier); website discovery from Places websiteUri (already in our field mask).
  Discovery breadth alternatives that are free: Yellow Pages CA (no key), Google Places (~7k/mo credit), DENUE (free, IP-blocked from Vercel), OpenStreetMap Overpass API (free, no key).

### Round 7 — Brave removed from the per-prospect path (2026-07-21)
- [x] snap-contact: 2 people-intel queries removed; extraction now uses the scraped About/Team text already in notes, scoped to the company name (also frees the 4k context the snippets ate first)
- [x] deep-research: 4 queries removed; research is now 100% first-party site data. Also kills a wrong-company evidence path (name-matched queries returned same-named businesses elsewhere)
- [x] website discovery: Google Places FIRST (business's own listed site, already in our field mask), Brave only as fallback
- [x] Per-prospect Brave calls 6 -> 0. Brave remains ONLY in the 2 user-triggered discovery sources (brave_search source + AI Search)
- [ ] Pedro: Brave quota should now last; the ~280 prospects/month ceiling is gone. Free discovery breadth still available: Yellow Pages CA (no key), Google Places (~7k/mo credit), DENUE (free, IP-blocked from Vercel), OpenStreetMap Overpass (free, no key)
- [ ] NOT DONE (deliberate): Google Places reviews/rating as a web-intel signal — that's a different SKU and I won't wire it before verifying pricing

### Round 8 — send-gate DRY RUN live (2026-07-21)
- [x] Brave removal DEPLOYED (da99e3c) — per-prospect Brave calls 6 -> 0
- [x] Gate dry-run DEPLOYED (256fee2): every generated pitch is evaluated and the verdict written to audit_log (action='pitch.gate_dryrun'). Blocks nothing, changes nothing.
- [x] No migration needed — audit_log.action is plain text (verified, not assumed)
- [x] scripts/gate-dryrun-review.sql — headline pass rate, failure reasons ranked, FALSE POSITIVES (held-but-you-sent-it), and agreements
- [ ] Pedro: generate pitches as normal for ~1-2 weeks, then run the review SQL. Decision point: if false positives ~0 -> enable auto-send for PASS; if not -> tune the rules first
- [ ] Gap to close if the company-name rule proves valuable: persist scraped site_name on prospect_research (currently transient, so that rule is skipped in the dry run)
- [ ] Next after the gate proves out: (a) prospect pre-filter (stop paying to research prospects that get suppressed), (b) health dashboard, (c) B-list promotion flow

### Round 9 — Yellow Pages unblocked + national-chain filter (2026-07-21)
- [x] YP was BLOCKED not broken: bot UA -> 403, browser UA -> 200. Verified by running the real parser selectors against the live page (35 listings, names + website links intact — selectors had NOT drifted). 403/429 now report as bot detection.
- [x] National-chain filter (lib/discover/chain-filter.ts, pure + 6 tests) wired into crawl-action: drops Walmart/Shoppers/Loblaw/Rexall/OXXO/Cinepolis etc at INSERT, before any research spend. Conservative by design — test suite weighted toward must-survive SMB names because a false positive deletes a real prospect silently.
- [ ] Watch: if a real prospect ever goes missing from discovery, check chain-filter.ts first (add a must-survive test for it).
- [ ] Still the bigger win: the prospect PRE-FILTER (domain resolves / site live / not a competitor / ICP fit on structural signals) — chains are only one category of wasted research spend.

### Round 10 — unsendable pitches: contact gates + email mining (2026-07-22)
**Bug Pedro caught:** /pitches showed 11 "Approved" pitches for prospects with no contact
email and no website. Verified in prod: all 11 came from the no-website lane (pain_id=null),
and `generateWebsitePitch` — unlike `generatePitch` — had NO "can we actually send this?" gate.
Pedro deleted the 11 rows mid-session; the code fix stops them being recreated.

**Decision (Pedro, 2026-07-22):** no website AND no email -> SUPPRESS. Do not build a call
list — Places returns a phone but never an email (verified against Google's Place Data Fields
docs), and S.P.A.M can't action a phone number.

- [x] pipeline-action: no-website lane now requires a usable contact email before pitching
- [x] pipeline-action: ungated Places website-discovery from `braveIsAvailable()`
- [x] website-pitch-action: same guard as generatePitch, before the Claude call
- [x] bulkApprovePitches: skips unreachable prospects, reports the count to the UI
- [x] pitches-page: "Queue N for send" counts only pitches the queue will actually take
- [x] scraper: sub-pages are now mined for emails AT FETCH TIME (zero extra requests —
      recovers the /contact page, whose emails were being discarded), plus a legal-page
      pass over /privacy + /terms when nothing usable was found. Measured 8/30 recovery.
- [x] scraper: redirectedOffsite() guard — found by live-testing, gluo.mx -> orium.com was
      returning the acquirer's address

**Verified:** tsc + eslint clean, 229/229 tests (16 new). Live-scraped 30 real unreachable
prospects: 8 recovered a usable address, 0 wrong-company addresses after the offsite guard.
Prod audit: 0 approved pitches with contact_id=null (was 11). The 1 remaining no-contact
pitch is a historical SENT one (Beauty Studio Mexico) — not reachable by this fix.

**Re-scrape sweep — RUN 2026-07-22 (Pedro approved).** Scope was 207, not the 512 I first
quoted: 213 of those were suppressed for LOW SCORE (a contact doesn't make a bad fit good),
61 are Pedro's manual suppressions, 1 a hard bounce. Result: 57 contacts kept across 29
prospects, 3 reactivated. See the incident below.

- [x] INCIDENT: the sweep wrote 2 privacy-commissioner addresses (oipc.ab.ca, privcom.gc.ca)
      as prospect contacts, harvested from prospects' own privacy policies. Fixed
      structurally (legal-page harvest is same-domain only) + regulator domain blocklist.
      16 bad rows deleted, 3 stranded prospects re-suppressed. See tasks/lessons.md.
- [ ] 3 legacy never-pitch contacts predate today and are still in prospect_contacts:
      Spruce Grove Feeds abuse@company.site (Jul 6), Geraldton District Hospital
      hr@geraldtondh.com (Jul 21), Pearson Manufacturing careers@pearsonmfg.com (Jul 21).
      The scraper now blocks these at extraction; the old rows need a one-off delete.
- [ ] 7 prospects have a contact found but the site's own name doesn't confirm ownership —
      Corvex Manufacturing (site says "Linamar"), Holiday Inn Niagara (site "IHG"), Canweld
      Group (site "Symposium Cafe"), The Desert Spa (site "Villa del Arco"), CTP
      Distributors, Clark Pollard LLP, Orillia Soldier's Memorial. Their stored DOMAIN is
      wrong, not just the contact — worth fixing the prospect rows.
- [ ] 3 prospects are parked domains and should be treated as no-website: Perry's Tackle,
      Camrose Machine & Welding, NR Accounting ("HugeDomains" / "Coming Soon").
- [ ] ~480 prospects still sit unreachable-with-a-website, but most are low-score. Only
      re-sweep if the scoring is revisited.
- [ ] Pre-existing gap left alone: parseSite mines the HOMEPAGE of an off-site redirect
      before redirectedOffsite() can veto it. Currently harmless (scrapeSite drops the
      whole set when offsite) but the guard belongs in parseSite if it's ever called direct.

### Round 12 — sourced benchmark library (NEXT, Pedro approved 2026-07-22)
**Why:** the composer was inventing statistics because the prompt told it to
("Use industry BENCHMARKS for any numbers", "Cite a real benchmark when you're
confident"). Those instructions are gone, but Pedro wants the numbers BACK and
REAL, not deleted — a table of verified benchmarks the composer can cite.

**Key framing decision (Pedro's diagnostic-vs-brag distinction):**
a case study says "we got X a 47% lift" — about us, reads as bragging, and his
campaigns show it underperforms. A benchmark says "businesses like you lose Z at
this step" — about THEM, reads as diagnosis. Same number, opposite job. So
benchmarks size the PROSPECT's problem in the pain line; they never prove Runna's
competence. This is why benchmarks can work where named case studies didn't.

- [x] Migration 0029: `benchmarks` table — statistic, value, pain_id[],
      industry_scope[], market, source_url (NOT NULL), publisher,
      published_date, verified_by, verified_at, is_active
- [x] source_url NOT NULL is the whole point: a benchmark table without a
      citation per row is the same fabrication laundered through a database,
      and worse because it looks authoritative
- [x] Composer: fetch benchmarks matching chosen pain AND prospect industry.
      No match -> no number (the "describe the mechanism" instruction already
      handles it). NEVER a cross-industry benchmark — that's the same
      non-sequitur the prompt already bans for case studies.
- [x] send-gate rule 5 becomes enforceable: a metric passes if it appears in
      evidence OR matches an active benchmark row. Today it can only say no,
      because no legitimate source for a number exists.
- [x] Prompt: benchmarks size THEIR problem, never prove OUR results
- [x] Seed 10-15 rows for the top pains only, NOT the whole taxonomy. Claude
      researches + drafts candidates with citations; Pedro approves each row
      (he's the one who defends the number if a prospect asks).
- [x] Then MEASURE: reply rate with benchmarks vs the no-number version now
      live. Pedro's own evidence says numbers-about-others underperform, so
      this is a hypothesis to test, not a certainty.
- [x] Watch: most "marketing benchmarks" online are vendor blog posts citing
      each other. Prefer primary studies (Baymard for checkout UX, Littledata
      for Shopify conversion). Expect solid sources for ~1/3 of the taxonomy.
- [x] Don't let benchmarks substitute for the Hunter audit — that gives the
      prospect their OWN real number, which beats any benchmark. Benchmark
      sizes the problem, Hunter delivers their actual figure.
