// Runs tasks through pipelines on models via headless `opencode run`; one record per cell.
// Usage: node lab.mjs --tasks W5,W6 --pipelines oneshot,orchestrated --models a/b,c/d [--critic x/y] [--run id]
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { extractHtml, parseJson, runChecks } from './checks.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = new URL('./', import.meta.url);
const arg = (n, d = '') => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : d; };
const spec = JSON.parse(readFileSync(join(here, 'tasks.json'), 'utf8'));
const taskIds = arg('tasks').split(',').filter(Boolean);
const pipelines = arg('pipelines', 'oneshot').split(',');
const models = arg('models').split(',').filter(Boolean);
const critic = arg('critic', 'opencode-go/kimi-k3');
const runId = arg('run', new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
const maxCalls = +arg('max-calls', '60');
const runDir = join(here, 'runs', runId);
mkdirSync(runDir, { recursive: true });
let calls = 0;
// Empty cwd outside any repo: the model must not be able to read checks, answer keys or repo instructions.
const sandbox = join(tmpdir(), 'model-lab-sandbox');
mkdirSync(sandbox, { recursive: true });

const family = (m) => m.split('/').slice(-1)[0].split('-')[0];
const short = (m) => m.replace(/[^\w.]+/g, '_');
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').replace(/^\s*>\s.*·.*\n/m, '').trim();

function ask(model, role, text, files, dir) {
  if (++calls > maxCalls) throw new Error('max-calls reached');
  const pf = join(dir, `${role}.prompt.md`);
  writeFileSync(pf, text);
  const t0 = Date.now();
  const r = spawnSync('opencode', ['run', '-m', model, ...[pf, ...files].flatMap((f) => ['-f', f]), 'Follow the first attached file. The other attached files are its inputs. Do not use tools; answer directly.'],
    { cwd: sandbox, encoding: 'utf8', shell: true, timeout: 280000, env: { ...process.env, NO_COLOR: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  const out = strip(r.stdout || '');
  writeFileSync(join(dir, `${role}.out.md`), out);
  return { out, rec: { role, model, ms: Date.now() - t0, chars: out.length, status: r.status, err: r.status ? (r.stderr || '').slice(-200) : undefined }, file: join(dir, `${role}.out.md`) };
}

const contract = (t) => ({
  html: 'Output only the complete HTML file in one html code block.',
  json: 'Output only the JSON object.',
  md: 'Output only the markdown.',
}[t.ext]);

function oneshot(task, model, dir, inputs) {
  const p = `${spec.brandContext}\n\n${task.prompt}\n`;
  const a = ask(model, 'build', p, inputs, dir);
  return { final: a.out, steps: [a.rec] };
}

function orchestrated(task, model, dir, inputs) {
  const steps = [];
  const plan = ask(model, 'plan', `${spec.brandContext}\n\nYou are the orchestrator. Plan this task before anything is built. Reply with one JSON object: {"goal":"","decisions":[""],"steps":[""],"constraints":[""],"risks":[""]}. Be specific to the attached inputs. Task:\n${task.prompt}\n`, inputs, dir);
  steps.push(plan.rec);
  const build = ask(model, 'build', `${spec.brandContext}\n\nExecute the attached plan (the second attached file) for this task.\n${task.prompt}\n`, [...inputs, plan.file], dir);
  steps.push(build.rec);
  const rubric = join(here, '..', 'anti-slop-checklist.md');
  const crit = ask(critic, 'critique', `You are an independent critic from a different model family than the maker. Read the maker output (attached) against the task and the attached checklist. List at most 8 concrete defects, each with a quoted snippet and a fix. Rank by severity. Do not rewrite the output. Task:\n${task.prompt}\n`, [build.file, rubric], dir);
  steps.push(crit.rec);
  const fix = ask(model, 'fix', `Apply the critic's defects (second attached file) to your previous output (first input). Keep what is right, fix what the critic proved wrong, ignore a defect that is not real and say so in no more than one line at the end of an HTML comment or after the output. ${contract(task)}\nTask:\n${task.prompt}\n`, [build.file, crit.file], dir);
  steps.push(fix.rec);
  return { final: fix.out, steps };
}

function fanout(task, model, dir, inputs) {
  const steps = [];
  const plan = ask(model, 'plan', `${spec.brandContext}\n\nYou are the orchestrator. Split this task into 3 to 4 independent parts that subagents can build separately from the same plan. Reply with one JSON object: {"shared":{"palette":[""],"type":"","spacing":""},"parts":[{"name":"","brief":""}]}. Task:\n${task.prompt}\n`, inputs, dir);
  steps.push(plan.rec);
  let j = null;
  try { j = JSON.parse(plan.out.slice(plan.out.indexOf('{'), plan.out.lastIndexOf('}') + 1)); } catch { /* plan not JSON */ }
  const parts = (j?.parts || []).slice(0, 4);
  if (!parts.length) return { final: '', steps, note: 'plan had no parts' };
  const built = parts.map((p, i) => {
    const a = ask(model, `part${i + 1}`, `You are a subagent. Build only the part "${p.name}": ${p.brief}\nShared style from the plan (second attached file) must be followed exactly. Output only an HTML fragment (a section plus a style block scoped to it), no html or body tags.\n${task.prompt}\n`, [...inputs, plan.file], dir);
    steps.push(a.rec);
    return a.file;
  });
  const merge = ask(model, 'integrate', `You are the orchestrator. Merge the attached part fragments into ONE self-contained HTML file following the task contract. Resolve conflicts between fragment styles, keep one h1, one main landmark, one consistent type scale. ${contract(task)}\nTask:\n${task.prompt}\n`, [...built, plan.file], dir);
  steps.push(merge.rec);
  return { final: merge.out, steps };
}

const impl = { oneshot, orchestrated, fanout };

for (const id of taskIds) {
  const task = spec.tasks.find((t) => t.id === id);
  if (!task) { console.error('unknown task', id); continue; }
  const inputs = task.inputs.map((p) => resolve(here, p));
  for (const pipeline of pipelines) {
    for (const model of models) {
      if (pipeline === 'fanout' && task.ext !== 'html') continue;
      if (family(model) === family(critic) && pipeline === 'orchestrated') console.error(`warn: critic ${critic} shares a family with ${model}`);
      const dir = join(runDir, id, `${pipeline}__${short(model)}`);
      mkdirSync(dir, { recursive: true });
      const t0 = Date.now();
      let res;
      try { res = impl[pipeline](task, model, dir, inputs); } catch (e) { res = { final: '', steps: [], error: String(e.message) }; }
      const finalOut = task.ext === 'html' ? extractHtml(res.final) || res.final : res.final;
      writeFileSync(join(dir, `final.${task.ext}`), finalOut);
      const record = { ts: new Date().toISOString(), runId, task: id, topic: task.topic, pipeline, model, critic: pipeline === 'orchestrated' ? critic : undefined, calls: res.steps.length, totalMs: Date.now() - t0, steps: res.steps, error: res.error, note: res.note, output: `${id}/${pipeline}__${short(model)}/final.${task.ext}`, checks: runChecks(task, res.final, root) };
      appendFileSync(join(runDir, 'records.jsonl'), JSON.stringify(record) + '\n');
      console.log(id, pipeline, model, `${(record.totalMs / 1000).toFixed(0)}s`, JSON.stringify(record.checks).slice(0, 160));
    }
  }
}
