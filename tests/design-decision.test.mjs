// Synthetic records are generated in a temporary directory. They do not authorize any brand asset.
import { strict as assert } from 'node:assert';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { verifyDecision } from '../scripts/verify-design-decision.mjs';

const script = fileURLToPath(new URL('../scripts/verify-design-decision.mjs', import.meta.url));
const svg = label => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="32"><text x="2" y="20">${label}</text></svg>`;
const digest = data => createHash('sha256').update(data).digest('hex');

function fixture(t) {
  const parent = mkdtempSync(join(tmpdir(), 'design-decision-'));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const root = join(parent, 'product');
  mkdirSync(join(root, 'records'), { recursive: true });
  const save = (path, data) => {
    writeFileSync(join(root, path), data);
    return { path, sha256: digest(data) };
  };
  const recordFile = join(root, 'records/design-decision.json');
  const contract = save('contract.md', 'Synthetic approved fixture, with component and motion specifications.');
  const screenshot = save('screen.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZ0kAAAAASUVORK5CYII=', 'base64'));
  const recordingSource = 'https://evidence.example/review/recording/v2';
  const observed = 'Selection moves focus to the evidence.';
  const witness = {source: recordingSource, observer: 'Fixture reviewer', revision: 'v2', observed_sha256: digest('synthetic recording bytes'),
    mime: 'video/webm', observation: observed};
  const references = [
    {kind:'refero', source:'https://refero.design/flows/1234', evidence:screenshot},
    {kind:'figma', source:'https://www.figma.com/design/FixtureKey/Specimen?node-id=2-15', evidence:screenshot},
    {kind:'screenshot', source:'https://product.example/review', evidence:screenshot},
    {kind:'recording', source:recordingSource, evidence:save('private.json', JSON.stringify(witness)), private_witness:true},
    {kind:'approved-asset', source:'brand.svg', evidence:save('brand.svg',svg('mark')), approval:{owner:'Fixture brand owner', record:contract}}
  ].map(row => ({owner:'Fixture studio', observed, use:'analysis', ...row}));
  const directions = ['Ledger','Spread','Map'].map((id, i) => ({
    id, composition: ['Two-pane table','Editorial spread','Relationship graph'][i],
    interaction: ['Select row into inspector','Expand marginalia','Traverse graph nodes'][i],
    board: save(`board-${i}.svg`, svg(id)), scores: [4-i,4,5]
  }));
  const record = {
    schema_version:'starlight.design_decision.v1', surface:'Review queue', job:'Decide one pending item.', owner:'Fixture designer',
    contract:{brand:contract, visual:contract, components:contract.path, motion:contract.path},
    references, criteria:['Task clarity','Accessibility','Reuse'], directions,
    selection:{id:'Ledger', reason:'Keeps open evidence adjacent to its decision.', rejections:[
      {id:'Spread', reason:'Evidence navigation needs a page turn.', reopen_when:'Long-form reviewing becomes the primary job.'},
      {id:'Map', reason:'Tests require a lookup before the first decision.', reopen_when:'Dependency exploration is the primary job.'}]}
  };
  function check() {
    writeFileSync(recordFile, JSON.stringify(record));
    return verifyDecision(recordFile, root);
  }
  return { parent, root, save, recordFile, witness, record, check };
}

test('accepts a self-contained decision, resolving evidence relative to the supplied product root', t => {
  const {recordFile, root, check} = fixture(t);
  assert.deepEqual(check(), {surface:'Review queue', selected:'Ledger', reference_count:5, private_witness_count:1});
  const output = execFileSync(process.execPath, [script, recordFile, '--root', root], {cwd:tmpdir()});
  assert.equal(JSON.parse(output).selected, 'Ledger');
});

const defects = [
  ['missing source lane', f => f.record.references.splice(1,1), /reference count|missing reference/],
  ['generic Figma link', f => {f.record.references[1].source='https://www.figma.com/design/File/Board';}, /Figma node/],
  ['Refero impostor host', f => {f.record.references[0].source='https://refero.design.example/flows/1';}, /Refero item/],
  ['external brand authority lacking local approval', f => {delete f.record.references[4].approval;}, /approver/],
  ['approval proof hash drift', f => {f.record.references[4].approval.record.sha256='0'.repeat(64);}, /digest mismatch/],
  ['observation edited after witnessed recording', f => {f.record.references[3].observed='Other';}, /observation mismatch/],
  ['wrong witnessed media', f => {f.record.references[3].evidence=f.save('private.json',JSON.stringify({...f.witness,mime:'image/png'}));}, /witnessed video/],
  ['unreadable direct evidence', f => {f.record.references[2].evidence.path='missing.png';}, /ENOENT/],
  ['renamed text used as screenshot', f => {f.record.references[2].evidence=f.save('fake.png','Synthetic prose');}, /raster screenshot/],
  ['same board bytes under another filename', f => {f.record.directions[1].board=f.save('duplicate.svg',svg('Ledger'));}, /duplicate board/],
  ['stale board digest', f => {writeFileSync(join(f.root,'board-0.svg'),svg('revised'));}, /digest mismatch/],
  ['visual contract rewritten', f => {writeFileSync(join(f.root,'contract.md'),'changed contract');}, /digest mismatch/],
  ['component pointer names a directory', f => {f.record.contract.components='records';}, /regular file/],
  ['case-only interaction difference', f => {f.record.directions[1].interaction='  SELECT  ROW INTO INSPECTOR';}, /duplicate interaction/],
  ['criterion repeated under different casing', f => {f.record.criteria[2]=' TASK   CLARITY ';}, /duplicate criterion/],
  ['score uses a different scale', f => {f.record.directions[1].scores[0]=6;}, /score outside/],
  ['lower-scoring selection', f => {f.record.selection.id='Map';}, /highest-scoring/],
  ['same loser twice', f => {f.record.selection.rejections[1].id='Spread';}, /duplicate rejected/],
  ['omitted reopen condition', f => {f.record.selection.rejections[1].reopen_when='';}, /reopening condition/],
  ['source points outside root', f => {f.record.contract.motion='../motion.css';}, /root-relative/],
  ['outbound symlink', f => {
    const outside=join(f.parent,'outside.svg');
    writeFileSync(outside,svg('Ledger'));
    symlinkSync(outside,join(f.root,'symlink.svg'));
    f.record.directions[0].board.path='symlink.svg';
  }, /outside evidence root/]
];
for (const [label, mutate, expected] of defects) test('rejects ' + label, t => {
  const f = fixture(t);
  mutate(f);
  assert.throws(f.check, expected);
});

test('CLI fails closed for a malformed or oversized record and extra arguments', t => {
  const f = fixture(t);
  for (const text of ['{', ' '.repeat(1024*1024+1)]) {
    writeFileSync(f.recordFile, text);
    assert.equal(spawnSync(process.execPath,[script,f.recordFile]).status,1);
  }
  assert.equal(spawnSync(process.execPath,[script, f.recordFile, '--unused']).status,1);
});
