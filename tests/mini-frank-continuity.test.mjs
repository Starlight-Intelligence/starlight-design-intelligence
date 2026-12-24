import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {verifyMiniFrankMasters,assertCanonicalGenerationAllowed} from '../scripts/verify-mini-frank.mjs';
const names=['mini-frank-blue-eyes-sheet.jpg','Mini-Frank-Cast-Model-Sheet.png'];
const hash=x=>createHash('sha256').update(x).digest('hex');
test('missing masters fail closed',async()=>{const dir=await mkdtemp(join(tmpdir(),'mini-frank-'));try{const r=await verifyMiniFrankMasters(dir);assert.equal(r.master_verified,false);assert.deepEqual(r.assets.map(x=>x.status),['MISSING','MISSING']);assert.throws(()=>assertCanonicalGenerationAllowed(r,names),/BLOCKED/);}finally{await rm(dir,{recursive:true,force:true});}});
test('tampered master fails closed',async()=>{const dir=await mkdtemp(join(tmpdir(),'mini-frank-'));try{await writeFile(join(dir,names[0]),'tampered');const r=await verifyMiniFrankMasters(dir);assert.equal(r.assets[0].status,'HASH_MISMATCH');assert.equal(r.master_verified,false);}finally{await rm(dir,{recursive:true,force:true});}});
test('a caller cannot replace trusted pins or replay an October receipt', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'mini-frank-'));
  t.after(() => rm(dir, {recursive:true, force:true}));
  const expected = {};
  for (const n of names) { await writeFile(join(dir,n),n); expected[n]=hash(n); }
  const r = await verifyMiniFrankMasters(dir,{expected});
  assert.equal(r.master_verified,false);
  const assets = names.map(name => ({name,status:'VERIFIED',observed_sha256:expected[name]}));
  for (const reference_revision of ['2026-10-09.4','V5']) {
    assert.throws(() => assertCanonicalGenerationAllowed({assets,reference_revision,master_verified:true},names),/BLOCKED/);
  }
});

test('VIS sends a null alias for an exact name, never for a different identity', async () => {
  const {validateResult} = await import('../skills/infogenius/casting/casting-resolver.mjs');
  const res = {status:'resolved',identity_id:'host.frank',identity_name:'Mini Frank',query:'mini-frank',matched_alias:null};
  assert.deepEqual(validateResult(res),[]);
  assert.ok(validateResult({...res,query:'Omega'}).length);
});
