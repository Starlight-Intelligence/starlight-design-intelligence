import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolveCast,assess,locateRows,priceEvidence} from './campaign.mjs'
import {plan} from './atelier.mjs'
const digest=item=>createHash('sha256').update(JSON.stringify(item)).digest('hex')
test('campaign routes four roles plus Open Graph for each of five articles',()=>{
  const briefs=JSON.parse(readFileSync(new URL('./frankx.json',import.meta.url)))
  assert.equal(new Set(briefs.map(b=>b.source)).size,5)
  for(const b of briefs) {
    assert.equal(new Set(Object.values(b.headlines)).size,5)
    for(const channel of ['hero','og','youtube','plate','social']) {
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
assert len(a)==25 and len(b)==35
assert len({i['output'] for i in a+b})==60
assert len(load(d/'placements.json'))==5
for placement in load(d/'placements.json'):
 assert placement['decision']=='hold'
 assert placement['afterSection']==placement['article']['section']
 assert placement['article']['route'].startswith('/blog/')
 assert len(placement['hero'])==3
 assert all(len(placement[key])==1 for key in ['inline','youtube','social','openGraph'])
 assert placement['openGraph'][0]['role']==placement['hero'][0]['role']
 assert len({placement[k][0]['role'] for k in ['hero','inline','youtube','social']})==4
 assert len({placement[k][0]['sha256'] for k in ['hero','inline','youtube','social']})==4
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
 assert i['compositor']==sha(s.parent/'renderers/social-card/atelier/flagship.mjs')
 assert i['renderer']==sha(s.parent/'renderers/social-card/atelier/atelier.mjs')
 assert i['alt'].startswith(i['title'])
 if i['id'] in ['plate-04','plate-05'] and i['channel']!='plate':
  assert i['strategy']=='type specimen' and i['feature']['art'] is None
  if i['id']=='plate-04':
   price=i['settings']['source']['pricing']
   assert price['difference']==price['max']-price['pro']
   assert '$'+str(price['difference']) in i['alt']
  else:
   assert i['feature']['sample'] in i['alt']
   assert ('second proof' in i['alt'])==(i['channel']!='youtube')
 if i['channel']=='social': assert i['feature']['advice'] in i['alt']
 rows=i['settings']['source']['rows']
 assert all(r['line']>0 for r in rows)
 if i['channel']=='plate': assert [r['row'] for r in rows]==i['panel']['table']
 assert side['generation']['settings']['role']==i['role']
 assert i['gate']['status']=='hold' and not i['gate']['publish']
for i in a:
 record=load(d/(i['output']+'.job.json'))
 job.validate(record)
 assert record['decision']=='blocked'
 if i['channel']=='plate':
  assert i['workflow']=='infographic' and i.get('identity') is None
  assert i['sectionTitle'] in (d/i['output']).read_text(encoding='utf8')
 else: assert not i['panel']
 outputs=[x for x in b if x['composition']==i['sha256']]
 assert set(record['paths']['outputs'])=={x['output'] for x in outputs}
 assert sorted(x['width'] for x in outputs)==([640,1280,1920] if i['channel']=='hero' else [i['width']])
`,dir,fileURLToPath(new URL('../../../schemas/',import.meta.url))])
})

test('gallery selects matching evidence and alt text for every export',async t=>{
  const dir=process.env.ATELIER_EVIDENCE
  if(!dir) return t.skip('Supply ATELIER_EVIDENCE to check a private edition')
  const {join}=await import('node:path')
  const {runInNewContext}=await import('node:vm')
  const html=readFileSync(join(dir,'index.html'),'utf8')
  const js=readFileSync(new URL('./gallery.js',import.meta.url),'utf8')
  assert.ok(html.includes('<script>'+js+'</script>'))
  const assets=JSON.parse(readFileSync(join(dir,'manifest.json')))
  const els={'#family':{value:''},'#edition':{value:'hero'},output:{}}
  const articles=[...html.matchAll(/<article data-family="(\d+)">([\s\S]*?)<\/article>/g)].map(([,family,body])=>{
    const data=key=>body.split('data-'+key+'="')[1].split('"')[0].replaceAll('&quot;','"')
      .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
    const nodes={a:{},img:{src:body.match(/<img src="([^"]+)"/)[1],getAttribute(){return this.src},
      dataset:{alts:data('alts')}},h2:{dataset:{titles:data('titles')}},
      '[data-editions]':{dataset:{editions:data('editions')}}}
    return {dataset:{family},querySelector:k=>nodes[k]}
  })
  assert.equal(articles.length,5)
  runInNewContext(js,{document:{querySelector:k=>els[k],querySelectorAll:()=>articles}})
  for(const family of ['','0','1','2','3','4','5']) for(const channel of ['plate','social','hero','og','youtube']) {
    els['#family'].value=family
    els['#edition'].value=channel
    els['#edition'].onchange()
    const visible=articles.filter(a=>!a.hidden)
    assert.equal(els.output.textContent,visible.length+' studies')
    for(const a of visible) {
      const file=a.querySelector('a').href
      const item=assets.find(r=>r.output===file)
      assert.equal(item.channel,channel)
      assert.equal(a.querySelector('img').src,file)
      assert.equal(a.querySelector('img').alt,item.alt)
      assert.equal(a.querySelector('h2').textContent,item.title)
      assert.ok(a.querySelector('[data-editions]').textContent.includes(item.parent))
    }
  }
})

test('all private rasters retain their SVG evidence and blocked jobs stay out of DAM',async t=>{
  const dir=process.env.ATELIER_EVIDENCE
  if(!dir) return t.skip('Supply ATELIER_EVIDENCE')
  const {join,dirname}=await import('node:path')
  const {checkAtelierTrace}=await import('./provenance.mjs')
  const {prepareRegistration}=await import('../../../../../scripts/register-media-asset.mjs')
  const read=name=>readFileSync(join(dir,name))
  const files=JSON.parse(read('exports.json'))
  assert.equal(files.length,35)
  for(const item of files) {
    const meta=JSON.parse(read(item.output+'.vis.provenance.json'))
    const {parent}=checkAtelierTrace(item.output,meta,read)
    assert.equal(parent.asset.sha256,item.composition)
    assert.equal(parent.generation.model,null)
    assert.equal(meta.generation.model,null)
  }
  for(const item of JSON.parse(read('manifest.json'))) {
    assert.throws(()=>prepareRegistration({assetRoot:dirname(dir),
      jobPath:join(dir,item.output+'.job.json')}),/approved media-job assertion/)
  }
})

test('plate evidence stays inside one cited section and matches the accessible rows',()=>{
  const b={sectionTitle:'Example',panel:{table:[['App','Local']]},alt:'App — Local.',rowSources:['On device']}
  const source='## Example\n| | App | Other |\n| --- | --- | --- |\n| Audio | On device | Cloud |'
  assert.equal(locateRows(source,b)[0].line,4)
  assert.throws(()=>locateRows('## Example\n## Elsewhere\nOn device',b),/source row/)
  assert.throws(()=>locateRows(source+'\nOn device',b),/ambiguous/)
  assert.throws(()=>locateRows(source,{...b,alt:'Other'}),/alt/)
  assert.throws(()=>locateRows(source,{...b,rowSources:[]}),/coverage/)
  b.rowSources=[{field:'Audio',column:'App',value:'On device'}]
  assert.equal(locateRows(source,b)[0].header,2)
  assert.throws(()=>locateRows(source.replace('App | Other','Other | App'),b),/cell/)
  assert.throws(()=>locateRows(source.replace('Other','App'),b),/cell/)
})

test('the discovery hook preserves its title across three lines',()=>{
  const issues=JSON.parse(readFileSync(new URL('./frankx.json',import.meta.url)))
  const hooks=issues.filter(b=>b.feature.discovery)
  assert.deepEqual(hooks.map(b=>b.id),['plate-01'])
  for(const b of hooks) {
    assert.equal(b.feature.discovery.length,3)
    assert.equal(b.feature.discovery.join(' '),b.headlines.youtube)
  }
})

test('monthly upgrade math, captions and primary reference must agree with the source snapshot',()=>{
  const b=JSON.parse(readFileSync(new URL('./frankx.json',import.meta.url)))[3]
  const article='**Pro ($20)**\n**Max 5x ($100)**'
  const check=(brief=b,day=b.feature.pricing.checked)=>priceEvidence(article,[{line:1},{line:2}],brief,day)
  assert.equal(check().difference,80)
  for(const change of [{max:200},{pro:17},{currency:'EUR'},{period:'annual'},{source:'unknown'}]) {
    const other=structuredClone(b)
    Object.assign(other.feature.pricing,change)
    assert.throws(()=>check(other),/monthly pricing/)
  }
  assert.throws(()=>check({...b,headlines:{youtube:'Worth $50 more?'}}),/copy drift/)
  assert.throws(()=>check({...b,feature:{...b.feature,alt:'Stale price'}}),/copy drift/)
  assert.throws(()=>check(b,'2026-12-15'),/Refresh/)
})
