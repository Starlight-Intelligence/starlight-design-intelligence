// Prints a per-task table from runs/<id>/records.jsonl: pipeline x model, checks, calls, seconds.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node report.mjs runs/<id>'); process.exit(2); }
const rows = readFileSync(join(dir, 'records.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

const cell = (c) => {
  if (c.checks) return `html ${c.passed}/${c.total}${c.slop?.length ? ' slop:' + c.slop.join('+') : ''}${c.extracted === false ? ' NO-HTML' : ''}`;
  if (c.found !== undefined) return `found ${c.found}/${c.seeded} raised ${c.raised} fabricated ${c.fabricated}`;
  if (c.fixed !== undefined) return `fixed ${c.fixed}/${c.failedBefore} regressions ${c.regressions.length} growth x${c.growth}${c.stillFailing.length ? ' left:' + c.stillFailing.join(',') : ''}`;
  if (c.foundCacheKeyBug !== undefined) return `verdict ${c.verdict} bug ${c.foundCacheKeyBug}`;
  if (c.headlineOk !== undefined) return `headline ${c.headlineWords}w ${c.headlineOk ? 'ok' : 'LONG'}, sub ${c.subWords}w ${c.subOk ? 'ok' : 'LONG'}${c.flags.length ? ' ' + c.flags.join('+') : ''}`;
  if (c.invented) return `invented numbers ${c.invented.length}${c.invented.length ? ' (' + c.invented.slice(0, 4).join(',') + ')' : ''} overclaims ${c.overclaims.length}`;
  return JSON.stringify(c).slice(0, 80);
};

console.log('| task | pipeline | model | calls | seconds | result |\n| --- | --- | --- | --- | --- | --- |');
for (const r of rows.sort((a, b) => (a.task + a.pipeline).localeCompare(b.task + b.pipeline))) {
  console.log(`| ${r.task} | ${r.pipeline} | ${r.model.split('/').pop()} | ${r.calls} | ${(r.totalMs / 1000).toFixed(0)} | ${r.error ? 'ERROR ' + r.error : cell(r.checks)} |`);
}
