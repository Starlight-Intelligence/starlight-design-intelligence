// Private handoff to an independently admitted reviewer. No registration or release.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,lstatSync} from 'node:fs'
import {join} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {criteria,review} from './atelier.mjs'
import {checkAtelierTrace} from './provenance.mjs'
import {roles} from './flagship.mjs'

const digest=data=>createHash('sha256').update(data).digest('hex')
const fingerprint=data=>digest(JSON.stringify(data))
const placements={hero:'hero',youtube:'youtube',social:'social',plate:'inline',og:'openGraph'}
const fail=message=>{throw Error(message)}
const required=(value,label)=>{if(!value) fail(label)}
const identity=value=>typeof value==='string'?value.trim().toLowerCase():''
const read=(dir,name)=>{
  required(/^[a-z0-9][a-z0-9.-]+$/.test(name)&&!name.includes('..'),'Invalid artifact name')
  const path=join(dir,name)
  required(lstatSync(path).isFile(),'Expected regular file '+name)
  return readFileSync(path)
}
const json=(dir,name)=>JSON.parse(read(dir,name))
function checkFile(dir,item) {
  const sha=digest(read(dir,item.output))
  required(item.sha256===sha,'File changed '+item.output)
  const bytes=read(dir,item.output+'.vis.provenance.json')
  const {asset,generation}=JSON.parse(bytes)
  required(asset.sha256===sha&&asset.relative_path===item.output&&
    generation.settings.parent===(item.composition||item.parent)&&
    generation.settings.role===item.role,'Sidecar mismatch '+item.output)
  return digest(bytes)
}

export function inspectEdition(dir) {
  const exportsFile=read(dir,'exports.json')
  const initial=json(dir,'approved.json')
  required(initial.digest===digest(exportsFile),'Export manifest changed')
  const exports=JSON.parse(exportsFile)
  const sources=json(dir,'manifest.json')
  const routes=json(dir,'placements.json')
  const expected=new Set()
  const outputs=new Map()
  const masters=new Map()
  for(const src of sources) {
    required(!masters.has(src.sha256)&&src.role===roles[src.channel]&&
      src.output===src.id+'-'+src.channel+'.svg','Source conflict')
    const job=read(dir,src.output+'.job.json')
    const record=JSON.parse(job)
    required(record.workflowId===src.workflow&&record.brandId===src.brand,'Job mismatch')
    const sidecar=checkFile(dir,src)
    masters.set(src.sha256,{src,sidecar,job:digest(job)})
    for(const name of record.paths.outputs) {
      required(!outputs.has(name),'Duplicate job output')
      outputs.set(name,src.sha256)
    }
  }
  for(const route of routes) for(const key of Object.values(placements)) {
    const group=route[key]
    required(group.length===(key==='hero'?3:1),'Missing placement '+key)
    for(const {output} of group) {
      required(!expected.has(output),'Duplicate placement '+output)
      expected.add(output)
    }
  }
  required(routes.length>0&&masters.size===routes.length*5&&outputs.size===exports.length&&
    expected.size===exports.length,'Incomplete edition')
  const items=exports.map(item=>{
    const {output,sha256,channel,width,height,alt,role}=item
    const master=masters.get(item.composition)
    required(master&&master.src.id===item.id&&master.src.channel===channel&&
      master.src.role===role&&fingerprint(master.src)===item.context&&
      outputs.get(output)===item.composition&&expected.delete(output),'Composition mismatch '+output)
    const route=routes.find(r=>r.article.path===item.settings.source.path)
    required(route&&isDeepStrictEqual(route.article,item.settings.source)&&
      route.afterSection===route.article.section&&
      route[placements[channel]].some(row=>isDeepStrictEqual(row,{output,width,height,alt,sha256,role})),
      'Placement mismatch '+output)
    const sidecar=checkFile(dir,item)
    const context=fingerprint({item:fingerprint(item),sidecar,sourceSidecar:master.sidecar,
      mediaJob:master.job,route})
    const meta=json(dir,output+'.vis.provenance.json')
    const gaps=[]
    if(meta.generation.provider==='Atelier') {
      const trace=checkAtelierTrace(output,meta,name=>read(dir,name))
      const pin=meta.generation.settings.sourceSidecarSha256
      if(!pin) gaps.push('missing SVG sidecar digest')
      else required(pin===trace.sidecarDigest,'Source metadata changed')
      if(!trace.parent.agent?.session_ref && !trace.parent.generation.settings.sessionRef)
        gaps.push('missing SVG session reference')
    } else if(!meta.generation.model) gaps.push('missing model')
    if(!meta.agent?.session_ref) gaps.push('agent.session_ref missing')
    if(!/^asset_[a-f0-9]{24}$/.test(meta.asset.asset_id||'')||
       !/^ver_[a-f0-9]{32}$/.test(meta.asset.version_id||'')) gaps.push('VIS output and version IDs unbound')
    if(!['owned','licensed','generated-owned'].includes(item.rights)) gaps.push('rights pending')
    return {output,sha256,context,channel,role,width,height,alt,article:route.article,
      reference:item.identity,author:item.author,minimum:item.scoreThreshold,gaps}
  })
  return {version:initial.revision,criteria,items,packet:fingerprint({criteria,items,
    exports:digest(exportsFile),manifest:digest(read(dir,'manifest.json')),placements:digest(read(dir,'placements.json'))})}
}

