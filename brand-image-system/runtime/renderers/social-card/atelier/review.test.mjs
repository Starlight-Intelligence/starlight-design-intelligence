import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {roles} from './flagship.mjs'
import {inspectEdition,worksheet,evaluate,reviewPage} from './review.mjs'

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

test('private review page embeds the exact worksheet and image bytes without maker grades',t=>{
  const dir=process.env.ATELIER_EVIDENCE
  if(!dir)return t.skip('Supply ATELIER_EVIDENCE')
  const page=reviewPage(dir)
  const {sheet,images}=JSON.parse(page.split('id="data">')[1].split('</script>')[0])
  assert.deepEqual(sheet,JSON.parse(JSON.stringify(worksheet(inspectEdition(dir)))))
  assert.equal(images.length,sheet.items.length)
  for(const [i,image] of images.entries()){
    assert.match(image,/^data:image\/(png|webp);base64,/)
    assert.equal(hash(Buffer.from(image.split(',')[1],'base64')),sheet.items[i].sha256)
  }
  const script=page.split('<script>')[1].split('</script>')[0]
  assert.ok(page.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"))
  assert.ok(page.includes("default-src 'none'"))
  assert.doesNotMatch(page,/Assessment-Codex|<script src=|<iframe/)
})

test('offline worksheet saves and resumes a draft, rejects drift and returns a checkable answer',async t=>{
  if(!process.env.ATELIER_JSDOM)return t.skip('Supply path to existing jsdom')
  const {createRequire}=await import('node:module')
  const {JSDOM}=createRequire(import.meta.url)(process.env.ATELIER_JSDOM)
  const edition=inspectEdition(fixture(t))
  const sheet=worksheet(edition)
  const html=readFileSync(new URL('./review.html',import.meta.url),'utf8')
    .replace('@GALLERY@','').replace('@DATA@',()=>JSON.stringify({sheet,images:sheet.items.map(()=> 'data:image/png;base64,AA==')}))
  const dom=new JSDOM(html,{runScripts:'outside-only'})
  t.after(()=>dom.window.close())
  const w=dom.window,doc=w.document,el=id=>doc.getElementById(id)
  let download
  w.URL.createObjectURL=blob=>{download=blob;return 'blob:test'}
  w.URL.revokeObjectURL=()=>{}
  w.HTMLAnchorElement.prototype.click=()=>{}
  w.Blob=Blob
  w.confirm=()=>true
  w.eval(readFileSync(new URL('./review.js',import.meta.url),'utf8'))
  const input=(key,value)=>{
    const f=typeof key==='string'?el(key):key
    f.value=value
    f.dispatchEvent(new w.Event('input'))
  }
  const load=async draft=>{
    const text=JSON.stringify(draft)
    await el('resume').onchange({target:{files:[{size:text.length,text:async()=>text}]}})
  }
  assert.equal(el('fullSize').disabled,true)
  input('name','Verifier')
  input('notes','Visible image finding')
  el('save').click()
  const draft=JSON.parse(await download.text())
  assert.equal(draft.items[0].notes,'Visible image finding')
  await load({...draft,packet:'stale'})
  assert.match(el('notice').textContent,/Incompatible/)
  assert.equal(el('notes').value,draft.items[0].notes)
  el('next').click()
  await load(draft)
  assert.equal(el('pick').value,'0')
  for(const [i,r] of sheet.items.entries()){
    const img=el('frame').firstElementChild
    assert.equal(el('fullSize').disabled,true)
    Object.defineProperties(img,{complete:{value:true},naturalWidth:{value:r.width},naturalHeight:{value:r.height}})
    el('native').click()
    el('fullSize').click()
    assert.equal(el('thumbnail').disabled,true)
    el('small').click()
    el('thumbnail').click()
    for(const f of doc.querySelectorAll('#marks input'))input(f,9)
    input('notes','Fixture '+i)
    input('craft',28)
    input('decision','accept')
    if(i<sheet.items.length-1)el('todo').click()
  }
  assert.equal(el('save').textContent,'Save worksheet')
  el('save').click()
  const answer=JSON.parse(await download.text())
  const result=evaluate(edition,answer,'Verifier')
  assert.ok(result.items.every(x=>x.visualPass&&!x.publish))
})


test('worksheet round trip keeps the optional identity field and rejects deletion',t=>{
  const e=inspectEdition(fixture(t))
  const sheet=JSON.parse(JSON.stringify(scored(e)))
  assert.equal(sheet.items[0].reference,null)
  assert.equal(evaluate(e,sheet,'Verifier').publish,false)
  delete sheet.items[0].reference
  assert.throws(()=>evaluate(e,sheet,'Verifier'),/Changed review prompt/)
})
