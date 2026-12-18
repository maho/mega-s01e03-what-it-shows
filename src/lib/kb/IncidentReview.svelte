<script lang="ts">
  import raw from '#lib/data/reports-4471.json';
  import notes from '#lib/data/desk-notes.json';
  import update from '#lib/data/engineering-update.json';
  import { groupByCause, readAs, uniqueById, type Report } from '#lib/kb/causes';
  import { tenantOf } from '#lib/kb/locales';

  const reports = uniqueById(raw as Report[]).filter((r) => r.mergedInto === 4471);
  const groups = groupByCause(reports, tenantOf);
  const duplicateRows = raw.length - uniqueById(raw as Report[]).length;
  const mismatches = groups.reduce((n, g) => n + g.reports.filter((r) => r.meta.intakeTag !== g.cause).length, 0);
  const mergeDays = [...new Set(reports.flatMap((r) => r.mergedAt ? [r.mergedAt.slice(0, 10)] : []))].sort();
  const firstMergeDay = mergeDays[0];
  const firstMergeCount = reports.filter((r) => r.mergedAt?.startsWith(firstMergeDay)).length;
  const beforeFirstMerge = reports.filter((r) => r.receivedAt.slice(0, 10) < firstMergeDay).length;
  const months = [...new Set(reports.map((r) => r.receivedAt.slice(0, 7)))].sort();
</script>

<p>
  Snapshot through <strong>2026-10-04</strong>: <strong>{raw.length}</strong> exported rows,
  <strong>{duplicateRows}</strong> repeated IDs, <strong>{reports.length}</strong> unique reports,
  <strong>{groups.length}</strong> causes. Count one report per ID, not one per export row.
</p>

<table>
  <thead><tr><th>Cause</th><th>Reports</th><th>Tenants</th><th>Received</th><th>Separate engineering ticket</th><th>Outcome</th></tr></thead>
  <tbody>
    {#each groups as g (g.cause)}
      <tr>
        <td><code>{g.cause}</code></td>
        <td>{g.reports.length}</td>
        <td>{g.tenants}</td>
        <td>{g.firstSeen} → {g.lastSeen}</td>
        <td><a href={`https://github.com/maho/mega-s01e03-what-it-shows/issues/${g.cause === 'parser' ? 1 : 2}`}>{g.cause === 'parser' ? 'Locale-aware parser' : 'Locale-correct booking-v3 hint'}</a></td>
        <td>{g.cause === 'unplaced' ? 'investigate' : `${update.outcomes[g.cause].resolution}: ${update.outcomes[g.cause].detail}`}</td>
      </tr>
    {/each}
  </tbody>
</table>

<h3>Intake is not the cause</h3>
<p>
  <strong>{mismatches}</strong> reports disagree with their intake tags. Tenant locale and booking-form
  version decide the filed cause; the reporter's browser locale and <code>meta.intakeTag</code> do not.
</p>
<table>
  <thead><tr><th>Tenant-derived cause</th><th>Tagged parser</th><th>Tagged hint</th></tr></thead>
  <tbody>
    {#each groups as g (g.cause)}
      <tr><td>{g.cause}</td><td>{g.taggedAs.parser ?? 0}</td><td>{g.taggedAs.hint ?? 0}</td></tr>
    {/each}
  </tbody>
</table>

{#each groups as g (g.cause)}
  {#if readAs(g, notes.oneDayMove)}
    <p>
      <strong>{readAs(g, notes.oneDayMove)}</strong> reports describe a one-day move:
      {notes.oneDayMove.join(', ')}. The supplied model files them under <code>{g.cause}</code> by tenant.
      Preserve their wording and investigate the discrepancy before asserting a timezone bug;
      these descriptions alone do not establish a third root cause. They remain included in the
      <code>{g.cause}</code> count, not counted twice.
    </p>
  {/if}
{/each}

<h3>Received time is not merge time</h3>
<p>
  <strong>{beforeFirstMerge}</strong> reports arrived before the first merge day,
  <strong>{firstMergeDay}</strong>, when <strong>{firstMergeCount}</strong> reports were merged.
  That merge spike is backlog processing, not evidence that the defect began in July.
  Reports already arrived in April and continued after the batch merge; “known” did not mean fixed.
</p>
<table>
  <thead><tr><th>Received month</th><th>Unique reports</th></tr></thead>
  <tbody>
    {#each months as month}
      <tr><td>{month}</td><td>{reports.filter((r) => r.receivedAt.startsWith(month)).length}</td></tr>
    {/each}
  </tbody>
</table>

<h3>Traceable examples</h3>
<table>
  <thead><tr><th>Report</th><th>Tenant / channel</th><th>Evidence</th><th>Filed cause</th></tr></thead>
  <tbody>
    <tr><td>R-41200</td><td>harbour.dental / app</td><td>7 April becomes 4 July; tenant en-GB, booking-v2</td><td>parser</td></tr>
    <tr><td>R-41205</td><td>morrow.tax / app</td><td>3 October becomes 10 March; tenant fr-FR despite browser en-US and intake hint</td><td>parser</td></tr>
    <tr><td>R-41230</td><td>copper.studio / form</td><td>6 January becomes 1 June; tenant es-ES, booking-v3 despite intake parser</td><td>hint</td></tr>
    <tr><td>R-41241</td><td>alder.physio / form</td><td>6 August becomes 8 June; tenant de-DE, booking-v3</td><td>hint</td></tr>
  </tbody>
</table>
