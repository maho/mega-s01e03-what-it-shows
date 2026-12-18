## Latest disposition — closed as completed

The engineering update on https://hq.mega.dev/challenges/what-it-shows reports
**#4471 closed 2026-10-05**, with parser **fixed**:
`fix(dates): parse dd/mm for eu locales`.

Closing this issue as **completed** based on that source. This is not an assertion
that we independently tested the deployed fix, and the historical reproduction
and acceptance checklist below remain the original engineering contract.
The separate hint issue #2 is **not planned**, not fixed: booking-v3 was retired.

## Original problem and evidence

The shared date parser always reads month first, even when a tenant writes dates
day first. Day and month can swap between the intended booking and its invitation.
This is independent of booking-v3's misleading input hint, tracked separately in #2.

**Reports covered: 379 unique reports from #4471**, across 11 tenants, received
2026-04-01 through 2026-10-04. This is the 2026-10-04 export snapshot, not a live count.

## Evidence and classification

- `src/lib/kb/causes.ts`: `causeOf` first checks the tenant's locale with
  `Intl.DateTimeFormat(...).formatToParts`. For day-first tenants, app and email
  reports plus booking-v2 form reports belong to `parser`.
- Look tenants up in `src/lib/data/tenants/*.json`. Do not infer their locale from
  `meta.browserLocale` or treat `meta.intakeTag` as the diagnosis.
- 356 of these reports were intake-tagged `parser`; 23 were incorrectly tagged `hint`.
- R-41200: harbour.dental, app, en-GB / booking-v2; 7 April became 4 July.
- R-41205: morrow.tax, app; 3 October became 10 March. Tenant locale is fr-FR,
  despite browser locale en-US and intake tag hint.
- Full membership and configured tenant details: `analysis/report-ledger.csv`
  (filter `cause=parser`) and `analysis/report-summary.json`.

The source export contains 427 rows but only 412 unique report IDs. Deduplicate
by ID before counting; do not subtract or count overlapping pages again.

## Reproduction contract

The export supplies a cause model, not the production parser implementation.
Use the following contract when reproducing in the actual product:

1. Configure harbour.dental as en-GB / booking-v2.
2. Create a booking through the app for 7 April 2026, represented as `07/04/2026`.
3. Pass the date through the shared parsing/invite path.
4. Reported/modelled behavior: July 4; expected: April 7.

The model itself is reproducible with `npm ci && npm test && npm run analyze`.
No production fix or live reproduction has been verified in this KB export.

## Acceptance criteria

- [ ] Parse using the tenant's documented date contract rather than unconditional MM/DD.
- [ ] Cover ambiguous dates such as 07/04/2026 and unambiguous day-first dates such as 23/04/2026.
- [ ] Reject invalid calendar dates rather than silently normalizing them.
- [ ] Preserve the intended calendar day through the generated invite.
- [ ] Add app, email, and booking-v2 regression cases with en-GB / fr-FR and a month-first control.
- [ ] Verify this change independently of the booking-v3 hint fix in #2.

## Preserved uncertainty

R-41202, R-41209, R-41236, R-41344, and R-41620 describe a one-day move.
`desk-notes.json` calls them out. The supplied tenant model files all five under
parser, so they remain included in 379. Preserve their original wording and
investigate whether another failure path exists; this export alone does not prove
a timezone defect or justify a third cause count.

## Operational context

Use receivedAt for onset, mergedAt for filing. A July merge spike reflects a batch
of older reports, not a July onset. Reports continued after the merge; known/queued
does not mean fixed. Merge future reports only after establishing the same
supported cause, not merely a matching subject.

Signed review: `src/routes/kb/incidents/4471-review/+page.svx`.
Rendered review: `build/kb/incidents/4471-review/index.html` (desk ref DR-5FKF-QDXK).
