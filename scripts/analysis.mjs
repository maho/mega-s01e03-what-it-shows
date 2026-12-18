import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { causeOf, groupByCause, readAs, uniqueById } from '../src/lib/kb/causes.ts';
import { DEDUPE_CASES } from '../src/lib/kb/dedupe-cases.ts';
import { sameCause } from '../src/lib/kb/causes.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const json = (path) => JSON.parse(fs.readFileSync(root + path, 'utf8'));
export const raw = json('src/lib/data/reports-4471.json');
export const tenants = fs.readdirSync(root + 'src/lib/data/tenants').sort()
  .map((name) => json('src/lib/data/tenants/' + name));
const directory = new Map(tenants.map((tenant) => [tenant.handle, tenant]));
export const tenantOf = (report) => directory.get(report.tenant);
export const notes = json('src/lib/data/desk-notes.json');
export const reports = uniqueById(raw).filter((report) => report.mergedInto === 4471);
export const groups = groupByCause(reports, tenantOf);

const monday = (iso) => {
  const date = new Date(iso.slice(0, 10) + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
};
const weekMap = new Map();
for (const report of reports) {
  for (const [field, key] of [['receivedAt', 'received'], ['mergedAt', 'merged']]) {
    if (!report[field]) continue;
    const week = monday(report[field]);
    const row = weekMap.get(week) ?? { week, received: 0, merged: 0 };
    row[key]++;
    weekMap.set(week, row);
  }
}

export const summary = {
  ticket: 4471,
  snapshotDate: '2026-10-04',
  rawRows: raw.length,
  uniqueReports: reports.length,
  duplicateRows: raw.length - uniqueById(raw).length,
  groups: groups.map(({ reports: rs, ...group }) => ({
    ...group,
    count: rs.length,
    reportIds: rs.map((report) => report.id).sort(),
    readAsOneDayMove: readAs({ ...group, reports: rs }, notes.oneDayMove),
    byChannel: Object.fromEntries(['app', 'email', 'form'].map((channel) => [channel, rs.filter((r) => r.channel === channel).length])),
  })),
  intakeDisagreements: reports.filter((r) => causeOf(r, tenantOf(r)) !== r.meta.intakeTag).map((r) => r.id),
  dedupeCases: DEDUPE_CASES.map(({ a, b, why }) => ({
    why,
    a,
    b,
    sameSubject: a.subject === b.subject,
    sameCause: sameCause(a, tenantOf(a), b, tenantOf(b)),
  })),
  weeks: [...weekMap.values()].sort((a, b) => a.week.localeCompare(b.week)),
};
