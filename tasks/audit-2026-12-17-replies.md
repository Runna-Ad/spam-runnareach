# Why S.P.A.M. gets almost no replies: audit, 2026-12-17

> Read-only audit. Live database (Supabase `ybbrpqzbedaxsmotgtkh`), DNS lookups, the real sent
> emails, the code, and outside research (full notes with every source:
> `side-session-notes/.../reply-audit-research-2026-12-17.md`). No code changed, no email sent.

## The short answer

For 911 real emails, 5 human replies is about what the strictest industry study predicts, so the
count itself is not the alarm. The alarm is what is inside it: **0 interested**, and **2 of the 5
were angry about mistakes in our email**. Behind that, four things stack up:

1. Our emails ask people to **click a link**, never to **reply**. The free check has had 0 uses since June.
2. Each email carries several marks of a marketing or phishing email: a link on a shared
   `vercel.app` address that Google flagged in November, a purple button, an emoji, a 300-character
   link, and a sender domain whose website is a "recently registered" parking page.
3. We **cannot see whether pitches reach the inbox**. The only placement test sends link-free warm-up mail to 7 personal Gmail accounts.
   41% of the businesses we write to use Microsoft 365.
4. We write to **shared inboxes in 41 industries**, including hospitals, colleges and national
   brands, and almost never to a named owner. Mexico: 82 first emails, 0 replies.

The five fixes at the end are all free.

---

## 1. The numbers, corrected

| | Brief said | Measured today | How |
|---|---|---|---|
| Emails sent | 913 | 913 (347 first emails + 566 follow-ups) | `pitches where sent_at is not null` |
| Real emails | | **911**: 2 first emails went to `pedrojr22@gmail.com`, your test address | local part count |
| Businesses | 345 | about **343** real | distinct `prospect_id` |
| Human replies | 6 | **5**: the "wants_info" one is your own test (sent to and answered from `pedrojr22@gmail.com`) | `replies` joined to recipients |
| Interested | 1 | **0** | same |
| Out-of-office replies | 4 "auto_reply" | **0**: all 4 are Gmail "delivery delayed" notices | read the 4 bodies |
| Bounces | 45 | 45 | `intent = 'bounced'` |

The 5 real human replies (all Canada, all in English):

| Date | Who | What they said | Classified |
|---|---|---|---|
| 07-11 | Acadian (manufacturer) | "Yes I am interested in having a company do this… but I can't imagine paying a company that doesn't get my company name correct and even gets the website url wrong." | hard_no |
| 07-23 | High Caliber Products (info@) | Polite no | hard_no |
| 08-06 | Rocky Mountain Prefabs (owner, via info@) | "Not looking to add any new intake tools at this time" | not_now |
| 11-09 | Desloges Law (receptionist, via info@) | Forwarded to management | wrong_person |
| 11-09 | CrushCamp | Said our claim about their site was wrong; "you can remove us" | hard_no |

