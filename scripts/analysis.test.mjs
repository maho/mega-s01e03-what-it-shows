import test from 'node:test';
import assert from 'node:assert/strict';
import { raw, reports, summary, tenantOf } from './analysis.mjs';
import { causeOf, dayFirst, sameCause, uniqueById } from '../src/lib/kb/causes.ts';
import { deskRef } from '../src/lib/kb/desk-ref.ts';
import fs from 'node:fs';

test('overlapping export pages count once per id', () => {
  assert.equal(raw.length, 427);
  assert.equal(reports.length, 412);
  assert.equal(summary.duplicateRows, 15);
  for (const report of raw) {
    assert.deepEqual(report, uniqueById(raw).find((r) => r.id === report.id));
  }
});

test('all reports have a tenant-derived cause; groups partition the ticket', () => {
  assert.deepEqual(Object.fromEntries(summary.groups.map((g) => [g.cause, g.count])), { parser: 379, hint: 33 });
  assert.equal(summary.groups.reduce((n, g) => n + g.count, 0), reports.length);
  assert.equal(new Set(summary.groups.flatMap((g) => g.reportIds)).size, reports.length);
  assert.ok(reports.every((r) => tenantOf(r) && causeOf(r, tenantOf(r))));
});

test('tenant configuration wins over intake guesses and browser locale', () => {
  assert.equal(summary.intakeDisagreements.length, 38);
  const report = reports.find((r) => r.id === 'R-41205');
  assert.equal(report.meta.browserLocale, 'en-US');
  assert.equal(tenantOf(report).locale, 'fr-FR');
  assert.equal(causeOf(report, tenantOf(report)), 'parser');
  assert.equal(dayFirst('en-US'), false);
  assert.equal(dayFirst('fr-FR'), true);
});

test('subject similarity is neither necessary nor sufficient for merging', () => {
  assert.deepEqual(summary.dedupeCases.map((c) => c.sameCause), [true, false, false, true, false]);
  assert.equal(sameCause({ channel: 'email' }, undefined, { channel: 'email' }, undefined), false);
});

test('the five one-day descriptions remain explicitly caveated in their filed group', () => {
  assert.equal(summary.groups.find((g) => g.cause === 'parser').readAsOneDayMove, 5);
  assert.equal(summary.groups.find((g) => g.cause === 'hint').readAsOneDayMove, 0);
});

test('weekly received and merged totals conserve all reports', () => {
  assert.equal(summary.weeks.reduce((n, w) => n + w.received, 0), reports.length);
  assert.equal(summary.weeks.reduce((n, w) => n + w.merged, 0), reports.length);
  assert.ok(summary.weeks.find((w) => w.week === '2026-06-29').merged > 180);
});

test('rendered desk reference derives from the signature', () => {
  const page = fs.readFileSync(new URL('../src/routes/kb/incidents/4471-review/+page.svx', import.meta.url), 'utf8');
  const signature = page.match(/^signature: '([^']+)'$/m)[1];
  assert.ok(signature.startsWith('v1.'), 'Use the course-issued signature, not an author label');
  assert.equal(deskRef(' ' + signature + ' '), deskRef(signature));
  assert.match(deskRef(signature), /^DR-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
});

test('later engineering update preserves distinct closure reasons', () => {
  const update = JSON.parse(fs.readFileSync(new URL('../src/lib/data/engineering-update.json', import.meta.url)));
  assert.equal(update.closedOn, '2026-10-05');
  assert.equal(update.outcomes.parser.githubStateReason, 'completed');
  assert.equal(update.outcomes.hint.githubStateReason, 'not_planned');
  assert.equal(update.outcomes.hint.resolution, "won't fix");
});
