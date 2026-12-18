<script lang="ts">
  import update from '#lib/data/engineering-update.json';
</script>

<p>
  The course's <a href={update.source}>engineering update</a> reports
  <strong>#{update.ticket} closed on {update.closedOn}</strong>.
  This is later lifecycle evidence, separate from the 2026-10-04 report snapshot.
</p>
<ul>
  <li><strong>Parser — {update.outcomes.parser.resolution}:</strong> <code>{update.outcomes.parser.detail}</code>. Close its GitHub issue as completed.</li>
  <li><strong>Hint — {update.outcomes.hint.resolution}:</strong> {update.outcomes.hint.detail}. Close its GitHub issue as not planned, not as fixed.</li>
</ul>
<p>
  These are the engineering dispositions reported by the course, not claims that we ran
  production regression tests. Retiring the form is not a corrected hint. The source
  gives a change title but no commit hash or deployment proof. Historical report counts
  stay unchanged; distinguish resolution from severity, count, and whether a fix shipped.
</p>
