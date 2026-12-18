import fs from 'node:fs';
import { summary, reports, tenantOf } from './analysis.mjs';
import { causeOf } from '../src/lib/kb/causes.ts';

const output = new URL('../analysis/', import.meta.url);
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(new URL('report-summary.json', output), JSON.stringify(summary, null, 2) + '\n');
const columns = ['id', 'cause', 'tenant', 'tenantLocale', 'form', 'channel', 'intakeTag', 'receivedAt', 'mergedAt'];
const rows = reports.map((r) => ({
  ...r,
  cause: causeOf(r, tenantOf(r)),
  tenantLocale: tenantOf(r)?.locale,
  form: tenantOf(r)?.form,
  intakeTag: r.meta.intakeTag,
}));
const quote = (value) => '"' + String(value ?? '').replaceAll('"', '""') + '"';
fs.writeFileSync(new URL('report-ledger.csv', output), [columns, ...rows.map((r) => columns.map((c) => r[c]))].map((row) => row.map(quote).join(',')).join('\n') + '\n');
console.log(`${summary.rawRows} rows → ${summary.uniqueReports} reports; ${summary.groups.map((g) => `${g.cause}: ${g.count}`).join(', ')}.`);
