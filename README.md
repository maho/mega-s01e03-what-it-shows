# kb — the support knowledge base

## S01E03 review and reproducible rendered copy

The course export contains 427 rows representing 412 unique reports. The supplied
tenant-aware logic identifies **379 parser reports** and **33 booking-v3 hint reports**.
The 15 overlapping rows are not additional reports; 38 intake tags disagree with the
tenant-derived cause. Five one-day descriptions are preserved as caveats, not silently
promoted to a proven third root cause.

- [Signed incident review source](src/routes/kb/incidents/4471-review/+page.svx)
- [Rendered review as the desk sees it](build/kb/incidents/4471-review/index.html)
- [Parser issue](https://github.com/maho/mega-s01e03-what-it-shows/issues/1)
- [Booking-v3 hint issue](https://github.com/maho/mega-s01e03-what-it-shows/issues/2)
- [Per-report audit ledger](analysis/report-ledger.csv)
- [Computed counts, report IDs, dedupe cases, and weekly timeline](analysis/report-summary.json)
- [Replacement decision](src/routes/kb/decisions/0002-dedupe-by-cause/+page.svx)

The historical accepted decision 0001 is unchanged. The current triage document is
corrected, while decision 0002 explicitly does not claim live desk acceptance or rollout.
This is a review of the **2026-10-04 data snapshot**. A later engineering update on
the course page reports #4471 closed on **2026-10-05**: parser **fixed** with
`fix(dates): parse dd/mm for eu locales`; hint **won't fix** because the booking-v3
form was retired. Issue #1 is closed as completed; issue #2 as not planned.
The source is preserved in `src/lib/data/engineering-update.json`. These are reported
engineering outcomes, not a claim that we independently tested production changes.

### Reproduce

Use Node.js 22.18+ (native TypeScript stripping) or newer and npm:

```sh
npm ci
npm test
npm run build
npm run preview
```

Open the preview's `/kb/incidents/4471-review/` route. All KB pages are statically
rendered with Svelte, mdsvex, and the exported components, not replaced by a manually
typed HTML summary. Numeric findings in the review come from its component at render
time. The page ends with a desk reference computed from its frontmatter signature.
The full static site, including CSS and JavaScript, is committed under `build/`.

## Original export documentation

**kb** = knowledge base. What the support desk knows about how our products break, written
down where the code can keep it honest.

One desk takes reports for every product we run: `sched-prod` (calendar invites for about
300k people) and the rest. When something
goes wrong, the reports reach the desk first. This kb is how the desk triages them, what each
incident turned out to be, and why we decided what we decided.

## What's here

```
src/routes/kb/      the pages (.svx: Markdown with components)
  triage/           how the desk handles incoming reports
  incidents/        one page per big ticket
  decisions/        numbered decision records
src/lib/kb/         components and the logic they run
src/lib/layouts/    the frame every page shares
src/lib/data/       exports from the ticket system
```

## Conventions

- Words in the page, logic in `src/lib` (imported as `#lib/…`). A number that can be computed belongs in a component.
- Every page starts with frontmatter: `title`, `owner`, `status`, `reviewed`.
- A decision is never edited after it is accepted. A new record replaces it.
- A page you add is signed: its frontmatter carries your `signature` and it ends with `<RenderStamp {signature} />`, so the desk knows who wrote it.

## Owners

Support desk. Decision records: whoever signed them.

---

Exported 2026-10-04 from the `support` repo, `apps/kb/` → `src/`.
