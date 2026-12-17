[2026-12-17] LESSON: a green placement number only covers the mail it tested
WHAT HAPPENED: The warm-up placement check reads 252 of 252 in the inbox since October, and it looked like proof that our email reaches people. All 7 test inboxes are personal @gmail.com accounts and warm-up mail has no links, while 41% of the businesses we pitch use Microsoft 365 and 8% sit behind Proofpoint/Barracuda/Mimecast, and every pitch carries a vercel.app link and a button. So real pitch placement has never been measured.
RULE: Before trusting a deliverability number, check which providers and which kind of message it tested. A pitch-placement claim needs a seed test of a real pitch at Gmail AND Microsoft.
TAGS: #deliverability #placement #warmup #measurement

[2026-12-17] LESSON: "interested" counts again included Pedro's own test reply
WHAT HAPPENED: The reply-audit brief counted 6 human replies and 1 interested. The interested one is GYMVMT from pedrojr22@gmail.com, Pedro's test address, already called out in the 2026-10-16 audit. The 4 "auto_reply" rows were all Gmail delivery-delay notices, not out-of-office replies. Real: 5 humans, 0 interested, 0 out-of-office.
RULE: Every reply count excludes RUNNA_TEST_EMAILS (and +tags) and reads the bodies of auto_reply rows before calling them out-of-office.
TAGS: #replies #metrics #test-data

[2026-12-17] LESSON: zsh does not split "$q" into words, so a dig loop returned nothing
WHAT HAPPENED: `for q in "TXT runnareach.com" ...; do dig +short $q; done` printed empty answers for SPF, DKIM, DMARC and MX, which read like "the domain has no email records". In zsh an unquoted $q stays one word, so dig looked up a name containing a space. Rerun with explicit arguments: all records present.
RULE: In this shell, never loop over "TYPE name" pairs with an unquoted variable; write each dig call out, or use `${=q}`. An empty DNS answer gets a second lookup with `dig name TYPE @8.8.8.8` (full output, check status) before it is reported.
TAGS: #shell #zsh #dns #verification
