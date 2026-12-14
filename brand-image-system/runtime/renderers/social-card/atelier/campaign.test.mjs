import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolveCast,assess} from './campaign.mjs'
import {plan} from './atelier.mjs'
const digest=item=>createHash('sha256').update(JSON.stringify(item)).digest('hex')
test('campaign routes all four formats for each of five articles',()=>{
  const briefs=JSON.parse(readFileSync(new URL('./frankx.json',import.meta.url)))
  assert.equal(new Set(briefs.map(b=>b.source)).size,5)
  for(const b of briefs) {
    assert.equal(new Set(Object.values(b.headlines)).size,4)
    for(const channel of ['hero','og','youtube','social']) {
      const p=plan({...b,audience:'Developers',action:b.alt,referenceHash:'b'.repeat(64)},channel)
      assert.equal(p.title,b.headlines[channel])
      assert.equal(p.gate.publish,false)
    }
  }
})
test('unverified roles, vendor characters and substituted sheets stay out',()=>{
  for(const role of ['Mini Frank · Founder','lobster','copper robot','ivory robot','Mini Frank · Composer','Mini Frank · Creator','Mini Frank · Architect'])
    assert.throws(()=>resolveCast(role,[{name:'Mini-Frank-Core-Cast.png',sha256:'f'.repeat(64)}]),/Atlas/)
  for(const name of ['Codex Pet','Claude Clawd','GitHub Copilot','Mini Frank · Pilot'])
    assert.throws(()=>resolveCast(name,[]),/vendor/)
})
test('review is bound to the exact content and context',()=>{
  const item={author:'Maker',sha256:'b'.repeat(64),sourceRecord:'fixture',rights:'owned',scoreThreshold:28}
  const evidence={craft30:28}
  for(const k of ['rights','identity','sources','fonts','fullSize','thumbnail','independent'])
    evidence[k]={sha256:item.sha256,receipt:'fixture'}
  const r={reviewer:'Verifier',sha256:item.sha256,context:digest(item),decision:'accept',scores:Array(10).fill(9),evidence}
  assert.equal(assess(item,r,'Verifier'),true)
  assert.equal(assess(item,{...r,reviewer:'Maker'},'Maker'),false)
  for(const change of [{rights:'unverified'},{logo:'changed'},{sha256:'c'.repeat(64)}])
    assert.equal(assess({...item,...change},r,'Verifier'),false)
  assert.equal(assess(item,{...r,scores:Array(10).fill(8)},'Verifier'),false)
})

test('campaign evidence matches the runtime schemas and file digests',async t=>{
  const dir=process.env.ATELIER_EVIDENCE
  if(!dir) return t.skip('Supply ATELIER_EVIDENCE to check a private edition')
  const {execFileSync}=await import('node:child_process')
  const {fileURLToPath}=await import('node:url')
  execFileSync('python',['-B','-c',`import sys,json,hashlib,jsonschema
from pathlib import Path
d,s=map(Path,sys.argv[1:])
def load(p): return json.loads(p.read_bytes())
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
a,b=load(d/'manifest.json'),load(d/'exports.json')
assert len(a)==20 and len(b)==30
assert len({i['output'] for i in a+b})==50
assert load(d/'approved.json')['digest']==sha(d/'exports.json')
assert load(d/'approved.json')['approved']==[]
def validator(name):
 return jsonschema.Draft202012Validator(load(s/(name+'.schema.json')),format_checker=jsonschema.FormatChecker())
vis=validator('vis-provenance-sidecar')
job=validator('media-job')
for i in a+b:
 p=d/i['output']
 side=load(d/(p.name+'.vis.provenance.json'))
 vis.validate(side)
 assert sha(p)==i['sha256']==side['asset']['sha256']
 assert i['gate']['status']=='hold' and not i['gate']['publish']
for i in a:
 record=load(d/(i['output']+'.job.json'))
 job.validate(record)
 assert record['decision']=='blocked'
 outputs=[x for x in b if x['composition']==i['sha256']]
 assert set(record['paths']['outputs'])=={x['output'] for x in outputs}
 assert sorted(x['width'] for x in outputs)==([640,1280,1920] if i['channel']=='hero' else [i['width']])
`,dir,fileURLToPath(new URL('../../../schemas/',import.meta.url))])
})
