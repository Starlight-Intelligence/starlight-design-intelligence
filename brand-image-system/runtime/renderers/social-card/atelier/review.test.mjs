import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {roles} from './flagship.mjs'
import {inspectEdition,worksheet,evaluate} from './review.mjs'

const hash=s=>createHash('sha256').update(s).digest('hex')
function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'atelier-review-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const put=(name,data)=>writeFileSync(join(dir,name),JSON.stringify(data))
  const article={path:'article.mdx',section:'Opening'}
  const route={article,afterSection:article.section}
  const exports=[],sources=[]
  function asset(item) {
    const {output,role}=item
    writeFileSync(join(dir,output),output)
    item.sha256=hash(output)
    put(output+'.vis.provenance.json',{asset:{sha256:item.sha256,relative_path:output},
      generation:{settings:{role,parent:item.composition||item.parent}}})
    return item
  }
  for(const [channel,role] of Object.entries(roles)) {
    const id='plate-01'
    const src=asset({id,output:id+'-'+channel+'.svg',channel,role,parent:hash('art'),
      brand:'frankx',workflow:'fixture',settings:{source:article},author:'Maker',scoreThreshold:28})
    sources.push(src)
    const group=[]
    route[({og:'openGraph',plate:'inline'})[channel]||channel]=group
    for(const width of channel==='hero'?[640,1280,1920]:[1200]) {
      const row=asset({...src,width,height:640,alt:'Specimen',output:src.output+'-'+width+'.png',
        composition:src.sha256,context:hash(JSON.stringify(src))})
      exports.push(row)
      group.push({width,height:640,alt:row.alt,output:row.output,sha256:row.sha256,role})
    }
    put(src.output+'.job.json',{workflowId:src.workflow,brandId:src.brand,paths:{outputs:group.map(x=>x.output)}})
  }
  put('exports.json',exports)
  put('approved.json',{digest:hash(JSON.stringify(exports)),revision:'fixture'})
  put('manifest.json',sources)
  put('placements.json',[route])
  return dir
}
function scored(edition) {
  const sheet=worksheet(edition)
  sheet.reviewer='Verifier'
  for(const row of sheet.items) Object.assign(row,{decision:'accept',scores:Array(10).fill(9),
    craft30:28,notes:'Fixture only',thumbnail:true,fullSize:true})
  return sheet
}
test('output and source bytes are reopened, never trusted from the manifest',t=>{
  const dir=fixture(t)
  const edition=inspectEdition(dir)
  for(const name of [edition.items[0].output,'plate-01-hero.svg']) {
    writeFileSync(join(dir,name),'changed')
    assert.throws(()=>inspectEdition(dir),/File changed/)
    writeFileSync(join(dir,name),name)
  }
})
test('metadata corrections invalidate an earlier worksheet',t=>{
  const dir=fixture(t)
  const sheet=scored(inspectEdition(dir))
  for(const name of ['placements.json','plate-01-hero.svg.job.json','plate-01-hero.svg.vis.provenance.json',
    sheet.items[0].output+'.vis.provenance.json']) {
    const file=join(dir,name)
    const before=readFileSync(file)
    writeFileSync(file,before+' ')
    assert.throws(()=>evaluate(inspectEdition(dir),sheet,'Verifier'),/Stale/)
    writeFileSync(file,before)
  }
})
test('reject self-review, missing views, changed prompts and duplicate decisions',t=>{
  const e=inspectEdition(fixture(t))
  const s=scored(e)
  assert.throws(()=>evaluate(e,{...s,reviewer:' MAKER '},' MAKER '),/Independent/)
  s.items[0].thumbnail=false
  assert.throws(()=>evaluate(e,s,'Verifier'),/inspection/)
  s.items[0].thumbnail=true
  s.items[0].alt='Different story'
  assert.throws(()=>evaluate(e,s,'Verifier'),/prompt/)
  s.items[0]=s.items[1]
  assert.throws(()=>evaluate(e,s,'Verifier'),/Incomplete review/)
})
test('visual acceptance remains separate from rights, registration and release',t=>{
  const e=inspectEdition(fixture(t))
  const s=scored(e)
  s.items[0].craft30=27
  s.items[1].scores[0]=8
  s.items[2].decision='revise'
  const result=evaluate(e,s,'Verifier')
  assert.deepEqual(result.items.map(x=>x.visualPass),[false,false,false,true,true,true,true])
  assert.ok(result.items.every(x=>!x.publish&&x.gaps.includes('rights pending')))
  assert.equal(result.publish,false)
})
test('private review packet covers all exports without maker scores',t=>{
  if(!process.env.ATELIER_EVIDENCE) return t.skip('Supply ATELIER_EVIDENCE')
  const e=inspectEdition(process.env.ATELIER_EVIDENCE)
  const s=worksheet(e)
  assert.equal(s.items.length,35)
  assert.ok(s.items.every(x=>x.scores.length===10&&x.scores.every(v=>v===null)))
  assert.equal(new Set(s.items.map(x=>x.context)).size,35)
  assert.throws(()=>evaluate(e,s,null),/Independent/)
})