Two of five (Acadian, CrushCamp) were reacting to **factual errors we sent**. Both causes were fixed
later (PR #76 and earlier), but the replies show what an error costs: one of them was a buyer.

## 2. How that compares with other cold email

Two big studies measure differently. Both are from companies that sell cold-email services, so read them as rough guides.

| Study | Average | How they count | Ours, counted the same way |
|---|---|---|---|
| Belkins, 7.5M emails, 2025 ([link](https://belkins.io/blog/cold-email-response-rates)) | 0.45%; 0-10 employee firms 0.72%; Canada 0.63%; December 0.35% (weakest month) | replies ÷ emails sent | 5 ÷ 911 = **0.55%** |
| Hunter, 31M emails, 2025 ([link](https://hunter.io/the-state-of-cold-email)) | 4.5% | replies per sequence (per business) | 5 ÷ 343 = **1.5%** |

I checked both figures on the pages myself. On Belkins' measure we are about average. On Hunter's we
are at a third of average. Either way, 343 businesses is a small sample. At Hunter's average it
would give about 15 replies, and at Belkins' about 4 to 7. Neither study publishes a solid
"interested reply" rate, so I can't say how many of those would have been interested.

**What this means for you:** "a lot of emails for 0 replies" is half right. The volume is small by
cold-email standards. The real problem is that nothing we sent produced interest, and the main thing each email asks for (the free check) has converted nobody.

## 3. Findings, with evidence

### 3.1 The email asks for a click, and the click goes nowhere (strong evidence)

- **Every first email and follow-up since October ends with the free-check link** as its ask. 169 of 169 first emails carry the 👉 line. The questions in the emails point at the link ("👉 Not sure where to start?" 43 times, "See something worth fixing?" 38 times). No email asks a question someone answers by replying. Query: question sentences in `body_sent` since 2026-10-01.
- **The free check has had 0 uses since 2026-06-25.** `hunter_scans` holds 6 rows, the newest from June, and none carries a pitch code. Since 11-09 a scan saves only after a real tap. So nobody who clicked did anything on the page.
- **Clicks exist but look mostly automatic.** 18 of the 169 first emails since 10-19 show a click (`pitch_events` type `click`). Some are clearly security scanners, the robots that open links before a person sees the email. One email was "clicked" 19 times by 12 different browsers over five weeks. Another was clicked by the same 2020-era browser 3 to 5 minutes after each of its 3 sends. The other clicks may be people or robots; the data can't tell them apart.
- **The link sends some people to the wrong check.** The Monterrey medical clinic's link said `industry=fitness&lead=trial-nurture`, so it opened a gym's check. An outdoor-furniture store got `industry=other`.

### 3.2 Our emails carry several "marketing or phishing" signals (strong evidence each exists; their effect is not measured)

- **The link lives on a shared vercel.app address.** `runna-check.vercel.app` then redirects to `runna-hunter.vercel.app`. Google Safe Browsing (Google's list of dangerous sites) listed runna-check as "deceptive" on 11-10. The 11-14 check found it cleared. In between, on 11-11, Gmail refused to send all 4 first emails because of it (lessons.md, 11-13). Today Google's Transparency Report shows both as "no unsafe content found" (checked by its status API today). Cloudflare's January 2026 threat report says criminals abuse vercel.app links because filters trust them, so security tools watch them ([link](https://www.cloudflare.com/cloudforce-one/research/report/vercel-hosted-rmm-abuse-campaign-evolves-with-telegram-c2-for-victim-filtering)).
- **The link is long and shows our internals.** In the text version the reader sees, for example, `…/r/zzdv2mep?market=ca&industry=realestate&timesink=production&tools=Google+Analytics%2CGoogle+Tag+Manager%2CWordPress&website=…&lead=website-modern`. 249 of 266 follow-ups and nearly all first emails since late October have it.
- **In email apps that show formatting, the link becomes a purple button** ("Run my free audit →", `lib/gmail/mime.ts` `buildHtmlBody`). Buttons and emoji are what newsletters look like.
- **The sender's own website is a parking page.** `runnareach.com` (registered 2026-04-22) opens a Namecheap page saying the domain "has been recently registered". Anyone who checks who emailed them sees that.
- **One email uses five web addresses.** It comes from runnareach.com, links to runna-check.vercel.app, which goes on to runna-hunter.vercel.app, and the footer names runnik.ca or runna.com.mx. It is signed "Henry" or "Nils" but sent from `pedro@`.
- **At least one business's filter called us spam.** On 11-23 `info@wertmandevelopment.com` returned `554 5.7.1 This message has been blocked because ASE reports it as spam` (a first email). Most spam filters don't bounce; they file to Junk silently, so one visible block can stand for more invisible ones (not measurable from here).
- What is fine: SPF, DKIM and DMARC for runnareach.com are set up correctly (DNS read today), DMARC reports say Google and Microsoft accept our mail as really ours, every email has a working unsubscribe and List-Unsubscribe header, and sending is 10 a day in business hours from one Google Workspace inbox, which is within every source's safe range.

### 3.3 We cannot see whether pitches reach the inbox (strong evidence the gap exists)

*Inbox placement* means whether an email lands in Inbox, Promotions or Junk.
- The warm-up placement check says 252 of 252 in the inbox since October (`warmup_log`). But all 7 test inboxes are personal **@gmail.com** accounts and warm-up emails carry **no links**. It says nothing about a real pitch arriving at a business.
- Where our recipients' email actually lives (MX records of the 308 recipient domains, read today): **Microsoft 365: 126 (41%)**, Google: 78 (25%), behind a corporate filter (Proofpoint, Barracuda, Mimecast, Cisco, Sophos): 26 (8%), other or self-hosted: about 70, no mail server at all: 8 (garbled July addresses). Not one of our tests covers Microsoft.
- Google Postmaster Tools (Google's free reputation dashboard) never stored data: `domain_health` has 0 rows. At 10 a day it would show nothing anyway: unofficial guides put the floor at roughly 100+ emails a day to Gmail users (Google publishes no number).
- A hint, not proof: in 911 emails to 343 businesses, including July and August holidays, we never got one out-of-office reply. Gmail's auto-reply never answers mail that landed in spam ([Google help](https://support.google.com/mail/answer/25922)). Outlook's behaviour I did not check. So zero auto-replies fits "some mail lands in Junk". It also fits "small businesses rarely turn auto-replies on", and I found no benchmark for how often they should appear. Only a seed test (Fix 1) can tell.

### 3.4 The emails themselves (medium evidence)

I read 10 real emails sent 11-09 to 12-17, in English and Spanish, first emails and follow-ups.
- **Too long by our own rule.** The writer prompt says 60-100 words. Real first emails have 129 to 182 words before the signature, on average by prompt version (`body_sent`, links removed).
- **The showcase emails are about us, not them.** They make up 68 of the 169 first emails since October and all 5 in December. Example: "For a team that juggles requests from several departments, we built a shared board…". There is no observation about the reader's business that they would recognise as true.
- **Templates went out during the outage.** All 85 follow-ups sent 12-02 to 12-17 were templates (`pitch_events` sent, `composed_by = template`), e.g. "Firms like yours often lose hours to small, repetitive tasks that nobody sees adding up."
- **An unsourced number slipped through.** A follow-up on 11-27 said "schools typically lose 5–8 hours a week to email chasing", which no benchmark supports. It went to a university.
- **Spanish register.** Spanish emails use "tú" ("tu propia información", "si no eres la persona indicada") with clinics and firms. In Mexican first contact with a business, "usted" is the safer choice. This is my judgement; there is no data on it here.
- What is good: subjects are short (28-40 characters), follow-ups stay in the same thread, and sending stops after 3 emails.
- Research (vendor data, treat as direction): the top complaint about cold email is lack of relevance (71% of 217 decision-makers, Hunter 2024). Emails with 2 personal details got 5.6% replies vs 3.6% with none (Hunter 2025). Sequences without tracking got 7.4% vs 4.4% (Hunter 2025, correlation only). The best first emails are under 80 words (Instantly 2025).

### 3.5 Who we write to (strong evidence)

- **Almost never a person.** Of 340 first emails with a contact, 11 had a person's name attached. The rest went to shared inboxes: `info@` 76, `contacto@` 19, `hello@` 10, `sales@` 9, `support@` 5, and similar. *Role inbox* means one of these shared addresses. Belkins finds owners reply most (0.57%) and very small firms most (0.72%).
- **Too many industries, some that will never buy.** The 347 first emails covered 41 industries. At least 34 went to hospitals, colleges and universities, and about 10 to national brands (Arby's, Eddie Bauer, Sofitel, JOEY…). They will not buy from a cold email by a small agency.
- **Company size was never measured.** `employee_size_estimate` is empty for all 347.
- **Mexico: 82 first emails, 0 replies, 13 bounced (16%).** Canada: 265, 5 replies, 30 bounced (11%) over all time.
- Sources: Google Places 173, Yellow Pages 123, Brave 48. Region: Alberta 127, Ontario 84, BC 43, CDMX 37.

### 3.6 Could real replies be missed? (partly checked)

**Proof the reply check sees replies:** it last ran without errors at 16:27 UTC today (`cron_heartbeats`).
It stored bounces and delivery notices on 12-11, 12-12 and 12-13, and the Desloges and CrushCamp replies on 11-09. So replies that arrive **in the same email conversation** are seen.

Gaps I found in the code (`app/api/replies/poll/route.ts`):
- It reads only the **newest 500 sent emails**. That covers 220 of 347 conversations, back to 2026-08-05. The other 127 conversations, from June to early August, are never checked again.
- It reads only replies **inside the conversation**. Mail sent as a new email, from another address or to another address, is never matched. Examples: the owner writing back after a receptionist forwards it, or someone replying to hola@runna.mx from the footer, or to Henry or Nils directly.
- It skips companies marked suppressed, booked, won, lost or archived (44 conversations). That is by design.

**Not checked:** the `pedro@runnareach.com` inbox itself. The Gmail connector in this session is your personal Gmail, so I could not search the sending inbox. Fix 5 gives you a 2-minute search to settle it.

---

## 4. What I could not check

- Where real pitches land (Inbox, Promotions or Junk) at Gmail, Outlook and Microsoft 365: **not checked**. It needs a seed test (Fix 1).
- Whether pedro@runnareach.com holds replies the app never saw: **not checked** (Fix 5).
- Whether the parking page or the vercel.app link changes spam scoring by a measurable amount: no public data found. It is a risk, not a measured effect.
- Whether Henry's, Nils' or hola@ inboxes received replies: **not checked**.

---

## 5. Five fixes, ranked

Ranking is by how much each one blocks everything else, then by cost. All five are free (no new
paid service); AI cost stays inside the $3/day cap.

**Fix 1. Find out where our emails land (seed test).** A *seed test* means sending our real email to inboxes we own and looking at which folder it lands in: Inbox, Promotions or Junk.
- Today, partial version: create one free Outlook.com account. Then use Settings → Sending → "Send a test email" to it and to your personal Gmail, once in English and once in Spanish. It goes through the real sending path with the button, the footer and the unsubscribe link. Its text and subject ("[Test] …") are a fixed sample, though, and its link goes straight to runna-hunter.vercel.app.
- Full version, small free build: let that panel send the exact text and link of a real recent pitch. Then repeat the check after every change in Fixes 2 and 3.
- Later: add Outlook.com accounts to the warm-up test group so the daily check covers Microsoft. That needs a code change; I did not check whether the warm-up reader supports Outlook.
- Effect: no replies by itself, but it tells us whether we are fighting the spam folder or the message. Cost: the partial version takes you about 1 hour; the full version is one short build session. Free.

**Fix 2. Strip the marketing and phishing signals.** Our email should look like one person writing to another.
- (a) Move the link to our own address, e.g. `check.runnareach.com`: a free DNS record plus a free Vercel domain. Show only `/r/<code>`, because the code can carry the details on the server.
- (b) Send plain text: no purple button, no 👉.
- (c) Put a real page on runnareach.com: a one-page "Runna Advertising" site, or a redirect to runnik.ca (free at Namecheap).
- (d) Make the name and the address match. Either add free aliases `henry@` and `nils@runnareach.com` in Google Workspace and send from them, or sign as Pedro.
- Effect: removes the known risk signals; no source gives a number. Cost: free; one build session plus DNS. Who: Claude builds, you add DNS and aliases.

**Fix 3. Ask for a reply, with one true observation, in under 80 words.** The email should prove we looked at their business, then ask one easy question they answer by replying.
- The site crawler already collects checked facts with evidence. Use one, and end with a question like "Want me to send the two changes I'd make? A one-word reply is fine."
- Keep the free check out of email 1. It can appear once, as a short plain link, in a follow-up.
- Hold follow-ups when the AI writer fails instead of sending a template. This is your call: today a template goes out, and that is how 85 template follow-ups went out in December.
- Effect: aims straight at the two measured failures (0 check uses, no reply ask). Cost: prompt and template changes, AI cost about the same. Who: Claude builds, you approve wording.

**Fix 4. Write to owners, in 2-3 industries, Canada first.** Fewer, better-chosen businesses where a real person reads the email and could actually buy.
- Pick 2-3 owner-run industries where Runna has real builds (the showcase list in `lib/runna/builds.ts` has law firms, dealers and distributors, fitness). Block hospitals, colleges, universities and national chains in the ICP rules.
- Prefer a named owner when the site lists one. The research step already finds people. Keep info@ only for very small businesses.
- Pause Mexico in the autopilot until the Canadian version gets interest, or run a small hand-checked Spanish batch in "usted".
- Effect: Belkins finds owners and 0-10 employee firms reply most. Cost: free (rule changes plus the existing scraper). Who: you pick the industries; Claude changes the rules.

**Fix 5. Make "zero replies" trustworthy.** Confirm nothing was missed, then close the two gaps.
- (a) You, 2 minutes: open Gmail as **pedro@runnareach.com** and paste this into the search box. It lists mail from other people since June that mentions us or quotes our email (warm-up templates mention none of these words; bounce notices are left out):
  ```
  -from:me after:2026/06/01 -from:(mailer-daemon OR postmaster) ("Runna Advertising" OR "runna-check" OR Henry OR Nils OR "free check" OR "revisión gratis")
  ```
  Anything from a business that is not one of the 5 replies in section 1 is a reply the app missed. Tell me how many you see. Also glance at hola@runna.mx and Henry's and Nils' own inboxes.
- (b) Code: read conversations by date instead of the newest 500, and match a new email from a domain we pitched.
- Cost: free. Who: you for (a), Claude for (b).

**Doing nothing** keeps today's result. At 10 emails a day each business gets 3 emails, so about 70 new businesses a month. Even average results give 1 to 3 replies a month, and the free-check ask has converted no one in six months. It loses.

**Timing:** December is the weakest month in Belkins' data (0.35%), so don't judge the restart by the next two weeks. At about 70 businesses a month, any change needs about two months of sending before its result means anything.

---

## Appendix: main queries (Supabase `ybbrpqzbedaxsmotgtkh`, run 2026-12-17)

- Sends: `select date_trunc('month', sent_at), count(*), count(*) filter (where parent_pitch_id is null) from pitches where sent_at is not null group by rollup(1)`
- Human replies: `replies` where intent not bounced, joined to `pitches` and `prospect_contacts`; bodies read.
- Warm-up placement: `warmup_log` by month and `landed_in_inbox`; buddy domains from `warmup_buddies`.
- Recipient type, market and source: first emails joined to `prospect_contacts` (`email_is_role_based`, `full_name`, `selected_by`) and `prospects` (`market`, `language`, `industry`, `discovery_source`, `employee_size_estimate`).
- Clicks: `pitch_events` type `click` with minutes after the send and the browser string.
- Free check: `select count(*), max(created_at) from hunter_scans`.
- Words and links: `body_sent` split at the signature, links removed, by `decision->>'prompt_version'`.
- Template follow-ups: `pitch_events` type `sent`, `payload->>'composed_by'`.
- DNS: `dig TXT runnareach.com`, `_dmarc`, `google._domainkey`, and MX of all 308 recipient domains (script in the session scratchpad).
- Safe Browsing: `transparencyreport.google.com/transparencyreport/api/v3/safebrowsing/status?site=…` (status 1 for both link hosts).