export function worksheet(edition) {
  return {packet:edition.packet,version:edition.version,criteria:edition.criteria,reviewer:null,
    items:edition.items.map(({output,sha256,context,channel,role,width,height,alt,article,reference,minimum})=>
      ({output,sha256,context,channel,role,width,height,alt,article,reference:reference??null,minimum,
        scores:criteria.map(()=>null),craft30:null,fullSize:false,thumbnail:false,decision:null,notes:''}))}
}

// Reviewer identity comes from a separately verified review channel. A typed name does not authenticate it.
export function evaluate(edition,sheet,trustedReviewer) {
  required(identity(trustedReviewer)&&sheet.reviewer===trustedReviewer&&
    edition.items.every(x=>identity(x.author)!==identity(trustedReviewer)),'Independent reviewer required')
  required(sheet.packet===edition.packet&&sheet.version===edition.version&&
    isDeepStrictEqual(sheet.criteria,criteria),'Stale packet')
  const answers=new Map(sheet.items.map(x=>[x.output,x]))
  required(answers.size===sheet.items.length&&answers.size===edition.items.length,'Incomplete review')
  const prompts=worksheet(edition).items
  const items=edition.items.map((item,index)=>{
    const answer=answers.get(item.output)
    required(answer&&answer.sha256===item.sha256&&answer.context===item.context,'Review drift '+item.output)
    const {scores,craft30,decision,notes,fullSize,thumbnail,...frozen}=answer
    required(isDeepStrictEqual({...prompts[index],...frozen},prompts[index])&&
      Object.keys(answer).length===Object.keys(prompts[index]).length,'Changed review prompt')
    required(['accept','revise','reject'].includes(decision)&&typeof notes==='string'&&notes.trim()&&
      fullSize===true&&thumbnail===true,'Incomplete inspection '+item.output)
    const grade=review(scores,{craft30},item.minimum)
    required(grade.total!==null&&Number.isInteger(craft30)&&craft30>=0&&craft30<=30,'Invalid marks')
    const visualPass=decision==='accept'&&grade.total>=90&&craft30>=Math.max(26,item.minimum)
    return {output:item.output,sha256:item.sha256,decision,notes,total:grade.total,craft30,
      visualPass,gaps:item.gaps,publish:false}
  })
  return {packet:edition.packet,reviewer:trustedReviewer,receipt:fingerprint(sheet),items,publish:false}
}

// Produce one private, offline copy of the exact review packet. No maker notes or executable edition HTML.
export function reviewPage(dir) {
  const edition=inspectEdition(dir)
  const sheet=worksheet(edition)
  const template=name=>readFileSync(new URL(name,import.meta.url),'utf8')
  const gallery=read(dir,'index.html').toString()
  const font=gallery.match(/url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\)/)?.[1]
  required(font && digest(Buffer.from(font,'base64'))===
    'c940764593d0fe5d596be327ca7558855e018039fb78509aa21921fd3644c3e4','Expected pinned gallery Inter')
  const images=sheet.items.map(item=>{
    const bytes=read(dir,item.output)
    const type=item.output.split('.').at(-1)
    required(['png','webp'].includes(type)&&digest(bytes)===item.sha256,'Review image drift')
    return 'data:image/'+type+';base64,'+bytes.toString('base64')
  })
  const script=template('review.js').replace(/\r\n?/g,'\n')
  const date=json(dir,'approved.json').date
  required(/^\d{4}-\d{2}-\d{2}$/.test(date)&&/^[a-z0-9.-]+$/.test(sheet.version),'Invalid edition metadata')
  const fields={FONT:font,GALLERY:template('gallery.css'),SCRIPT:script,DATE:date,VERSION:sheet.version,
    SCRIPT_HASH:createHash('sha256').update(script).digest('base64'),
    DATA:JSON.stringify({sheet,images}).replaceAll('<','\\u003c')}
  return template('review.html').replace(/@([A-Z_]+)@/g,(_,name)=>fields[name])
}

if(import.meta.main) {
  const [mode,dir,path,reviewer]=process.argv.slice(2)
  if(mode==='page') {
    writeFileSync(path,reviewPage(dir),{flag:'wx'})
    console.log('Private review page written')
    process.exit(0)
  }
  const edition=inspectEdition(dir)
  if(mode==='prepare') {
    writeFileSync(path,JSON.stringify(worksheet(edition),null,2),{flag:'wx'})
    console.log(JSON.stringify({packet:edition.packet,count:edition.items.length,
      gaps:[...new Set(edition.items.flatMap(x=>x.gaps))]}))
  } else if(mode==='check') {
    console.log(JSON.stringify(evaluate(edition,JSON.parse(readFileSync(path)),reviewer),null,2))
  } else fail('Choose page, prepare or check')
}
