## Latest disposition — closed as not planned

The engineering update on https://hq.mega.dev/challenges/what-it-shows reports
**#4471 closed 2026-10-05**, with hint **won't fix**:
**booking-v3 form retired**.

Closing this issue as **not planned**, not completed. The misleading hint was not
reported as corrected; retirement removed this form from use. Historical report
counts and the original reproduction and acceptance checklist remain evidence,
not a claim that the hint was fixed. The separate parser issue #1 is completed.

## Original problem and evidence

Booking-v3 displays `MM/DD/YYYY` below the date field, but the form interprets
input using a day-first tenant's locale. Following the visible hint can therefore
swap the intended month and day. This is a UI input-contract defect independent
of the shared-parser bug tracked in #1.

**Reports covered: 33 unique reports from #4471**, across 3 tenants, received
2026-04-17 through 2026-09-22. This is the 2026-10-04 export snapshot, not a live count.

## Evidence and classification

- `src/lib/kb/causes.ts`: `DATE_HINT['booking-v3']` is `MM/DD/YYYY`.
  `causeOf` identifies `hint` for a day-first tenant when channel is `form`
  and its configured form is booking-v3.
- Affected tenants: alder.physio (de-DE), copper.studio (es-ES), pale.harbour (pt-PT).
- 18 reports were intake-tagged `hint`; 15 were incorrectly tagged `parser`.
- R-41230: copper.studio, form; 6 January became 1 June, despite intake tag parser.
- R-41241: alder.physio, form; appointments for 6 August appeared on 8 June.
- R-41251: pale.harbour, form; 7 January appeared as 1 July.
- Full membership: `analysis/report-ledger.csv` (filter `cause=hint`) and
  `analysis/report-summary.json`. Membership uses configured tenant locale and
  form, not the browser locale, subject, or intake guess.

Deduplicate export rows by report ID. These 33 reports were merged into #4471
but need their own engineering issue and an independent fix.

## Reproduction contract

The export supplies form-hint configuration and a cause model, not a live booking app.

1. Configure alder.physio as de-DE / booking-v3 and open the booking form.
2. Observe the visible `MM/DD/YYYY` hint.
3. Following the hint, enter August 6, 2026 as `08/06/2026`.
4. Reported/modelled behavior: the day-first form reads June 8; expected: August 6,
   with the hint and parsing contract agreeing.

Run `npm ci && npm test && npm run analyze` to verify classification against the
export. No production fix or live reproduction has been verified here.

## Acceptance criteria

- [ ] Render a date-format hint consistent with the form's actual tenant-specific interpretation.
- [ ] Verify displayed hint, submitted value, parsed date, and resulting booking agree.
- [ ] Cover de-DE, es-ES, and pt-PT booking-v3 forms with ambiguous day/month pairs.
- [ ] Cover a month-first tenant and booking-v2 controls without regressing their contracts.
- [ ] Do not change app/email classification merely because the tenant also uses booking-v3.
- [ ] Verify this fix independently of the shared-parser change in #1.

## Triage

An alder.physio form report and app report can share the exact same subject but
have different causes. Likewise copper.studio and morrow.tax form reports may
share subjects yet differ. Keep these causes apart. Read the body and look up
the configured tenant; unknown causes need investigation, not automatic merging.

Signed review: `src/routes/kb/incidents/4471-review/+page.svx`.
Rendered review: `build/kb/incidents/4471-review/index.html` (desk ref DR-70DV-KNKT).
